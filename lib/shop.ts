// Prodotto del mini-shop — FONTE UNICA per la pagina, il Product JSON-LD e la
// sitemap immagini. Dati reali: etichetta del prodotto (LOADLOK), prezzo e
// spedizione impostati sullo Stripe Payment Link.

export const PRODOTTO_TENDITORE = {
  path: "/negozio/tenditore-cricchetto",
  nome: "Tenditore a cricchetto standard",
  brand: "LOADLOK",
  prezzo: 13,
  spedizione: 5,
  colore: "Blu",
  materiale: "Cricchetto in acciaio inox, cinghia in poliestere, gancio aperto zincato",
  stripePaymentLink: "https://buy.stripe.com/9B6fZ90R372GfOS5VSc7u0c",
  images: [
    {
      src: "/images/shop/tenditore-cricchetto-02.jpg",
      alt: "Tenditore a cricchetto blu LOADLOK: cricchetto in acciaio e cinghia avvolta, vista laterale",
    },
    {
      src: "/images/shop/tenditore-cricchetto-05.jpg",
      alt: "Cinghia blu del tenditore LOADLOK arrotolata, con gancio aperto zincato",
    },
    {
      src: "/images/shop/tenditore-cricchetto-01.jpg",
      alt: "Tenditore a cricchetto LOADLOK visto dall'alto, con cricchetto e ganci zincati",
    },
    {
      src: "/images/shop/tenditore-cricchetto-03-dettaglio.jpg",
      alt: "Dettaglio della ruota dentata del cricchetto in acciaio",
    },
    {
      src: "/images/shop/tenditore-cricchetto-04-etichetta.jpg",
      alt: "Etichetta LOADLOK del tenditore: lunghezza totale 9,00 m, cinghia lunga 8,60 m, cinghia corta 0,40 m",
    },
  ],
} as const;

/** "13,00 €" — formato italiano deterministico (niente Intl → niente mismatch SSR/CSR). */
export function euro(n: number): string {
  return `${n.toFixed(2).replace(".", ",")} €`;
}
