import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { CENTRI_ATTIVI } from "@/lib/centri";
import { SectionKicker } from "@/components/SectionKicker";
import { RichiestaForm } from "@/components/contatti/RichiestaForm";
import { WHATSAPP_DISPLAY, EMAIL, waLink } from "@/lib/site";
import { contactPageSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

const TITLE = "Contatti e preventivi — Angri (SA), Lombardia";
const DESCRIPTION =
  "Contatta Di Riso Teloni: sede ad Angri (SA), Via dei Goti 183, e interventi presso il cliente in Lombardia. Scrivici su WhatsApp per un preventivo gratuito.";

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/contatti" });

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
            Contatti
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
    </main>
  );
}
