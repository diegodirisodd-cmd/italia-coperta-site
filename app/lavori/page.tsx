import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import Link from "next/link";
import { SectionKicker } from "@/components/SectionKicker";
import { LAVORI } from "@/lib/lavori";
import { LavoroMedia } from "@/components/LavoroMedia";
import { videoObjectSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { waLink } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Lavori realizzati: teloni per semirimorchi",
  description:
    "Foto e video reali dei nostri teloni per camion: teli laterali con logo, teli tetto, finiture lucide e montaggio sul mezzo. Chiedi il preventivo per il tuo.",
  path: "/lavori",
});

export default function LavoriPage() {
  return (
    <main>
      {LAVORI.filter((l) => l.video && l.videoMeta).map((l) => (
        <JsonLd
          key={l.slug}
          data={videoObjectSchema({
            name: l.cliente ? `${l.titolo} — ${l.cliente}` : l.titolo,
            description: l.descrizione,
            thumbnail: l.image,
            contentUrl: l.video!,
            uploadDate: l.videoMeta!.uploadDate,
            durationSeconds: l.videoMeta!.durationSeconds,
            width: l.width,
            height: l.height,
          })}
        />
      ))}

      <section className="bg-ink px-6 pb-12 pt-20 md:px-10 md:pt-24">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs path="/lavori" />
          <SectionKicker label="Lavori realizzati" />
          <h1 className="max-w-3xl font-display text-4xl font-bold uppercase leading-[0.98] text-avorio md:text-6xl">
            I nostri teloni per camion, su strada
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-avorio/80">
            Foto reali dei lavori fatti per i nostri clienti: sostituzione dei teli, teli laterali con la grafica dell&apos;azienda, finiture
            lucide, montaggio direttamente sul mezzo.
          </p>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-avorio/70">
            Sono tutti semirimorchi: teli laterali e teli tetto in PVC prodotti su misura nella nostra sede di Angri (SA)
            e montati sul mezzo. Per alcune aziende di trasporto e logistica — Servizi e Logistica Panormus, ECA International Transport,
            Ragone Logistics Group — abbiamo stampato sul telo logo, ragione sociale e contatti, trasformando la fiancata in
            un&apos;insegna che viaggia.
          </p>
        </div>
      </section>

      <section className="bg-ink px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-6xl columns-1 gap-5 sm:columns-2 lg:columns-3">
          {LAVORI.map((l, i) => (
            <figure
              key={l.slug}
              className="group mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
            >
              <div className="relative overflow-hidden">
                <LavoroMedia
                  lavoro={l}
                  priority={i < 2}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                {l.video && (
                  <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
                    Video
                  </span>
                )}
              </div>
              <figcaption className="p-5">
                {l.cliente && (
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-avorio/60">
                    {l.cliente}
                  </span>
                )}
                <span className="mt-1.5 block font-display text-lg font-semibold uppercase tracking-[0.02em] text-white">
                  {l.titolo}
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-avorio/70">{l.descrizione}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-white md:text-3xl">
              Cosa c&apos;è dietro ogni lavoro
            </h2>
            <div className="mt-5 flex flex-col gap-4 text-[16px] leading-[1.7] text-avorio/80">
              <p>
                Ogni telo nasce dal rilievo delle misure sul mezzo, che facciamo gratuitamente dove si trova il camion, in tutta Italia.
                Il telo viene poi tagliato, saldato e cucito su misura ad Angri, con il colore, la finitura (lucida od opaca) e gli
                accessori scelti: cinghie, cricchetti, occhielli, fasce rifrangenti.
              </p>
              <p>
                Il montaggio lo facciamo sul posto o in sede, e su richiesta smontiamo e smaltiamo il vecchio telo — come nella
                sostituzione dei teli laterali che vedi qui sopra, con i vecchi teli rossi appena tolti a terra.
              </p>
            </div>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-white md:text-3xl">Potrebbe interessarti</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {[
                { href: "/settori/teloni-automezzi", t: "Teloni per camion su misura", d: "Bilici, motrici, rimorchi e centinati." },
                { href: "/settori/teloni-pubblicitari", t: "Teloni pubblicitari per camion", d: "Logo e grafica stampati sul PVC." },
                { href: "/riparazione-rapida", t: "Riparazione teloni", d: "Strappi, occhielli e teli tetto, su prenotazione." },
              ].map((c) => (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    className="block rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 no-underline transition-colors hover:border-primary/60"
                  >
                    <span className="block font-display text-lg font-semibold uppercase tracking-[0.02em] text-white">{c.t}</span>
                    <span className="mt-1 block text-sm text-avorio/70">{c.d}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-14 flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-gradient-to-r from-navy-deep via-[#14135f] to-ink px-8 py-10 md:flex-row md:items-center md:px-12">
          <div>
            <h2 className="font-display text-3xl font-bold uppercase leading-none text-white md:text-4xl">
              Il prossimo è il tuo mezzo?
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75">
              Teli su misura con la grafica della tua azienda. Rilievo misure e montaggio in tutta Italia.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/configuratore"
              className="rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline transition-colors hover:bg-primary-dark"
            >
              Configura il tuo telone
            </Link>
            <a
              href={waLink("Ciao Di Riso Teloni, ho visto i vostri lavori e vorrei un preventivo.")}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border-[1.5px] border-white/40 px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
