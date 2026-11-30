// Data + helpers for the /riparazione-rapida service (booking, availability,
// FAQ). Server-safe (no React) so both the client widget and the API route
// share the same definitions.

import { AREA_NORD } from "./centri";

export type Intervento = { id: string; label: string; tempo?: string };

export const INTERVENTI: Intervento[] = [
  { id: "strappo", label: "Strappo / foro nel telo", tempo: "~45 min" },
  { id: "occhielli", label: "Occhielli e cinghie", tempo: "~30 min" },
  { id: "telo-tetto", label: "Sostituzione telo tetto", tempo: "~2 ore" },
  { id: "centinato", label: "Riparazione centinato" },
  { id: "manutenzione", label: "Manutenzione generale" },
];

// "angri" = in sede; "lombardia" = intervento presso il cliente (non è una
// sede prenotabile). Gli id restano quelli salvati in `prenotazioni.sede`.
export const SEDI = [
  { id: "angri", label: "Angri (SA) · in sede" },
  { id: "lombardia", label: `${AREA_NORD} · presso di te` },
] as const;

export const FASCE = [
  { id: "mattina", label: "Mattina · 8–13" },
  { id: "pomeriggio", label: "Pomeriggio · 14–18" },
] as const;

// Value proposition — tempi INDICATIVI, da confermare con i tempi reali Di Riso.
export const TEMPI = [
  { valore: "45 min", label: "Taglio o strappo nel telo" },
  { valore: "2 ore", label: "Sostituzione telo tetto" },
  { valore: "In giornata", label: "Interventi urgenti su appuntamento" },
];

export const FAQ_RIPARAZIONE: { question: string; answer: string }[] = [
  {
    question: "Che tipo di danni riparate?",
    answer:
      "Strappi e fori nel telo, occhielli e cinghie saltate, cuciture aperte, sostituzione di teli tetto e teli laterali, riparazione di centinati e piccole manutenzioni. Se il danno è troppo esteso, ti diciamo subito se conviene riparare o rifare il telo.",
  },
  {
    question: "Quanto costa una riparazione e come si paga?",
    answer:
      "Il costo dipende dal tipo e dall'estensione del danno: una riparazione di uno strappo parte da poche decine di euro, la sostituzione di un telo tetto è un intervento più importante. Ti diamo il preventivo prima di intervenire, senza sorprese. Si paga a intervento concluso.",
  },
  {
    question: "Quanto tempo ci vuole?",
    answer:
      "Molte riparazioni si fanno mentre aspetti: un taglio o uno strappo in genere in circa 45 minuti, la sostituzione di un telo tetto in circa 2 ore. I tempi esatti te li confermiamo al momento della prenotazione, in base all'intervento e alla sede.",
  },
  {
    question: "La riparazione tiene nel tempo?",
    answer:
      "Sì. Usiamo saldatura ad alta frequenza e materiali PVC compatibili con il telo originale, non semplici toppe incollate. La zona riparata torna a tenere acqua e vento come il resto del telo, e sui materiali diamo garanzia.",
  },
  {
    question: "Il colore della riparazione sarà uguale al telo?",
    answer:
      "Cerchiamo sempre la massima uniformità di colore usando teli della stessa tonalità. Su teli molto vecchi o sbiaditi dal sole una lieve differenza può restare visibile: è normale e non incide sulla tenuta. Ti avvisiamo prima se prevediamo uno stacco cromatico.",
  },
];

export type Giorno = { iso: string; dow: string; day: string };

const DOW = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];

/** Next `count` working days (Sundays skipped) starting from tomorrow. */
export function buildGiorni(from: Date, count: number): Giorno[] {
  const out: Giorno[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue; // skip Sunday
    // Data locale, non toISOString(): in Italia (UTC+1/+2) la mezzanotte locale
    // in UTC cade il giorno prima e la prenotazione veniva salvata sfalsata.
    out.push({ iso: isoLocale(d), dow: DOW[d.getDay()], day: String(d.getDate()) });
  }
  return out;
}

/** yyyy-mm-dd nel fuso locale. */
export function isoLocale(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Il giorno richiesto è una data reale, prenotabile (non domenica) e nella
 *  finestra mostrata dal calendario (da oggi a 21 giorni). Nessuna
 *  disponibilità simulata: la fascia viene confermata al telefono. */
export function giornoPrenotabile(iso: string, oggi = new Date()): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (isoLocale(d) !== iso || d.getDay() === 0) return false;
  const base = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  const diff = Math.round((d.getTime() - base.getTime()) / 86_400_000);
  // -1 di tolleranza: il server gira in UTC, il browser in Europe/Rome.
  return diff >= -1 && diff <= 21;
}

export function labelIntervento(id: string): string {
  return INTERVENTI.find((i) => i.id === id)?.label ?? "—";
}
export function labelSede(id: string): string {
  return SEDI.find((s) => s.id === id)?.label ?? "—";
}
export function labelFascia(id: string): string {
  return FASCE.find((f) => f.id === id)?.label ?? "—";
}
