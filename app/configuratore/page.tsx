import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { SectionKicker } from "@/components/SectionKicker";
import { ConfiguratoreProvider } from "@/components/configuratore/ConfiguratoreProvider";
import { WizardShell } from "@/components/configuratore/WizardShell";
import { serviceSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { ProvaSociale } from "@/components/recensioni/ProvaSociale";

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
              Configura il tuo telone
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
      </div>
    </main>
  );
}
