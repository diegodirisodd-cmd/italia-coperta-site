import Image from "next/image";
import { SectionKicker } from "@/components/SectionKicker";
import { Telo } from "@/components/motion/Telo";
import { CountUp } from "@/components/motion/CountUp";
import { yearsOfExperience } from "@/lib/stats";
import { CENTRI_ATTIVI } from "@/lib/centri";
import { Parole } from "@/components/motion/Parole";

const STATS = [
  { value: String(yearsOfExperience), label: "Anni di attività", aria: `${yearsOfExperience} anni di attività` },
  { value: "3ª", label: "Generazione", aria: "Terza generazione" },
  {
    value: String(CENTRI_ATTIVI.length),
    label: "Poli · Angri & Area Nord",
    aria: `${CENTRI_ATTIVI.length} poli: Angri e Area Nord – Lombardia`,
  },
];

export function Storia() {
  return (
    <section id="storia" className="bg-ink px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative">
          <Telo className="h-[380px] w-full rounded-2xl md:h-[480px]">
            <Image
              src="/images/fondatore-storica.jpg"
              alt="Il fondatore di Di Riso Teloni negli anni '50, agli inizi dell'attività"
              fill
              sizes="(max-width: 768px) 100vw, 45vw"
              className="object-cover"
            />
          </Telo>
          <div className="absolute bottom-4 left-4 rounded-xl bg-primary px-5 py-3.5 font-display font-bold text-white shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <span className="block text-[34px] leading-none">1950</span>
            <span className="mt-0.5 block text-[11px] font-semibold tracking-[0.16em]">ANNO DI FONDAZIONE</span>
          </div>
        </div>
        <div>
          <SectionKicker label="Dal 1950 · Terza generazione" />
          <h2 data-reveal="titolo" className="font-display text-4xl font-bold uppercase leading-[0.98] text-avorio md:text-5xl">
            <Parole>{"Una famiglia, tre generazioni sulla strada"}</Parole>
          </h2>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-avorio/80">
            Dal 1950 la famiglia Di Riso cuce teloni per camion pensati per resistere al tempo e ai chilometri.
            Oggi l&apos;azienda è guidata da <strong className="font-semibold text-avorio">Domenico</strong> e{" "}
            <strong className="font-semibold text-avorio">Diego Di Riso</strong>, terza generazione: la stessa
            mano artigiana di allora, con processi e materiali di oggi.
          </p>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-avorio/70">
            Sede produttiva ad Angri (SA), interventi presso il cliente nell&apos;Area Nord – Lombardia e un
            servizio attivo in tutta Italia, accanto a chi lavora ogni giorno con il proprio mezzo.
          </p>
          {/* Una riga per statistica (numero + etichetta) sotto sm e fra md e lg, dove la colonna
             di testo è stretta: tre colonne facevano uscire "GENERAZIONE" dal box (375 e 768 px). */}
          <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-5 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 sm:block sm:py-6 md:flex md:py-4 lg:block lg:py-6"
              >
                <div className="min-w-[2.5ch] font-display text-4xl font-semibold leading-none text-white" aria-hidden="true">
                  <CountUp value={stat.value} />
                </div>
                <div className="text-xs uppercase tracking-[0.1em] text-avorio/65 sm:mt-1.5 md:mt-0 lg:mt-1.5" aria-hidden="true">
                  {stat.label}
                </div>
                <span className="sr-only">{stat.aria}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
