import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMeta } from "@/lib/seo/meta";
import { SectionKicker } from "@/components/SectionKicker";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { PromoForm } from "@/components/promo/PromoForm";
import { PROMO_CAMPANIA as P, PROMO_PREZZO_IVATO, euroIntero } from "@/lib/promo";
import { waLink, WHATSAPP_DISPLAY } from "@/lib/site";

const prezzo = euroIntero(P.prezzo);
const prezzoIvato = euroIntero(PROMO_PREZZO_IVATO);
const esaurita = P.postiRimasti <= 0;
const WA = waLink(
  `Ciao Di Riso Teloni, voglio prenotare un posto della promo tetto + laterali a ${prezzo} + IVA per il mio bilico in Campania.`,
);

export const metadata: Metadata = pageMeta({
  title: `Promo tetto + laterali bilico a ${prezzo} + IVA — Campania`,
  description: `Tetto + coppia di laterali per bilico con logo Di Riso Teloni sulle fiancate a ${prezzo} + IVA. Rilievo misure gratuito, consegna entro ${P.giorniConsegna} giorni. Solo ${P.postiTotali} posti per i trasportatori della Campania.`,
  path: P.path,
  image: {
    url: "/images/home/bilico-diriso-lato.jpg",
    alt: "Bilico con teli laterali blu e logo Di Riso Teloni sulla fiancata",
    width: 1200,
    height: 675,
  },
});

const INCLUSO = [
  { t: "Telo tetto", d: "Nuovo, su misura per il tuo semirimorchio." },
  { t: "Coppia di laterali", d: "Destro e sinistro, realizzati sulle misure prese sul tuo mezzo." },
  { t: "Logo Di Riso Teloni", d: "Stampato sulle fiancate, come sui bilici della foto." },
  { t: "Rilievo misure gratuito", d: "Veniamo noi dove si trova il bilico, in tutta la Campania." },
];

const PASSI = [
  { n: "01", t: "Prenoti il posto", d: "Dal modulo qui sotto o su WhatsApp. Ti richiamiamo per fissare il rilievo." },
  { n: "02", t: "Rilievo misure", d: "Un nostro tecnico misura il semirimorchio presso la tua sede. Gratis." },
  { n: "03", t: "Pagamento anticipato", d: `Paghi ${prezzo} + IVA e il posto è tuo. Partiamo con la produzione.` },
  { n: "04", t: "Consegna in 60 giorni", d: `Tetto e laterali pronti entro ${P.giorniConsegna} giorni dalla data del rilievo.` },
];

const CONDIZIONI = [
  `Prezzo: ${prezzo} + IVA 22% (${prezzoIvato} IVA inclusa) per tetto + coppia di laterali.`,
  `Valida solo per ${P.mezzo}.`,
  `Riservata ai trasportatori con sede o mezzo in ${P.regione}.`,
  "La promo prevede il logo Di Riso Teloni stampato sulle fiancate.",
  "Pagamento anticipato: il posto è confermato solo a pagamento ricevuto.",
  `Consegna entro ${P.giorniConsegna} giorni dalla data del rilievo misure.`,
  `${P.postiTotali} posti in totale, assegnati in ordine di pagamento fino a esaurimento.`,
];

export default function PromoCampaniaPage() {
  return (
    <main>
      {/* hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06] bg-navy px-6 pb-16 pt-20 md:px-10 md:pb-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Breadcrumbs path={P.path} />
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-on-dark">
              <span className="relative flex h-2 w-2">
                {!esaurita && <span className="absolute inline-flex h-full w-full animate-ic-pulse rounded-full bg-primary" />}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              {esaurita ? "Promo esaurita" : `Promo Campania · solo ${P.postiTotali} posti`}
            </div>
            <h1 className="font-display text-[44px] font-bold uppercase leading-[0.95] text-avorio md:text-[64px]">
              Tetto + laterali
              <span className="block text-primary">a {prezzo} + IVA</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-avorio/80">
              Rifai il tuo bilico con telo tetto e coppia di laterali nuovi, con il logo Di Riso Teloni sulle fiancate.
              Rilievo misure gratuito e consegna entro {P.giorniConsegna} giorni dal rilievo.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {!esaurita && (
                <a
                  href="#prenota"
                  className="rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline hover:bg-primary-dark"
                >
                  Prenota il tuo posto
                </a>
              )}
              <a
                href={WA}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border-[1.5px] border-avorio/50 px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-avorio no-underline hover:border-avorio"
              >
                Scrivici su WhatsApp
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-primary/20 md:aspect-[4/3]">
              <Image
                src="/images/home/bilico-diriso-lato.jpg"
                alt="Bilico con teli laterali blu e logo Di Riso Teloni sulla fiancata"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 46vw"
                className="object-cover object-[65%_center]"
              />
            </div>
            {/* contatore posti */}
            <div className="absolute -bottom-6 left-4 rounded-lg border border-primary/30 bg-ink-soft/95 px-5 py-4 shadow-2xl backdrop-blur md:-left-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-avorio/60">Posti disponibili</div>
              <div className="mt-1 flex items-baseline gap-1 font-display font-bold">
                <span className="text-4xl text-primary">{Math.max(P.postiRimasti, 0)}</span>
                <span className="text-xl text-avorio/60">/ {P.postiTotali}</span>
              </div>
              <div className="mt-2 flex gap-1.5" aria-hidden>
                {Array.from({ length: P.postiTotali }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-6 rounded-full ${i < P.postiTotali - P.postiRimasti ? "bg-avorio/20" : "bg-primary"}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* cosa comprende */}
      <section className="bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionKicker label="Cosa comprende" />
          <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
            Tutto il bilico, un solo prezzo
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INCLUSO.map((x) => (
              <div key={x.t} className="rounded-lg border border-avorio/[0.12] bg-navy p-6">
                <div className="mb-4 h-0.5 w-8 bg-primary" />
                <h3 className="font-display text-xl font-semibold uppercase text-avorio">{x.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-avorio/70">{x.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-lg border border-primary/30 bg-navy p-8 md:flex-row md:items-center">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.2em] text-avorio/60">Prezzo promo</div>
              <div className="mt-1 font-display text-5xl font-bold text-avorio">
                {prezzo} <span className="text-2xl text-avorio/60">+ IVA</span>
              </div>
              <div className="mt-1 text-sm text-avorio/55">{prezzoIvato} IVA inclusa · pagamento anticipato</div>
            </div>
            {!esaurita && (
              <a
                href="#prenota"
                className="rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline hover:bg-primary-dark"
              >
                Blocca il tuo posto
              </a>
            )}
          </div>
        </div>
      </section>

      {/* come funziona */}
      <section className="bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionKicker label="Come funziona" />
          <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
            Dal rilievo al bilico rifatto in 4 passi
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {PASSI.map((p) => (
              <li key={p.n} className="border-t border-avorio/15 pt-5">
                <span className="font-display text-3xl font-bold text-primary">{p.n}</span>
                <h3 className="mt-2 font-display text-xl font-semibold uppercase text-avorio">{p.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-avorio/70">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* prenota + condizioni */}
      <section id="prenota" className="scroll-mt-24 bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_1.1fr]">
          <div>
            <SectionKicker label="Condizioni" />
            <h2 className="font-display text-3xl font-bold uppercase leading-tight text-avorio md:text-4xl">
              Chiaro fin da subito
            </h2>
            <ul className="mt-6 flex flex-col gap-3">
              {CONDIZIONI.map((c) => (
                <li key={c} className="flex gap-3 text-[16px] leading-relaxed text-avorio/80">
                  <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                  {c}
                </li>
              ))}
            </ul>
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-md border border-avorio/[0.12]">
              <Image
                src="/images/home/bilico-diriso-strada.jpg"
                alt="Bilico con laterali Di Riso Teloni in circolazione"
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <p className="mt-6 text-[15px] leading-relaxed text-avorio/65">
              Preferisci parlarne a voce? Scrivici o chiamaci al{" "}
              <a href={WA} target="_blank" rel="noopener noreferrer" className="text-primary-on-dark underline underline-offset-2">
                {WHATSAPP_DISPLAY}
              </a>
              . Per altri mezzi o altre regioni c&apos;è il{" "}
              <Link href="/configuratore" className="text-primary-on-dark underline underline-offset-2">
                configuratore
              </Link>
              .
            </p>
          </div>

          <div>
            {esaurita ? (
              <div className="rounded-xl border border-avorio/15 bg-navy p-8">
                <h3 className="font-display text-2xl font-bold uppercase text-avorio">Promo esaurita</h3>
                <p className="mt-3 text-avorio/75">
                  I {P.postiTotali} posti sono stati assegnati. Scrivici su WhatsApp per entrare in lista per la prossima
                  promo o chiedi un preventivo su misura.
                </p>
                <a
                  href={WA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-block rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
                >
                  Mettimi in lista
                </a>
              </div>
            ) : (
              <PromoForm />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
