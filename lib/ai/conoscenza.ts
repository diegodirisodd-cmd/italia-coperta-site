import "server-only";
import { AREA_NORD_FULL, CENTRI } from "@/lib/centri";
import { PROMO_CAMPANIA } from "@/lib/promo";
import { FAQ_RIPARAZIONE, INTERVENTI, TEMPI } from "@/lib/riparazione";
import { SETTORI } from "@/lib/settori";
import { euro, PRODOTTO_TENDITORE } from "@/lib/shop";
import { creaRicerca, type Brano } from "./ricerca";

/**
 * Base di conoscenza di Di Riso AI: SOLO testi e dati già pubblicati sul sito,
 * letti dalle stesse fonti delle pagine. Se cambia un testo del sito cambia
 * anche ciò che sa l'assistente, senza doppioni da tenere allineati.
 */
const pulisci = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");

export const BRANI: Brano[] = [
  ...SETTORI.flatMap((s) => {
    const fonte = `/settori/${s.slug}`;
    return [
      { titolo: s.cardTitle, testo: pulisci([s.tagline, ...s.highlights].join(". ")), fonte },
      ...s.body.map((p) => ({ titolo: s.cardTitle, testo: pulisci(p), fonte })),
      ...(s.sections ?? []).map((x) => ({
        titolo: x.h2,
        testo: pulisci([...x.paragraphs, ...(x.list ?? []).map((l) => `${l.t}: ${l.d}`)].join(" ")),
        fonte,
      })),
      ...(s.faq ?? []).map((f) => ({ titolo: f.question, testo: pulisci(f.answer), fonte })),
    ];
  }),
  ...FAQ_RIPARAZIONE.map((f) => ({ titolo: f.question, testo: f.answer, fonte: "/riparazione-rapida" })),
  {
    titolo: "Tempi indicativi di riparazione",
    testo: `${[...TEMPI.map((t) => `${t.label}: ${t.valore}`), ...INTERVENTI.map((i) => `${i.label}${i.tempo ? ` ${i.tempo}` : ""}`)].join("; ")}. Sono tempi indicativi, da confermare alla prenotazione.`,
    fonte: "/riparazione-rapida",
  },
  {
    titolo: "Sedi, centri e zone servite: assistenza vicino a te",
    testo: `${CENTRI.map((c) => `${c.citta}: ${c.tipo}. ${c.indirizzo}. Servizi: ${c.servizi}`).join(". ")}. ${AREA_NORD_FULL}. Rilievo misure gratuito e montaggio in tutta Italia, dove si trova il mezzo.`,
    fonte: "/centri",
  },
  {
    titolo: "Rilievo misure: prendete voi le misure del camion? Veniamo noi",
    testo:
      "Sì: il rilievo misure è gratuito in tutta Italia, veniamo dove si trova il mezzo. Il telo si produce ad Angri (SA) e poi torniamo a montarlo sul posto. In alternativa il cliente inserisce le misure nel configuratore.",
    fonte: "/#tutta-italia",
  },
  {
    titolo: "Negozio online: tenditore a cricchetto, prezzo e spedizione",
    testo: `${PRODOTTO_TENDITORE.nome} ${PRODOTTO_TENDITORE.brand}, colore ${PRODOTTO_TENDITORE.colore}. ${PRODOTTO_TENDITORE.materiale}. Prezzo ${euro(PRODOTTO_TENDITORE.prezzo)} più ${euro(PRODOTTO_TENDITORE.spedizione)} di spedizione. Lunghezza totale 9,00 m.`,
    fonte: PRODOTTO_TENDITORE.path,
  },
  ...(PROMO_CAMPANIA.postiRimasti > 0
    ? [
        {
          titolo: "Promozione prezzo tetto + laterali Campania",
          testo: `Promo tetto + laterali per ${PROMO_CAMPANIA.mezzo}, con logo Di Riso Teloni sulle fiancate: ${PROMO_CAMPANIA.prezzo} € + IVA, pagamento anticipato, consegna entro ${PROMO_CAMPANIA.giorniConsegna} giorni dal rilievo misure. Solo per trasportatori della ${PROMO_CAMPANIA.regione}, posti limitati (${PROMO_CAMPANIA.postiTotali} in totale).`,
          fonte: PROMO_CAMPANIA.path,
        },
      ]
    : []),
];

export const cercaConoscenza = creaRicerca(BRANI);
