import { TEL_DISPLAY } from "./site";

export type StatoCentro = "attivo" | "prossima-apertura";

export type Centro = {
  id: string;
  citta: string;
  tipo: string;
  /** Tutti i centri in elenco sono attivi; il campo resta per i futuri partner. */
  stato: StatoCentro;
  area: string;
  indirizzo: string;
  servizi: string;
  tel: string;
  /** Position on the stylized Italy map, in % of the map's bounding box. */
  x: number;
  y: number;
};

// Solo i poli realmente operativi. Le città "prossima apertura" (Torino,
// Milano, Padova, Bologna, Roma, Bari) sono state tolte da mappa e liste: 6
// pin su 8 con "Cerchiamo partner" davano un'idea di copertura scarsa, e
// Milano "cerchiamo partner" contraddiceva la Lombardia attiva. Chi vuole
// aprire un centro passa da /diventa-centro.
export const CENTRI: Centro[] = [
  { id: "angri", citta: "Angri (SA)", tipo: "Sede principale", stato: "attivo", area: "Campania", indirizzo: "Via dei Goti 183, Angri (SA)", servizi: "Produzione · Vendita · Riparazione · Configuratore", tel: TEL_DISPLAY, x: 63.5, y: 57.8 },
  // Pin sulla Lombardia vera (prima era sulle Alpi, a x 28.8 / y 13.8).
  { id: "lombardia", citta: "Lombardia", tipo: "Area di copertura", stato: "attivo", area: "Lombardia", indirizzo: "Copertura Nord Italia", servizi: "Produzione · Vendita · Riparazione rapida", tel: TEL_DISPLAY, x: 33, y: 24 },
];

export function getCentro(id: string): Centro | undefined {
  return CENTRI.find((c) => c.id === id);
}

export const CENTRI_ATTIVI = CENTRI.filter((c) => c.stato === "attivo");
