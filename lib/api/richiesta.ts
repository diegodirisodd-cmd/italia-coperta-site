import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";

/**
 * Helper comuni alle route delle form (SECURITY-AUDIT, Blocco C).
 *
 * - leggiJson: rifiuta i corpi troppo grandi PRIMA di leggerli (Content-Length)
 *   e comunque dopo averli letti, poi fa il parse. Senza limite applicativo un
 *   campo da megabyte finiva su Postgres, nelle email e nel PDF (S-06).
 * - valida: schema zod → dati tipizzati e già ripuliti, oppure 422.
 * - logErrore: nei log Vercel solo codice e messaggio dell'errore, mai
 *   l'oggetto intero né il payload dell'utente (S-17).
 */

type Esito<T> = { ok: true; data: T } | { ok: false; risposta: NextResponse };

export async function leggiJson(req: Request, maxBytes: number): Promise<Esito<unknown>> {
  const troppoGrande = () => ({
    ok: false as const,
    risposta: NextResponse.json({ error: "Richiesta troppo grande" }, { status: 413 }),
  });

  const dichiarata = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(dichiarata) && dichiarata > maxBytes) return troppoGrande();

  let testo: string;
  try {
    testo = await req.text();
  } catch {
    return { ok: false, risposta: NextResponse.json({ error: "Richiesta non valida" }, { status: 400 }) };
  }
  // Content-Length può mancare o mentire (chunked): si ricontrolla sul testo.
  if (Buffer.byteLength(testo, "utf8") > maxBytes) return troppoGrande();

  try {
    return { ok: true, data: JSON.parse(testo) };
  } catch {
    return { ok: false, risposta: NextResponse.json({ error: "JSON non valido" }, { status: 400 }) };
  }
}

export function valida<S extends z.ZodType>(schema: S, dati: unknown): Esito<z.infer<S>> {
  const r = schema.safeParse(dati);
  if (r.success) return { ok: true, data: r.data };
  return { ok: false, risposta: NextResponse.json({ error: "Dati incompleti o non validi" }, { status: 422 }) };
}

export function logErrore(contesto: string, error: unknown): void {
  if (error && typeof error === "object") {
    const e = error as { code?: unknown; message?: unknown };
    console.error(contesto, { code: e.code ?? null, message: typeof e.message === "string" ? e.message : String(error) });
  } else {
    console.error(contesto, String(error));
  }
}

/** Token Turnstile letto dal corpo grezzo, prima della validazione dei campi
 *  (la verifica anti-bot viene prima di qualunque altro controllo). */
export function tokenTurnstile(dati: unknown): string | undefined {
  if (dati && typeof dati === "object" && "turnstileToken" in dati) {
    const t = (dati as { turnstileToken?: unknown }).turnstileToken;
    return typeof t === "string" && t.length <= 4096 ? t : undefined;
  }
  return undefined;
}
