import "server-only";

/**
 * Tetto di spesa e contatori d'uso (Upstash Redis via REST).
 *
 * A differenza del rate limit delle form, qui in produzione si è FAIL-CLOSED:
 * senza un Redis che tenga il conto l'assistente non risponde, perché ogni
 * messaggio costa denaro. In anteprima e in sviluppo il conto è facoltativo.
 *
 * Nei contatori non finisce nessun testo né dato personale: solo numeri.
 */
const PREFISSO = process.env.AI_REDIS_PREFIX || "diriso-ai";

const numero = (v: string | undefined, base: number) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n >= 0 ? n : base;
};
export const LIMITE_GIORNO_USD = numero(process.env.AI_DAILY_BUDGET_USD, 3);
export const LIMITE_MESE_USD = numero(process.env.AI_MONTHLY_BUDGET_USD, 40);

async function redis(comandi: (string | number)[][]): Promise<unknown[] | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(comandi),
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    return ((await res.json()) as { result?: unknown }[]).map((r) => r.result ?? null);
  } catch {
    return null;
  }
}

const giorno = () => new Date().toISOString().slice(0, 10);
const chiavi = () => ({ g: `${PREFISSO}:spesa:${giorno()}`, m: `${PREFISSO}:spesa:${giorno().slice(0, 7)}` });

export type Budget = "ok" | "esaurito" | "non-verificabile";

export async function controllaBudget(): Promise<Budget> {
  const { g, m } = chiavi();
  const r = await redis([["GET", g], ["GET", m]]);
  if (!r) return process.env.VERCEL_ENV === "production" ? "non-verificabile" : "ok";
  return Number(r[0] ?? 0) >= LIMITE_GIORNO_USD || Number(r[1] ?? 0) >= LIMITE_MESE_USD ? "esaurito" : "ok";
}

/** Limite di messaggi per IP. Senza Redis ripiega su un conteggio in memoria. */
const memoria = new Map<string, { n: number; fine: number }>();
export async function limiteIp(ip: string, massimo: number, secondi: number): Promise<boolean> {
  const finestra = Math.floor(Date.now() / 1000 / secondi);
  const k = `${PREFISSO}:ip:${finestra}:${ip}`;
  const r = await redis([["INCR", k], ["EXPIRE", k, secondi]]);
  if (r) return Number(r[0]) <= massimo;
  if (memoria.size > 5000) memoria.clear();
  const v = memoria.get(k) ?? { n: 0, fine: 0 };
  v.n++;
  memoria.set(k, v);
  return v.n <= massimo;
}

/** Registra costo e contatori del giorno (conservati 400 giorni). */
export async function registraUso(costoUsd: number, contatori: Record<string, number>): Promise<void> {
  const { g, m } = chiavi();
  const s = `${PREFISSO}:uso:${giorno()}`;
  const costo = costoUsd.toFixed(6);
  await redis([
    ["INCRBYFLOAT", g, costo],
    ["EXPIRE", g, 172_800],
    ["INCRBYFLOAT", m, costo],
    ["EXPIRE", m, 3_456_000],
    ["HINCRBYFLOAT", s, "costo_usd", costo],
    ...Object.entries(contatori)
      .filter(([, n]) => n > 0)
      .map(([nome, n]) => ["HINCRBY", s, nome, n]),
    ["EXPIRE", s, 34_560_000],
  ]);
}
