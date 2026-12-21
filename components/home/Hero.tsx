import Link from "next/link";
import { MapPin } from "lucide-react";
import { getImageProps } from "next/image";
import { MagneticCTA } from "@/components/motion/MagneticCTA";
import { HeroVideo } from "@/components/home/HeroVideo";

/**
 * Hero statico a una schermata (sostituisce la vecchia sequenza 3D a scorrimento,
 * tolta a dicembre 2026 perché appesantiva il sito). Nessun JavaScript proprio:
 * solo la foto, i testi e — nel periodo natalizio — neve e lucine in CSS puro.
 */

const ctaPrimary =
  "rounded-full border-2 border-transparent bg-primary px-6 py-3 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline shadow-[0_8px_28px_rgba(0,0,0,0.45)] md:px-7 md:py-4";
const ctaSecondary =
  "rounded-full border-[1.5px] border-white/60 bg-white/[0.06] px-6 py-3 backdrop-blur-sm font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline [text-shadow:0_1px_6px_rgba(0,0,0,0.7)] md:px-7 md:py-4";

const textShadowSoft = "0 2px 10px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.7)";

type Foto = { desktop: string; mobile: string; dw: number; dh: number; mw: number; mh: number; alt: string };

const FOTO_NORMALE: Foto = {
  desktop: "/images/hero-telone-rosso.jpg",
  mobile: "/images/hero-telone-rosso-mobile.jpg",
  dw: 1916,
  dh: 821,
  mw: 1080,
  mh: 1440,
  alt: "Telone rosso Di Riso Teloni con adesivo del marchio, fascia rifrangente e tenditori a cricchetto",
};

// Per ora la foto natalizia è la stessa foto vera del telone rosso: il clima di Natale lo danno
// neve e lucine. Quando arriva la versione natalizia della foto basta cambiare questi percorsi.
const FOTO_NATALE: Foto = { ...FOTO_NORMALE };

function picture(f: Foto) {
  const { props: d } = getImageProps({ src: f.desktop, alt: f.alt, width: f.dw, height: f.dh, priority: true, sizes: "100vw" });
  const { props: m } = getImageProps({ src: f.mobile, alt: f.alt, width: f.mw, height: f.mh, priority: true, sizes: "100vw" });
  return { d, m };
}

const LUCI = ["#E31919", "#F6C453", "#25904A", "#FFFFFF", "#F6C453"];

export function Hero({ natale }: { natale: boolean }) {
  const foto = natale ? FOTO_NATALE : FOTO_NORMALE;
  const { d, m } = picture(foto);

  return (
    <section
      id="top"
      aria-label="Di Riso Teloni — teloni per camion e teli per bilico dal 1950"
      className="relative flex min-h-[560px] flex-col justify-center overflow-hidden bg-black md:min-h-[min(88vh,820px)]"
    >
      <div className="absolute inset-0 overflow-hidden">
        <picture>
          <source media="(min-width: 768px)" srcSet={d.srcSet} sizes="100vw" />
          <img {...m} alt={foto.alt} className="absolute inset-0 h-full w-full object-cover object-center saturate-[1.2] contrast-[1.05]" />
        </picture>
      </div>

      {/* velatura uniforme: la foto resta leggibile, i testi bianchi staccano */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: natale
            ? "linear-gradient(to bottom, rgba(6,10,30,0.62) 0%, rgba(6,10,30,0.30) 35%, rgba(6,10,30,0.34) 65%, rgba(6,10,30,0.6) 100%)"
            : "linear-gradient(to bottom, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.22) 32%, rgba(0,0,0,0.28) 68%, rgba(0,0,0,0.48) 100%)",
        }}
      />

      {natale && (
        <>
          {/* lucine in alto, sotto l'header */}
          <div aria-hidden className="natale-luci pointer-events-none absolute inset-x-0 top-0 z-[4] flex justify-between px-3 md:px-8">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className={`natale-luce ${i >= 14 ? "hidden md:block" : ""}`}
                style={{ ["--c" as string]: LUCI[i % LUCI.length], animationDelay: `${(i % 5) * 0.4}s` }}
              />
            ))}
          </div>
          {/* neve: due strati di fiocchi, solo CSS, ferma con "riduci movimento" */}
          <div aria-hidden className="natale-neve pointer-events-none absolute inset-0 z-[5]">
            <div className="natale-neve-strato natale-neve-a" />
            <div className="natale-neve-strato natale-neve-b" />
          </div>
        </>
      )}

      {/* fondo che sfuma nella pagina */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 md:h-56"
        style={{ background: "linear-gradient(to bottom, rgba(11,13,24,0) 0%, #0B0D18 100%)" }}
      />

      <div className="relative z-[6] mx-auto w-full max-w-6xl px-6 pb-24 pt-14 md:flex md:items-center md:justify-between md:gap-10 md:px-10 md:pb-32 md:pt-16">
        <div className="relative flex max-w-[600px] flex-col">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-6 -inset-y-8 -z-10 blur-2xl md:hidden"
            style={{
              background:
                "radial-gradient(ellipse 85% 90% at 32% 42%, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0.15) 82%, rgba(0,0,0,0) 100%)",
            }}
          />
          <div className="mb-3 flex items-center gap-3 md:mb-5">
            <span className="h-0.5 w-8 bg-primary" />
            <span className="text-xs font-semibold uppercase tracking-[0.28em] text-white" style={{ textShadow: textShadowSoft }}>
              {natale ? "Buone Feste · dal 1950" : "Teloni per camion · dal 1950"}
            </span>
          </div>
          <h1
            className="font-display text-4xl font-bold uppercase leading-[0.95] text-white md:text-6xl lg:text-[64px]"
            style={{ textShadow: textShadowSoft }}
          >
            Teloni per camion e teli per bilico —&nbsp;dal&nbsp;1950
          </h1>
          <p className="mt-4 font-display text-2xl font-semibold uppercase tracking-[0.02em] text-white" style={{ textShadow: textShadowSoft }}>
            Italia Coperta
          </p>
          <p className="mt-3 hidden max-w-[520px] text-lg leading-relaxed text-white/85 md:block" style={{ textShadow: textShadowSoft }}>
            {natale
              ? "La famiglia Di Riso vi augura buone feste. Teloni su misura per bilici, motrici e rimorchi, cuciti a mano dalla terza generazione."
              : "Il telo che copre l'Italia — e ti copre in tutta Italia. Teloni su misura per bilici, motrici e rimorchi, cuciti a mano dalla terza generazione della famiglia Di Riso."}
          </p>
          <div className="mt-6 md:mt-8">
            <div className="flex flex-wrap gap-2 md:gap-3.5">
              <MagneticCTA href="/preventivo" className={ctaPrimary}>Richiedi preventivo</MagneticCTA>
              <Link href="/configuratore" className={ctaSecondary}>Configura il tuo telone</Link>
            </div>
            <p className="mt-3 inline-flex w-fit items-center gap-2.5 rounded-full border border-white/20 bg-black/35 px-4 py-2 text-[13.5px] font-medium leading-snug text-white backdrop-blur-md md:text-sm">
              <MapPin size={16} className="flex-none text-primary-light" aria-hidden />
              <span>
                <strong className="font-semibold">Veniamo noi da te, in tutta Italia:</strong> rilievo misure e montaggio sul tuo mezzo.
              </span>
            </p>
          </div>
        </div>
        <HeroVideo />
      </div>
    </section>
  );
}
