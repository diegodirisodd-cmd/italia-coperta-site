import "server-only";
import { z } from "zod";
import { LIMITI } from "@/lib/limiti";
import { emailValida, telefonoValido } from "@/lib/validazione";
import { INTERVENTI, SEDI, FASCE, giornoPrenotabile } from "@/lib/riparazione";

/**
 * Schemi zod delle form pubbliche (SECURITY-AUDIT S-06, S-11, S-18).
 * Ogni schema elenca SOLO i campi ammessi: quelli in più vengono scartati
 * (default di z.object), quindi nell'insert non può finire nulla che non sia
 * qui — niente mass-assignment se domani si aggiunge una colonna "stato".
 */

/** Testo obbligatorio: spazi tolti, non vuoto, lunghezza massima. */
const obbligatorio = (max: number) => z.string().trim().min(1).max(max);
/** Testo facoltativo: stringa vuota → null (colonna NULL invece di ""). */
const facoltativo = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const email = z.string().trim().max(LIMITI.email).refine(emailValida);
const telefono = z.string().trim().max(LIMITI.telefono).refine(telefonoValido);

const ids = <T extends { id: string }>(lista: readonly T[]) =>
  z.string().refine((v) => lista.some((x) => x.id === v));

export const schemaContatto = z.object({
  tipo: z.enum(["contatto", "preventivo"]),
  nome: obbligatorio(LIMITI.nome),
  azienda: facoltativo(LIMITI.azienda),
  email,
  telefono,
  settore: facoltativo(LIMITI.settore),
  messaggio: obbligatorio(LIMITI.messaggio),
});

export const schemaCandidatura = z.object({
  azienda: obbligatorio(LIMITI.azienda),
  referente: obbligatorio(LIMITI.nome),
  telefono,
  email,
  zona: obbligatorio(LIMITI.zona),
  attivita: facoltativo(LIMITI.attivita),
  messaggio: facoltativo(LIMITI.messaggio),
});

export const schemaPrenotazione = z.object({
  intervento: ids(INTERVENTI),
  sede: ids(SEDI),
  fascia: ids(FASCE),
  // Data ISO reale, non domenica, da oggi a 3 settimane (S-11).
  giorno: z.string().refine((v) => giornoPrenotabile(v)),
  nome: obbligatorio(LIMITI.nome),
  telefono,
});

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
