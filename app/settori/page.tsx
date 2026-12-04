import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import Link from "next/link";
import Image from "next/image";
import { SectionKicker } from "@/components/SectionKicker";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Tilt } from "@/components/motion/Tilt";
import { SETTORI } from "@/lib/settori";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = pageMeta({
  title: "Settori: teloni e coperture in PVC su misura",
  description:
    "Teloni per camion, tensostrutture, teli in PVC, teloni pubblicitari, gazebo e coperture per piscine: tutto su misura dal 1950. Scegli il tuo settore.",
  path: "/settori",
});

export default function SettoriPage() {
  return (
    <main className="bg-ink-soft px-6 py-24 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <Breadcrumbs path="/settori" />
          <SectionKicker label="Settori di applicazione" />
          <h1 className="font-display text-4xl font-bold uppercase leading-none text-avorio md:text-5xl">
            Un telo su misura per ogni settore
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-avorio/80">
            Dal telone da camion alla copertura industriale, dalla pubblicità sui mezzi al gazebo di casa: dal
            1950 lavoriamo il PVC su misura per chi ha bisogno di coprire, proteggere e durare.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-avorio/70">
            Il cuore del nostro lavoro sono i{" "}
            <Link href="/settori/teloni-automezzi" className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
              teloni per camion su misura
            </Link>
            : teli laterali per bilico, centinati, motrici e rimorchi, con rilievo misure e montaggio in tutta Italia. Con
            lo stesso PVC e la stessa cura realizziamo coperture industriali, teli tecnici, pubblicità su strada e
            coperture per esterni e spazi privati. Ogni telo viene prodotto nella nostra sede di Angri (SA).
          </p>
        </div>

        <Stagger className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SETTORI.map((settore, i) => (
            <StaggerItem key={settore.slug} className="h-full">
              <Link
                href={`/settori/${settore.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-avorio/[0.14] bg-navy no-underline transition-colors hover:border-primary/60"
              >
                {settore.image ? (
                  <Tilt className="relative aspect-[16/10] overflow-hidden border-b border-white/[0.06]">
                    <Image
                      src={settore.image}
                      alt={settore.imageAlt ?? settore.cardTitle}
                      fill
                      priority={i === 0}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </Tilt>
                ) : (
                  <PhotoPlaceholder caption={settore.photoCaption} aspect="16 / 10" className="rounded-none border-0 border-b border-dashed" />
                )}
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-display text-xl font-semibold uppercase tracking-[0.02em] text-avorio">
                    {settore.cardTitle}
                  </h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-avorio/65">{settore.tagline}</p>
                  <span className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary-on-dark">
                    Scopri di più →
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </main>
  );
}
