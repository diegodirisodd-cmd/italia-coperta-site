/**
 * Tema stagionale del sito.
 *
 * Natale: dal 1° dicembre al 6 gennaio (Epifania) compresi, ora di Roma.
 * Fuori da questa finestra il sito torna da solo all'aspetto normale: la home
 * si rigenera ogni ora (revalidate in app/page.tsx), quindi non serve nessun
 * deploy per accendere o spegnere il tema.
 */

function oggiRoma(now: Date): { mese: number; giorno: number } {
  const parti = new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const mese = Number(parti.find((p) => p.type === "month")?.value);
  const giorno = Number(parti.find((p) => p.type === "day")?.value);
  return { mese, giorno };
}

export function isNatale(now: Date = new Date()): boolean {
  const { mese, giorno } = oggiRoma(now);
  return mese === 12 || (mese === 1 && giorno <= 6);
}
