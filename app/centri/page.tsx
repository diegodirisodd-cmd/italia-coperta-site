import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import Link from "next/link";
import { SectionKicker } from "@/components/SectionKicker";
import { CentriExplorer } from "@/components/centri/CentriExplorer";
import { CENTRI_ATTIVI } from "@/lib/centri";
import { localBusinessSchema, serviceSchema, jsonLdScriptProps } from "@/lib/seo/schema";

export const metadata: Metadata = pageMeta({
  title: "Centri Autorizzati Italia Coperta — mappa e contatti",
  description:
    "La rete Italia Coperta: sede ad Angri (SA) e Area Nord – Lombardia con interventi presso il cliente. Vendita, montaggio e riparazione di teloni per camion.",
  path: "/centri",
});


export default function CentriPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScriptProps(localBusinessSchema())}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScriptProps(
          serviceSchema({
            name: "Rete Centri Autorizzati Italia Coperta",
            description:
              "Vendita, montaggio e riparazione di teloni per camion presso i centri autorizzati Italia Coperta in tutta Italia.",
          }),
        )}
      />

      {/* hero */}
      <section className="border-b border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl text-center">
          <SectionKicker label="Presenti in tutta Italia" center />
          <h1 className="font-display text-4xl font-bold uppercase leading-none text-avorio md:text-6xl">
            Centri Autorizzati Italia Coperta
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-avorio/80">
            Sede produttiva ad <strong className="text-avorio">Angri (SA)</strong> e interventi presso il cliente
            nell&apos;<strong className="text-avorio">Area Nord – Lombardia</strong>, con rilievo misure gratuito in tutta
            Italia. Tocca un polo sulla mappa per contatti e servizi.
          </p>
        </div>
      </section>

      {/* map */}
      <section className="border-b border-white/[0.06] bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <CentriExplorer />
        </div>
      </section>

      {/* diventa centro CTA */}
      <section className="bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-lg border border-primary/25 bg-navy-black px-8 py-10 md:flex-row md:items-center md:px-12">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Vuoi portare Italia Coperta nella tua zona?
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-avorio/75">
              Cerchiamo officine e telonerie partner. Fornitura prodotta da noi, richieste dal configuratore, un
              marchio riconoscibile: oggi {CENTRI_ATTIVI.length} poli, domani anche il tuo.
            </p>
          </div>
          <Link
            href="/diventa-centro#candidatura"
            className="whitespace-nowrap rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
          >
            Diventa centro Italia Coperta
          </Link>
        </div>
      </section>
    </main>
  );
}
