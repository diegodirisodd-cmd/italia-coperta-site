import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { SectionKicker } from "@/components/SectionKicker";
import { ConfiguratoreProvider } from "@/components/configuratore/ConfiguratoreProvider";
import { WizardShell } from "@/components/configuratore/WizardShell";
import { serviceSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { ProvaSociale } from "@/components/recensioni/ProvaSociale";
import Link from "next/link";
import { STEP_META } from "@/lib/configuratore/reducer";

export const metadata: Metadata = pageMeta({
  title: "Configuratore online: preventivo telone camion",
  description:
    "Preventivo telone camion online: scegli mezzo, tipo di telo, colore e misure in pochi passaggi, anche con foto. Gratuito e senza impegno, rispondiamo noi.",
  path: "/configuratore",
});

export default function ConfiguratorePage() {
  return (
    <main className="bg-ink-soft px-6 py-20 md:px-10">
      <div className="mx-auto max-w-6xl">
        <JsonLd
          data={serviceSchema({
            name: "Preventivo telone per camion su misura",
            serviceType: "Preventivo teloni per camion",
            description:
              "Configuratore online per teloni per camion in 9 passaggi: tipo di mezzo, intervento, colore, misure ed extra, con richiesta di preventivo gratuita.",
            path: "/configuratore",
          })}
        />
        <Breadcrumbs path="/configuratore" />
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <SectionKicker label="Costruisci la tua richiesta" />
            <h1 className="font-display text-4xl font-bold uppercase leading-none text-avorio md:text-5xl">
              Configura il tuo telone per camion
            </h1>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-avorio/70">
            Rispondi a poche domande sul tuo mezzo e sull&apos;intervento: ti ricontattiamo
            noi con il preventivo su misura, senza impegno.{" "}
            <strong className="font-semibold text-avorio">Veniamo noi da te, in tutta Italia:</strong> rilievo misure e
            montaggio sul tuo mezzo.
          </p>
        </div>

        <ConfiguratoreProvider>
          <WizardShell />
        </ConfiguratoreProvider>

        <div className="mt-12">
          <ProvaSociale service="Completo" />
        </div>

        {/* Testo di supporto: come funziona il preventivo (passaggi reali del wizard). */}
        <section className="mt-16 grid gap-10 border-t border-avorio/10 pt-12 md:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Preventivo telone camion: come funziona
            </h2>
            <div className="mt-5 flex flex-col gap-4 text-[16px] leading-[1.7] text-avorio/80">
              <p>
                Il configuratore raccoglie in un&apos;unica richiesta tutto quello che ci serve per prepararti un preventivo
                per il telone del tuo camion: il tipo di mezzo, se ti serve un telo completo, una sostituzione o una
                riparazione, colore e personalizzazione, misure ed extra. Puoi allegare le foto del mezzo, del telo attuale
                o del danno e il logo da stampare.
              </p>
              <p>
                Se non hai le misure non è un problema: scegli il rilievo e veniamo noi dove si trova il mezzo, gratis, in
                tutta Italia. La bozza si salva nel browser, così puoi riprendere la richiesta in un secondo momento.
              </p>
              <p>
                Preferisci parlarne a voce? Trovi telefono e WhatsApp nella pagina{" "}
                <Link href="/contatti" className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
                  contatti
                </Link>
                ; per altri tipi di copertura usa il{" "}
                <Link href="/preventivo" className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
                  form preventivo
                </Link>
                .
              </p>
            </div>
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold uppercase tracking-[0.02em] text-avorio">I passaggi</h3>
            <ol className="mt-5 grid gap-2.5">
              {Object.values(STEP_META).map((s, i) => (
                <li key={s.label} className="flex items-baseline gap-3 text-[15px] text-avorio/80">
                  <span className="w-6 flex-none font-display font-bold text-primary-on-dark">{i + 1}</span>
                  {s.title}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </main>
  );
}
