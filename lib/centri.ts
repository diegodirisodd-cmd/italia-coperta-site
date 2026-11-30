import { TEL_DISPLAY } from "./site";

export type StatoCentro = "attivo" | "prossima-apertura";

export type Centro = {
  id: string;
  /** Nome completo del polo, come appare ovunque sul sito. */
  citta: string;
  /** Nome corto per il pin della mappa. */
  breve: string;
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
  { id: "angri", citta: "Angri (SA)", breve: "Angri (SA)", tipo: "Sede principale", stato: "attivo", area: "Campania", indirizzo: "Via dei Goti 183, Angri (SA)", servizi: "Produzione · Vendita · Riparazione · Configuratore", tel: TEL_DISPLAY, x: 63.5, y: 57.8 },
  // La Lombardia NON è una sede: niente indirizzo, si interviene presso il
  // cliente. Pin sulla Lombardia vera (prima era sulle Alpi, x 28.8 / y 13.8).
  { id: "lombardia", citta: "Area Nord – Lombardia", breve: "Lombardia", tipo: "Interventi presso il cliente", stato: "attivo", area: "Lombardia", indirizzo: "Interveniamo presso di te in Lombardia e nel Nord Italia", servizi: "Vendita · Montaggio · Riparazione presso il cliente", tel: TEL_DISPLAY, x: 33, y: 24 },
];

/** Formula unica per la Lombardia, da usare in tutti i testi. */
export const AREA_NORD = "Area Nord – Lombardia";
export const AREA_NORD_FULL = `${AREA_NORD}: interventi presso il cliente`;

export function getCentro(id: string): Centro | undefined {
  return CENTRI.find((c) => c.id === id);
}

export const CENTRI_ATTIVI = CENTRI.filter((c) => c.stato === "attivo");

/** "2 poli": terminologia unica, derivata dai centri attivi. */
export const POLI = `${CENTRI_ATTIVI.length} poli`;
