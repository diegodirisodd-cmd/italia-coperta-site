import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { SectionKicker } from "@/components/SectionKicker";
import { CandidaturaForm } from "@/components/diventa/CandidaturaForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import Link from "next/link";
import { ANNUAL_PVC_SQM, itThousands } from "@/lib/stats";

export const metadata: Metadata = pageMeta({
  title: "Diventa centro autorizzato Italia Coperta",
  description:
    "Hai un'officina o una teloneria? Diventa centro autorizzato Italia Coperta: teli prodotti da Di Riso Teloni e richieste dalla tua zona. Invia la candidatura.",
  path: "/diventa-centro",
});

const VANTAGGI = [
  {
    titolo: "Riferimento locale",
    testo: "Diventi il punto Italia Coperta della tua zona: vendita, montaggio e riparazione con un marchio riconoscibile.",
  },
  {
    titolo: "Fornitura prodotta da noi",
    testo: "Non rivendi teli di terzi: ricevi prodotto fabbricato direttamente da Di Riso, con qualità e tempi garantiti.",
  },
  {
    titolo: "Richieste dal configuratore",
    testo: "Le richieste di preventivo e riparazione della tua area ti arrivano dal sito, assegnate automaticamente.",
  },
  {
    titolo: "Listino unico",
    testo: "Prezzi chiari e coerenti su tutta la rete: lavori con margini definiti, senza sorprese.",
  },
  {
    titolo: "Marketing condiviso",
    testo: "Ti sosteniamo con il brand Italia Coperta, la presenza sulla mappa e la comunicazione online.",
  },
  {
    titolo: "Formazione e supporto",
    testo: "Ti affianchiamo su prodotto, montaggio e riparazione, con il know-how di tre generazioni.",
  },
];

// Processo: solo ciò che il sito già dice (form, valutazione, ricontatto,
// affiancamento su prodotto/montaggio/riparazione).
const PROCESSO = [
  { n: "01", t: "Invia la candidatura", d: "Compila il form con azienda, referente, zona e attività attuale." },
  { n: "02", t: "Valutiamo la tua zona", d: "Leggiamo ogni candidatura e guardiamo la copertura che già abbiamo nella tua area." },
  { n: "03", t: "Ti ricontattiamo", d: "Ne parliamo insieme per capire se c'è lo spazio per aprire un centro Italia Coperta da te." },
  { n: "04", t: "Partenza e affiancamento", d: "Ti affianchiamo su prodotto, montaggio e riparazione e la tua sede entra nella mappa dei centri." },
];

const REQUISITI = [
  "Sede o officina con spazio per lavorazione e montaggio teli",
  "Attività già avviata nel settore (officina, gommista, carrozzeria, teloneria o affine)",
  "Disponibilità a rappresentare il marchio Italia Coperta sul territorio",
  "Serietà e assistenza al cliente come priorità",
];

export default function DiventaCentroPage() {
  return (
    <main>
      {/* hero */}
      <section className="border-b border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs path="/diventa-centro" />
          <SectionKicker label="Reclutamento partner" />
          <h1 className="max-w-3xl font-display text-4xl font-bold uppercase leading-[0.98] text-avorio md:text-6xl">
            Diventa Centro Autorizzato Italia Coperta
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-avorio/80">
            Porta nella tua zona un marchio con una storia che parte dal 1950. Fornitura prodotta da noi, richieste che
            arrivano dal sito, un listino unico e il supporto di Di Riso Teloni.
          </p>
        </div>
      </section>

      {/* cosa fa un centro */}
      <section className="bg-ink-soft px-6 pt-20 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <div>
            <SectionKicker label="La rete" />
            <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
              Cosa fa un centro Italia Coperta
            </h2>
          </div>
          <div className="flex flex-col gap-4 text-[16px] leading-[1.7] text-avorio/80">
            <p>
              Un centro autorizzato è il riferimento Italia Coperta nella sua zona per la vendita, il montaggio e la
              riparazione dei teloni per camion. Lavora con teli prodotti direttamente da Di Riso Teloni nella sede di
              Angri (SA), dove ogni anno lavoriamo circa {itThousands(ANNUAL_PVC_SQM)} m² di PVC.
            </p>
            <p>
              Le richieste di preventivo e di riparazione che arrivano dal{" "}
              <Link href="/configuratore" className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
                configuratore online
              </Link>{" "}
              vengono assegnate al polo della zona, con un listino unico per tutta la rete. Oggi la rete conta la sede di
              Angri e l&apos;Area Nord – Lombardia: li trovi sulla{" "}
              <Link href="/centri" className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
                mappa dei centri
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* vantaggi */}
      <section className="border-b border-white/[0.06] bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionKicker label="Perché diventare partner" />
          <h2 className="font-display text-3xl font-bold uppercase leading-none text-avorio md:text-4xl">
            I vantaggi della rete
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VANTAGGI.map((v) => (
              <div key={v.titolo} className="rounded-lg border border-avorio/[0.14] bg-navy p-7">
                <h3 className="font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">
                  {v.titolo}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-avorio/70">{v.testo}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* processo */}
      <section className="border-b border-white/[0.06] bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionKicker label="Come funziona" />
          <h2 className="font-display text-3xl font-bold uppercase leading-none text-avorio md:text-4xl">
            Dalla candidatura all&apos;apertura
          </h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PROCESSO.map((p) => (
              <li key={p.n} className="rounded-lg border border-avorio/[0.14] bg-navy p-6">
                <span className="font-display text-2xl font-bold text-primary-on-dark">{p.n}</span>
                <h3 className="mt-3 font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">{p.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-avorio/70">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* requisiti + form */}
      <section id="candidatura" className="scroll-mt-24 bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[0.85fr_1.15fr] md:items-start">
          <div>
            <SectionKicker label="Cosa serve" />
            <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
              Requisiti
            </h2>
            <ul className="mt-6 flex flex-col gap-3.5">
              {REQUISITI.map((r) => (
                <li key={r} className="flex gap-3 text-[15px] leading-snug text-avorio/80">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-avorio/60">
              Compila il form: valutiamo ogni candidatura e ti ricontattiamo per capire insieme se c&apos;è lo
              spazio per aprire nella tua zona.
            </p>
          </div>
          <CandidaturaForm />
        </div>
      </section>
    </main>
  );
}
