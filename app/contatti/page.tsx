import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { CENTRI_ATTIVI } from "@/lib/centri";
import { SectionKicker } from "@/components/SectionKicker";
import { RichiestaForm } from "@/components/contatti/RichiestaForm";
import Link from "next/link";
import { WHATSAPP_DISPLAY, EMAIL, AZIENDA, waLink } from "@/lib/site";
import { INTERVENTI } from "@/lib/riparazione";
import { contactPageSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

const TITLE = "Contatti e preventivi — Angri (SA), Lombardia";
const DESCRIPTION =
  "Contatta Di Riso Teloni: sede ad Angri (SA), Via dei Goti 183, e interventi presso il cliente in Lombardia. Scrivici su WhatsApp per un preventivo gratuito.";

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/contatti" });

const link = "text-primary-on-dark underline underline-offset-2 hover:text-avorio";

// Come funziona: solo passaggi già descritti altrove sul sito (configuratore,
// "Veniamo noi da te", preventivo gratuito).
const PASSI = [
  {
    n: "01",
    t: "Ci scrivi o compili il configuratore",
    d: "Su WhatsApp, al telefono, per email o con il form di questa pagina. Per un telone per camion il configuratore ti guida in 9 passaggi: mezzo, tipo di intervento, colore, misure ed extra, con la possibilità di allegare foto.",
  },
  {
    n: "02",
    t: "Rilievo misure, gratuito",
    d: "Veniamo dove si trova il tuo mezzo e prendiamo noi le misure, in tutta Italia. Se preferisci, ce le mandi tu: lunghezza e altezza del telo, larghezza del mezzo, altezza da terra e numero di centine.",
  },
  {
    n: "03",
    t: "Preventivo su misura, senza impegno",
    d: "Ti ricontattiamo noi con una proposta concreta: materiali, misure e tempi chiari, prima di qualsiasi lavorazione.",
  },
  {
    n: "04",
    t: "Produzione e montaggio",
    d: "Il telo viene prodotto nella sede di Angri (SA) e montato sul posto, dove lavora il tuo mezzo, oppure in sede.",
  },
];

const DA_PREPARARE = [
  "Il tipo di mezzo (bilico, motrice, rimorchio, furgone, collo d'oca o altro)",
  "Foto del mezzo e del telo attuale, e del danno se si tratta di una riparazione",
  "Le misure, se le hai già (altrimenti veniamo noi a prenderle)",
  "Il logo, se vuoi il telo personalizzato",
  "Città e provincia in cui si trova il mezzo e quanto è urgente",
];

// Una sola fonte: lib/centri.ts.
const SEDI = CENTRI_ATTIVI.map((c) => ({
  nome: c.citta,
  ruolo: c.tipo,
  indirizzo: c.indirizzo,
  servizi: c.servizi,
  tel: c.tel,
}));

export default function ContattiPage() {
  return (
    <main>
      <JsonLd data={contactPageSchema("/contatti", TITLE, DESCRIPTION)} />

      {/* hero */}
      <section className="border-b border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs path="/contatti" />
          <SectionKicker label="Parliamone" />
          <h1 className="font-display text-4xl font-bold uppercase leading-none text-avorio md:text-6xl">
            Contatti e preventivi teloni
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-avorio/80">
            Sede produttiva ad Angri (SA), Area Nord – Lombardia con interventi presso il cliente e un servizio
            attivo in tutta Italia. Scrivici
            su WhatsApp per una risposta veloce, chiamaci o compila il form: ti ricontattiamo noi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <a
              href={waLink("Ciao Di Riso Teloni, avrei una richiesta.")}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
            >
              Scrivici su WhatsApp
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="rounded-md border-[1.5px] border-avorio/50 px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-avorio no-underline"
            >
              {EMAIL}
            </a>
          </div>
        </div>
      </section>

      {/* sedi + form */}
      <section className="bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[0.9fr_1.1fr] md:items-start">
          <div className="flex flex-col gap-5">
            {SEDI.map((s) => (
              <div key={s.nome} className="rounded-lg border border-primary/25 bg-navy p-7">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-on-dark">{s.ruolo}</span>
                <h2 className="mt-2 font-display text-2xl font-bold uppercase text-avorio">{s.nome}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-avorio/80">{s.indirizzo}</p>
                <p className="mt-1 text-[14px] text-primary-on-dark">{s.servizi}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={`tel:${s.tel.replace(/\s/g, "")}`}
                    className="font-display text-lg font-semibold tracking-[0.03em] text-avorio no-underline"
                  >
                    {s.tel}
                  </a>
                </div>
              </div>
            ))}
            <p className="text-xs text-avorio/55">
              WhatsApp e telefono: {WHATSAPP_DISPLAY} · un&apos;unica linea per tutte le richieste.
            </p>
          </div>
          <RichiestaForm tipo="contatto" />
        </div>
      </section>

      {/* aree servite */}
      <section className="border-t border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
          <div>
            <SectionKicker label="Dove interveniamo" />
            <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
              Aree servite: tutta Italia
            </h2>
            <div className="mt-6 flex flex-col gap-4 text-[16px] leading-[1.7] text-avorio/80">
              <p>
                La <strong className="font-semibold text-avorio">sede principale è ad Angri (SA)</strong>, in Via dei
                Goti 183: qui produciamo i teloni, facciamo vendita e riparazioni e gestiamo le richieste del
                configuratore. Puoi portare il mezzo direttamente in sede.
              </p>
              <p>
                Nell&apos;<strong className="font-semibold text-avorio">Area Nord – Lombardia</strong> non abbiamo una
                sede fissa: interveniamo presso il cliente per vendita, montaggio e riparazione.
              </p>
              <p>
                Nel resto d&apos;Italia vale la stessa regola:{" "}
                <strong className="font-semibold text-avorio">veniamo noi da te</strong> per il rilievo misure e il
                montaggio sul tuo mezzo, così il camion non deve fare viaggi fino alla nostra sede. Se sei in
                un&apos;altra zona, nel configuratore scegli &laquo;Altro punto in Italia&raquo; e ti assegniamo il
                polo più vicino. Tutti i poli sono sulla{" "}
                <Link href="/centri" className={link}>
                  mappa dei centri Italia Coperta
                </Link>
                .
              </p>
            </div>
          </div>
          <div>
            <SectionKicker label="Tempi" />
            <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
              Quanto ci vuole
            </h2>
            <div className="mt-6 flex flex-col gap-4 text-[16px] leading-[1.7] text-avorio/80">
              <p>
                Per un telone nuovo i tempi dipendono da mezzo, misure e accessori: te li indichiamo nel preventivo.
                Nel configuratore puoi segnalare l&apos;urgenza, da &laquo;entro 30 giorni&raquo; fino a
                &laquo;mezzo fermo&raquo;.
              </p>
              <p>
                Molte riparazioni si fanno mentre aspetti. Tempi indicativi, confermati alla prenotazione:
              </p>
              <ul className="flex flex-col gap-2">
                {INTERVENTI.filter((i) => i.tempo).map((i) => (
                  <li key={i.id} className="flex gap-3 text-[15px] text-avorio/80">
                    <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                    {i.label}: {i.tempo}
                  </li>
                ))}
              </ul>
              <p>
                Per le urgenze ti richiamiamo anche in giornata: prenota dalla pagina{" "}
                <Link href="/riparazione-rapida" className={link}>
                  riparazione teloni camion
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* come funziona */}
      <section className="border-t border-white/[0.06] bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionKicker label="Preventivo e rilievo misure" />
          <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
            Come funziona
          </h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PASSI.map((p) => (
              <li key={p.n} className="rounded-lg border border-avorio/[0.14] bg-navy p-6">
                <span className="font-display text-2xl font-bold text-primary-on-dark">{p.n}</span>
                <h3 className="mt-3 font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">{p.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-avorio/70">{p.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 grid gap-10 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h3 className="font-display text-xl font-semibold uppercase tracking-[0.02em] text-avorio">
                Cosa preparare per un preventivo veloce
              </h3>
              <ul className="mt-4 flex flex-col gap-3">
                {DA_PREPARARE.map((d) => (
                  <li key={d} className="flex gap-3 text-[15px] leading-snug text-avorio/80">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                    {d}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/configuratore"
                  className="rounded-full bg-primary px-6 py-3.5 font-display text-[14px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
                >
                  Apri il configuratore
                </Link>
                <a
                  href={waLink("Ciao Di Riso Teloni, vorrei un preventivo per un telone.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border-[1.5px] border-avorio/50 px-6 py-3.5 font-display text-[14px] font-semibold uppercase tracking-[0.05em] text-avorio no-underline"
                >
                  Preventivo su WhatsApp
                </a>
              </div>
            </div>
            <div className="h-fit rounded-lg border border-primary/25 bg-navy p-6 text-[14px] leading-relaxed text-avorio/75">
              <h3 className="font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">Dati societari</h3>
              <p className="mt-3">
                Titolare: {AZIENDA.ragioneSociale}
                <br />
                Sede legale: {AZIENDA.sedeLegale}
                <br />
                P.IVA {AZIENDA.piva} · REA {AZIENDA.rea}
                <br />
                PEC: {AZIENDA.pec}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
