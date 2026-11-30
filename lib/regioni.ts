import { CENTRI, type Centro } from "./centri";

// Ogni regione è assegnata a uno dei due poli attivi: il Nord all'Area Nord
// (Lombardia), il Centro-Sud alla sede di Angri. Prima puntava anche a centri
// partner inesistenti (es. Toscana → "Bologna").
export const REGIONE_TO_CENTRO: Record<string, string> = {
  "Valle d'Aosta": "lombardia",
  Piemonte: "lombardia",
  Liguria: "lombardia",
  Lombardia: "lombardia",
  "Trentino-Alto Adige": "lombardia",
  Veneto: "lombardia",
  "Friuli-Venezia Giulia": "lombardia",
  "Emilia-Romagna": "lombardia",
  Toscana: "angri",
  Umbria: "angri",
  Marche: "angri",
  Lazio: "angri",
  Abruzzo: "angri",
  Molise: "angri",
  Campania: "angri",
  Puglia: "angri",
  Basilicata: "angri",
  Calabria: "angri",
  Sicilia: "angri",
  Sardegna: "angri",
};

export const REGIONI: string[] = Object.keys(REGIONE_TO_CENTRO);

export function getCentroForRegione(regione: string): Centro | undefined {
  const id = REGIONE_TO_CENTRO[regione];
  if (!id) return undefined;
  return CENTRI.find((c) => c.id === id);
}
