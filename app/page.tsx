import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { Hero } from "@/components/home/Hero";
import { isNatale } from "@/lib/stagione";
import { StatsBand } from "@/components/home/StatsBand";
import { Storia } from "@/components/home/Storia";
import { ServizioItalia } from "@/components/home/ServizioItalia";
import { Aree } from "@/components/home/Aree";
import { LavoriPreview } from "@/components/home/LavoriPreview";
import { ConfiguratoreTeaser } from "@/components/home/ConfiguratoreTeaser";
import { RiparazionePreview } from "@/components/home/RiparazionePreview";
import { CentriMapPreview } from "@/components/home/CentriMapPreview";
import { Finanziamento } from "@/components/home/Finanziamento";
import { Recensioni } from "@/components/home/Recensioni";
import { CiHannoScelto } from "@/components/home/CiHannoScelto";

export const metadata: Metadata = pageMeta({
  // Il title della home inizia con il marchio (ricerche "di riso teloni").
  title: "Di Riso Teloni — Teloni per camion e teli per bilico dal 1950",
  description:
    "Teloni per camion e teli per bilico su misura dal 1950. Rilievo misure e montaggio in tutta Italia, produzione ad Angri (SA). Chiedi un preventivo gratuito.",
  path: "/",
  absoluteTitle: true,
});

// La home si rigenera ogni ora: così il tema di Natale si accende e si spegne da solo (lib/stagione.ts).
export const revalidate = 3600;

export default function HomePage() {
  return (
    // Organization/LocalBusiness + WebSite arrivano dal layout (su tutte le pagine).
    <main>
      <Hero natale={isNatale()} />
      <StatsBand />
      <ServizioItalia />
      <Storia />
      <Aree />
      <LavoriPreview />
      <ConfiguratoreTeaser />
      <RiparazionePreview />
      <CentriMapPreview />
      <Finanziamento />
      <Recensioni />
      <CiHannoScelto />
    </main>
  );
}
