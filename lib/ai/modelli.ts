import "server-only";

/**
 * Scelta del modello (model routing). Gli id sono quelli di Vercel AI Gateway,
 * cambiabili da variabile d'ambiente senza toccare il codice.
 * Prezzi in dollari per milione di token, usati solo per il tetto di spesa:
 * se si cambia modello vanno aggiornati (un modello non in elenco viene
 * conteggiato alla tariffa più alta, per prudenza).
 */
const MODELLI = {
  veloce: process.env.AI_MODEL_FAST || "anthropic/claude-haiku-5.5",
  avanzato: process.env.AI_MODEL_ADVANCED || "anthropic/claude-sonnet-5.6",
  foto: process.env.AI_MODEL_VISION || "anthropic/claude-sonnet-5.6",
};

const PREZZI: Record<string, { in: number; out: number }> = {
  "anthropic/claude-haiku-5.5": { in: 0.1, out: 0.5 },
  "anthropic/claude-sonnet-5.6": { in: 2, out: 10 },
};
const PRUDENTE = { in: 5, out: 25 };

export type Percorso = keyof typeof MODELLI;

/** Foto → modello visivo. Richieste articolate → avanzato. Il resto → veloce. */
export function scegliPercorso(c: { conFoto: boolean; ultimoTesto: string; turni: number }, complesso: RegExp): Percorso {
  if (c.conFoto) return "foto";
  if (c.turni >= 4 || c.ultimoTesto.length > 220 || complesso.test(c.ultimoTesto)) return "avanzato";
  return "veloce";
}

export const modello = (p: Percorso) => MODELLI[p];

export function costoUsd(id: string, uso: { inputTokens?: number; outputTokens?: number }): number {
  const p = PREZZI[id] ?? PRUDENTE;
  return ((uso.inputTokens ?? 0) * p.in + (uso.outputTokens ?? 0) * p.out) / 1_000_000;
}
