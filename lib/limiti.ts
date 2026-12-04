// Lunghezze massime dei campi delle form: una sola fonte per il client
// (maxLength sugli input) e per il server (schemi zod in lib/api/schemi.ts).
export const LIMITI = {
  nome: 120,
  azienda: 160,
  email: 254,
  telefono: 30,
  settore: 80,
  zona: 120,
  attivita: 160,
  messaggio: 2000,
} as const;

/** Corpo massimo accettato dalle route delle form semplici e dal configuratore. */
export const MAX_BODY_FORM = 16 * 1024;
export const MAX_BODY_CONFIGURATORE = 128 * 1024;

/**
 * Configuratore: lo stato del wizard è annidato e le regole di completezza
 * restano quelle del wizard (canLeaveStep). Qui si mettono solo i tetti
 * generici: nessuna stringa oltre la lunghezza di un messaggio, nessuna lista
 * oltre 60 elementi, profondità limitata.
 */
export function statoConfiguratoreEntroLimiti(valore: unknown, profondita = 0): boolean {
  if (profondita > 8) return false;
  if (typeof valore === "string") return valore.length <= LIMITI.messaggio;
  if (Array.isArray(valore)) {
    return valore.length <= 60 && valore.every((v) => statoConfiguratoreEntroLimiti(v, profondita + 1));
  }
  if (valore && typeof valore === "object") {
    const voci = Object.entries(valore);
    return voci.length <= 80 && voci.every(([, v]) => statoConfiguratoreEntroLimiti(v, profondita + 1));
  }
  return true;
}
