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
