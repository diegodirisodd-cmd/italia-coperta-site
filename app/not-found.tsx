import type { Metadata } from "next";
import Link from "next/link";
import { SectionKicker } from "@/components/SectionKicker";
import { waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pagina non trovata",
  description: "La pagina che cerchi non esiste o è stata spostata.",
  robots: { index: false, follow: true },
};

/** 404 in italiano con lo stile del sito (prima: pagina di default di Next,
 *  bianca e in inglese). */
export default function NotFound() {
  return (
    <main className="relative overflow-hidden bg-ink px-6 py-24 md:px-10 md:py-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 60% 55% at 30% 40%, rgba(53,51,205,0.32) 0%, rgba(11,13,24,0) 70%)" }}
      />
      <div className="relative mx-auto max-w-3xl">
        <SectionKicker label="Errore 404" />
        <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] text-avorio md:text-7xl">
          Questa pagina è rimasta <span className="text-primary">scoperta</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-avorio/80">
          Il link che hai seguito non esiste più o è stato spostato. Riparti da qui: ti copriamo noi.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline transition-colors hover:bg-primary-dark"
          >
            Torna alla home
          </Link>
          <Link
            href="/configuratore"
            className="rounded-full border-[1.5px] border-avorio/50 px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-avorio no-underline transition-colors hover:border-primary"
          >
            Configura il tuo telone
          </Link>
          <a
            href={waLink("Ciao Di Riso Teloni, non ho trovato una pagina sul sito: mi aiutate?")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border-[1.5px] border-avorio/50 px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-avorio no-underline transition-colors hover:border-primary"
          >
            Scrivici su WhatsApp
          </a>
        </div>
      </div>
    </main>
  );
}
