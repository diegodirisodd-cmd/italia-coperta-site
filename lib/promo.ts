/**
 * Promo "Tetto + laterali" per i trasportatori della Campania.
 *
 * Fonte unica dei dati della promo: pagina /promo-campania, modulo e testi
 * WhatsApp leggono da qui. Quando un posto viene venduto basta abbassare
 * `postiRimasti`; a 0 la pagina mostra "promo esaurita" e il modulo sparisce.
 */
export const PROMO_CAMPANIA = {
  path: "/promo-campania",
  nome: "Promo Tetto + Laterali Campania",
  /** Imponibile in euro, IVA esclusa. */
  prezzo: 950,
  iva: 0.22,
  postiTotali: 5,
  /** Da aggiornare a mano a ogni posto venduto. */
  postiRimasti: 5,
  giorniConsegna: 60,
  mezzo: "bilico (semirimorchio)",
  regione: "Campania",
} as const;

export const PROMO_PREZZO_IVATO = Math.round(PROMO_CAMPANIA.prezzo * (1 + PROMO_CAMPANIA.iva));

/** "1.159 €": in it-IT Intl non mette il punto sulle cifre da 4, qui sì. */
export function euroIntero(n: number): string {
  return `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} €`;
}
