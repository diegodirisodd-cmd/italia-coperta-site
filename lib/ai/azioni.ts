import { PROMO_CAMPANIA } from "@/lib/promo";
import { PRODOTTO_TENDITORE } from "@/lib/shop";
import { TEL_DISPLAY, waLink } from "@/lib/site";

/** Pulsanti che l'assistente può mostrare: il modello sceglie solo un id, i
 *  collegamenti stanno qui. Nessun link scritto dal modello arriva al cliente. */
export const AZIONI = {
  whatsapp: { label: "Scrivi su WhatsApp", href: waLink("Ciao Di Riso Teloni, vorrei parlare con un operatore.") },
  telefono: { label: "Chiama ora", href: `tel:${TEL_DISPLAY.replace(/\s/g, "")}` },
  configuratore: { label: "Apri il configuratore", href: "/configuratore" },
  riparazione: { label: "Prenota una riparazione", href: "/riparazione-rapida" },
  preventivo: { label: "Chiedi un preventivo", href: "/preventivo" },
  centri: { label: "Vedi dove siamo", href: "/centri" },
  lavori: { label: "Guarda i lavori", href: "/lavori" },
  promo: { label: "Vedi la promo Campania", href: PROMO_CAMPANIA.path },
  negozio: { label: "Tenditore a cricchetto", href: PRODOTTO_TENDITORE.path },
} as const;
export type AzioneId = keyof typeof AZIONI;
export const AZIONI_ID = Object.keys(AZIONI) as [AzioneId, ...AzioneId[]];
