/**
 * Pagine locali "teloni camion + regione" — STRUTTURA PRONTA, NON PUBBLICATA.
 *
 * Con i dati oggi presenti nel codice queste pagine sarebbero quasi identiche
 * tra loro e alle pagine contatti/centri: Google le tratterebbe come pagine
 * "doorway" (contenuto sottile ripetuto per città), con il rischio di
 * penalizzare anche il resto del sito. Finché `pubblicata` è false la route
 * risponde 404 e la pagina non entra in sitemap (lib/seo/pages.ts la include
 * solo quando è pubblicata).
 *
 * TODO DIEGO: per pubblicarle servono, per ciascuna regione:
 *  - le zone/province realmente servite (es. "Salerno, Napoli, Avellino…");
 *  - 2-3 lavori fatti in quella regione (cliente o tipo di mezzo + foto);
 *  - eventuali tempi/modalità di intervento specifici della zona;
 *  - per la Lombardia: NESSUN indirizzo (area di copertura, non sede fissa).
 * Poi: compilare i campi qui sotto, mettere `pubblicata: true` e aggiornare
 * `lastmod`.
 */

export type PaginaLocale = {
  slug: "teloni-camion-campania" | "teloni-camion-lombardia";
  regione: string;
  pubblicata: boolean;
  lastmod: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  /** Paragrafi introduttivi (solo dati reali). */
  intro: string[];
  /** TODO DIEGO: province/zone servite. */
  zoneServite: string[];
};

export const PAGINE_LOCALI: PaginaLocale[] = [
  {
    slug: "teloni-camion-campania",
    regione: "Campania",
    pubblicata: false,
    lastmod: "2026-12-04",
    h1: "Teloni per camion in Campania",
    metaTitle: "Teloni per camion in Campania — Angri (SA)",
    metaDescription:
      "Teloni per camion su misura in Campania: produzione e riparazione nella sede di Angri (SA), Via dei Goti 183. Rilievo misure gratuito. Chiedi un preventivo.",
    intro: [
      "La sede principale di Di Riso Teloni è ad Angri (SA), in Via dei Goti 183: qui produciamo i teloni per camion su misura, facciamo vendita e riparazioni e gestiamo le richieste del configuratore.",
      "Puoi portare il mezzo in sede oppure chiederci il rilievo misure, gratuito, dove si trova il camion.",
    ],
    zoneServite: [],
  },
  {
    slug: "teloni-camion-lombardia",
    regione: "Lombardia",
    pubblicata: false,
    lastmod: "2026-12-04",
    h1: "Teloni per camion in Lombardia",
    metaTitle: "Teloni per camion in Lombardia: interventi da te",
    metaDescription:
      "Teloni per camion su misura in Lombardia: vendita, montaggio e riparazione presso il cliente nell'Area Nord. Rilievo misure gratuito: chiedi un preventivo.",
    intro: [
      "Nell'Area Nord – Lombardia non abbiamo una sede fissa: interveniamo presso il cliente per vendita, montaggio e riparazione dei teloni per camion.",
      "Il telo viene prodotto su misura nella sede di Angri (SA) e montato sul tuo mezzo, dove lavora.",
    ],
    zoneServite: [],
  },
];

export function getPaginaLocale(slug: string): PaginaLocale | undefined {
  return PAGINE_LOCALI.find((p) => p.slug === slug);
}
