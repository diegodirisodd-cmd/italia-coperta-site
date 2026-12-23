import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { LegalArticle, LegalSection } from "@/components/legal/LegalArticle";
import { AZIENDA, EMAIL } from "@/lib/site";
import { assistenteAttivo } from "@/lib/ai/attivo";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy",
  description:
    "Informativa sul trattamento dei dati personali di Di Riso Teloni / Italia Coperta.",
  path: "/privacy",
  noindex: true,
});

export default function PrivacyPage() {
  return (
    <LegalArticle path="/privacy" title="Privacy Policy" lastUpdated="30 novembre 2026">
      <LegalSection heading="Titolare del trattamento">
        <p>{AZIENDA.ragioneSociale}</p>
        <p>Sede: {AZIENDA.sedeLegale}</p>
        <p>
          P.IVA/CF: {AZIENDA.piva} — REA {AZIENDA.rea}
        </p>
        <p>
          PEC:{" "}
          <a href={`mailto:${AZIENDA.pec}`} className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
            {AZIENDA.pec}
          </a>
        </p>
        <p>
          Email:{" "}
          <a href={`mailto:${EMAIL}`} className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
            {EMAIL}
          </a>
        </p>
      </LegalSection>

      <LegalSection heading="Dati raccolti e finalità">
        <p>
          Raccogliamo dati personali esclusivamente per le finalità connesse ai servizi richiesti attraverso
          questo sito:
        </p>

        <p>
          <strong className="font-semibold text-avorio/90">Richiesta preventivo e configuratore online</strong>
          <br />
          Nome, ragione sociale, email, numero di telefono, indirizzo, dettagli della richiesta (tipo di
          lavorazione, misure, colore) ed eventuali fotografie caricate volontariamente dall&apos;utente per la
          valutazione del lavoro. Base giuridica: esecuzione di misure precontrattuali su richiesta
          dell&apos;interessato (art. 6.1.b GDPR).
        </p>

        {assistenteAttivo() && (
          <p>
            <strong className="font-semibold text-avorio/90">Di Riso AI (assistente automatico)</strong>
            <br />
            Se apri la chat, i messaggi e le foto che invii vengono elaborati da un sistema di intelligenza
            artificiale per risponderti e preparare la richiesta. Non salviamo il testo della chat sui nostri
            sistemi: registriamo solo conteggi anonimi (numero di messaggi e costo). Le foto diventano allegati
            della richiesta solo se scegli di aprirla nel configuratore. Ti chiediamo di non scrivere dati
            personali nella chat. Nessuna decisione è presa in automatico: ogni richiesta è valutata da una
            persona. Base giuridica: esecuzione di misure precontrattuali su tua richiesta (art. 6.1.b GDPR).
          </p>
        )}

        <p>
          <strong className="font-semibold text-avorio/90">Prenotazione riparazione rapida</strong>
          <br />
          Nome, contatti, dettagli del mezzo e del problema segnalato. Stessa base giuridica del punto
          precedente.
        </p>

        <p>
          <strong className="font-semibold text-avorio/90">Candidatura come centro partner</strong>
          <br />
          Dati aziendali e di contatto forniti volontariamente per la valutazione della candidatura.
        </p>

        <p>
          <strong className="font-semibold text-avorio/90">Acquisto prodotti (shop online)</strong>
          <br />
          L&apos;acquisto viene elaborato interamente da Stripe, fornitore terzo specializzato in pagamenti
          online. Non riceviamo né conserviamo i dati della tua carta di pagamento. Riceviamo solo i dati
          necessari a evadere l&apos;ordine: nome, indirizzo di spedizione, email, eventuale numero di
          telefono. Base giuridica: esecuzione del contratto di vendita (art. 6.1.b GDPR).
        </p>

        <p>
          <strong className="font-semibold text-avorio/90">Recensioni</strong>
          <br />
          Le recensioni mostrate sul sito provengono dalla nostra scheda Google Business Profile pubblica e
          sono pubblicate da terzi in autonomia su Google; non raccogliamo né pubblichiamo recensioni per conto
          degli utenti attraverso questo sito.
        </p>
      </LegalSection>

      <LegalSection heading="Conservazione dei dati">
        <p>
          I dati vengono conservati per il tempo necessario a evadere la richiesta e, per obblighi
          contabili/fiscali relativi a ordini e fatturazione, per il periodo previsto dalla normativa vigente
          (10 anni per la documentazione fiscale, art. 2220 c.c.).
        </p>
      </LegalSection>

      <LegalSection heading="Soggetti terzi che trattano i dati (responsabili del trattamento)">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="font-semibold text-avorio/90">Supabase</strong> (hosting database, UE — regione
            eu-central-1): conservazione strutturata delle richieste
          </li>
          <li>
            <strong className="font-semibold text-avorio/90">Resend</strong>: invio delle email di conferma e
            notifica
          </li>
          <li>
            <strong className="font-semibold text-avorio/90">Stripe</strong>: elaborazione dei pagamenti online
          </li>
          <li>
            <strong className="font-semibold text-avorio/90">Cloudflare Turnstile</strong> (Cloudflare, Inc.):
            verifica anti-bot dei moduli (preventivo, configuratore, prenotazione, contatti, candidatura). Al
            caricamento di una pagina con un modulo, Turnstile elabora dati tecnici del browser e del
            dispositivo, tra cui indirizzo IP e user agent, per distinguere una persona da un programma
            automatico. Base giuridica: legittimo interesse a proteggere i moduli da spam e abusi (art. 6.1.f
            GDPR). Per alcuni segnali usati a migliorare il rilevamento dei bot Cloudflare agisce come titolare
            autonomo (
            <a
              href="https://www.cloudflare.com/it-it/turnstile-privacy-policy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-on-dark underline underline-offset-2 hover:text-avorio"
            >
              Turnstile Privacy Addendum
            </a>
            ). Possibile trasferimento extra-UE, coperto dal Data Privacy Framework UE-USA e dalle clausole
            contrattuali standard.
          </li>
          <li>
            <strong className="font-semibold text-avorio/90">Upstash</strong> (database Redis gestito): limita
            il numero di invii dallo stesso indirizzo IP (protezione da abusi). L&apos;IP è usato come chiave
            temporanea e viene cancellato automaticamente alla scadenza della finestra di controllo (da 10
            minuti a 24 ore). Base giuridica: legittimo interesse alla sicurezza del servizio (art. 6.1.f GDPR).
          </li>
          <li>
            <strong className="font-semibold text-avorio/90">Vercel</strong>: hosting ed erogazione del sito
          </li>
          {assistenteAttivo() && (
            <li>
              <strong className="font-semibold text-avorio/90">Vercel AI Gateway e fornitori dei modelli AI</strong>{" "}
              (Anthropic e i suoi fornitori cloud): elaborazione dei messaggi e delle foto inviati a Di Riso AI. Le
              richieste sono instradate solo a fornitori che non usano i contenuti per addestrare i modelli.
              Possibile trasferimento extra-UE.
            </li>
          )}
        </ul>
        <p>
          Questi fornitori operano in qualità di responsabili del trattamento o, per i trasferimenti extra-UE
          eventualmente necessari al loro funzionamento, adottano garanzie adeguate previste dal GDPR (clausole
          contrattuali standard).
        </p>
      </LegalSection>

      <LegalSection heading="Diritti dell'interessato">
        <p>
          Hai diritto di accedere ai tuoi dati, richiederne la rettifica, la cancellazione, la limitazione del
          trattamento, la portabilità, e di opporti al trattamento, scrivendo a{" "}
          <a href={`mailto:${EMAIL}`} className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
            {EMAIL}
          </a>
          . Hai inoltre diritto di proporre reclamo al Garante per la Protezione dei Dati Personali (
          <a
            href="https://www.garanteprivacy.it"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-on-dark underline underline-offset-2 hover:text-avorio"
          >
            www.garanteprivacy.it
          </a>
          ).
        </p>
      </LegalSection>

      <LegalSection heading="Modifiche">
        <p>
          Questa informativa può essere aggiornata; la data di ultimo aggiornamento è indicata in cima alla
          pagina.
        </p>
      </LegalSection>
    </LegalArticle>
  );
}
