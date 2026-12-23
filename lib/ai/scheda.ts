/**
 * Scheda richiesta: ciò che l'assistente capisce dalla conversazione, tradotto
 * nello stato del configuratore ESISTENTE. L'assistente non invia nulla: il
 * cliente rivede, corregge e invia dal wizard, con lo stesso backend, gli
 * stessi controlli e lo stesso consenso privacy di sempre.
 *
 * Funzioni pure, usate sia dal server (riepilogo) sia dal browser (bozza).
 */
import { z } from "zod";
import type { ConfiguratoreState, MacroCategoria, StepId } from "@/lib/configuratore/types";
import { canLeaveStep, getVisibleSteps, initialState } from "@/lib/configuratore/reducer";
import { MEZZI } from "@/lib/configuratore/mezzi";
import { MACRO_CATEGORIE, SOTTO_OPZIONI } from "@/lib/configuratore/richiesta";
import { COLORI_TELO, PERSONALIZZAZIONI } from "@/lib/configuratore/colore";
import { EXTRA_OPTIONAL, SEDI_ZONA, SERVIZI, URGENZA_LIVELLI } from "@/lib/configuratore/opzioni";
import { MISURE_BASE, MISURE_LATERALI, MISURE_PORTELLONE, MISURE_TETTO } from "@/lib/configuratore/misure";
import { buildRiepilogo, type RiepilogoSection } from "@/lib/configuratore/riepilogo";
import { provinciaValida } from "@/lib/validazione";

const enumDi = <T extends string>(l: readonly { id: T }[]) => z.enum(l.map((x) => x.id) as [T, ...T[]]);
const elenco = (l: readonly { id: string; label: string }[]) => l.map((x) => `${x.id} = ${x.label}`).join("; ");

const MISURE = [...MISURE_BASE, ...MISURE_LATERALI, ...MISURE_TETTO, ...MISURE_PORTELLONE];
const SOTTO = Object.entries(SOTTO_OPZIONI)
  .filter(([, v]) => v.length)
  .map(([k, v]) => `${k} → ${v.map((o) => o.id).join(" | ")}`)
  .join("; ");

export const schemaScheda = z.object({
  mezzo: enumDi(MEZZI).optional().describe(`Tipo di mezzo. ${elenco(MEZZI)}`),
  mezzo_descrizione: z.string().max(200).optional().describe("Solo se mezzo = altro: che mezzo è"),
  richiesta: enumDi(MACRO_CATEGORIE).optional().describe(`${elenco(MACRO_CATEGORIE)}. Laterali + tetto insieme = telo-completo`),
  dettaglio: z.string().max(60).optional().describe(`Id della sotto-opzione, coerente con la richiesta. ${SOTTO}`),
  colore: enumDi(COLORI_TELO).optional().describe("Solo se il cliente lo ha detto; da-definire se non lo sa"),
  personalizzazione: enumDi(PERSONALIZZAZIONI).optional(),
  misure: z.enum(["conosco", "richiedo-rilievo", "non-sicuro"]).optional(),
  misure_dichiarate: z
    .array(z.object({ campo: z.enum(MISURE.map((m) => m.key) as [string, ...string[]]), valore: z.string().max(40) }))
    .max(20)
    .optional()
    .describe("Solo misure del TELO dette dal cliente, in cm. Mai stimate da foto né ricavate dalla lunghezza del mezzo"),
  extra: z.array(enumDi(EXTRA_OPTIONAL)).max(21).optional().describe(elenco(EXTRA_OPTIONAL)),
  urgenza: enumDi(URGENZA_LIVELLI).optional().describe(elenco(URGENZA_LIVELLI)),
  zona: enumDi(SEDI_ZONA).optional().describe(`${elenco(SEDI_ZONA)}. Se vuole il servizio dove sta il mezzo: presso-cliente`),
  citta: z.string().max(80).optional().describe("Città dove si trova il mezzo"),
  provincia: z.string().max(2).optional().describe("Sigla della provincia, due lettere"),
  montaggio: z.enum(["sede-di-riso", "presso-cliente"]).optional(),
  servizi: z.array(enumDi(SERVIZI)).max(6).optional(),
  note: z
    .string()
    .max(900)
    .optional()
    .describe("Marca e modello, lunghezza del mezzo, quantità, danni descritti o visibili in foto (come valutazione preliminare). Niente nomi, telefoni, email o targhe"),
});
export type Scheda = z.infer<typeof schemaScheda>;

/** Le sotto-opzioni appartengono a una macro: una combinazione sbagliata si scarta. */
function sottoValida(macro: MacroCategoria | null, id: string | undefined): string | null {
  return macro && id && SOTTO_OPZIONI[macro].some((o) => o.id === id) ? id : null;
}

export function statoDaScheda(s: Scheda): ConfiguratoreState {
  const macro = s.richiesta ?? null;
  const provincia = s.provincia && provinciaValida(s.provincia) ? s.provincia.toUpperCase() : "";
  const campi = Object.fromEntries((s.misure_dichiarate ?? []).map((m) => [m.campo, m.valore]));
  const luogo = [s.citta, provincia].filter(Boolean).join(" ");
  const stato: ConfiguratoreState = {
    ...initialState,
    tipologiaMezzo: s.mezzo ?? null,
    mezzoAltro: { specifica: s.mezzo === "altro" ? (s.mezzo_descrizione ?? "") : "", note: "" },
    macroCategoria: macro,
    sottoOpzione: sottoValida(macro, s.dettaglio),
    richiestaNote: macro === "accessori" ? (s.note ?? "") : "",
    coloreTelo: { ...initialState.coloreTelo, colore: s.colore ?? null, personalizzazione: s.personalizzazione ?? null },
    misure: {
      modalita: s.misure ?? (Object.keys(campi).length ? "conosco" : null),
      campi,
      rilievo: s.misure === "richiedo-rilievo" ? { citta: s.citta ?? "", provincia } : {},
    },
    extraOptional: s.extra ?? [],
    extraNote: s.note ?? "",
    urgenza: { ...initialState.urgenza, livello: s.urgenza ?? null },
    sedeZona: {
      ...initialState.sedeZona,
      sede: s.zona ?? null,
      citta: s.citta ?? "",
      provincia,
      dovMezzo: luogo,
      preferenzaMontaggio: s.montaggio ?? null,
      servizi: s.servizi ?? [],
    },
  };
  return { ...stato, currentStep: primoPassoAperto(stato) };
}

/** Il wizard si apre sul primo passaggio ancora da completare. */
export function primoPassoAperto(stato: ConfiguratoreState): StepId {
  const v = getVisibleSteps(stato);
  return v.find((p) => !canLeaveStep(stato, p)) ?? v[v.length - 1];
}

const DOMANDE: Partial<Record<StepId, string>> = {
  "tipologia-mezzo": "tipo di mezzo",
  "tipo-richiesta": "tipo di lavoro",
  "colore-telo": "colore e personalizzazione",
  misure: "misure o rilievo",
  urgenza: "tempi",
  "sede-zona": "zona",
};

export function mancanti(stato: ConfiguratoreState): string[] {
  return getVisibleSteps(stato)
    .filter((p) => !canLeaveStep(stato, p))
    .map((p) => DOMANDE[p])
    .filter((x): x is string => Boolean(x));
}

export type EsitoScheda = { riepilogo: RiepilogoSection[]; mancanti: string[] };

export function esitoScheda(s: Scheda): EsitoScheda {
  const stato = statoDaScheda(s);
  // "—" è il segnaposto del wizard per le scelte non ancora fatte.
  const riepilogo = buildRiepilogo(stato)
    .map((x) => ({ ...x, rows: x.rows.filter((r) => r.value !== "—") }))
    .filter((x) => x.rows.length > 0);
  return { riepilogo, mancanti: mancanti(stato) };
}
