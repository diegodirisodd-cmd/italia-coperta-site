import "server-only";
import { tool } from "ai";
import { z } from "zod";
import { AZIONI_ID } from "./azioni";
import { cercaConoscenza } from "./conoscenza";
import { esitoScheda, schemaScheda } from "./scheda";

/** Strumenti autorizzati. Nessuno scrive su database, manda email o prenota. */
export const strumenti = {
  cerca_informazioni: tool({
    description: "Cerca nelle informazioni ufficiali di Di Riso Teloni: prodotti, materiali, riparazioni, tempi, zone, prezzi pubblicati, promo.",
    inputSchema: z.object({ domanda: z.string().min(2).max(200) }),
    execute: async ({ domanda }) => {
      const trovati = cercaConoscenza(domanda);
      return trovati.length
        ? { trovati: trovati.map((b) => ({ titolo: b.titolo, testo: b.testo })) }
        : { trovati: [], nota: "Nessuna informazione ufficiale: proponi un operatore." };
    },
  }),
  prepara_configuratore: tool({
    description: "Mostra al cliente la scheda della sua richiesta, pronta da aprire nel configuratore del sito. Non invia nulla.",
    inputSchema: schemaScheda,
    execute: async (s) => esitoScheda(s),
  }),
  mostra_azioni: tool({
    description: "Mostra da uno a tre pulsanti utili (operatore su WhatsApp, telefono, riparazione, promo...).",
    inputSchema: z.object({ azioni: z.array(z.enum(AZIONI_ID)).min(1).max(3) }),
    execute: async ({ azioni }) => ({ azioni: [...new Set(azioni)] }),
  }),
};
