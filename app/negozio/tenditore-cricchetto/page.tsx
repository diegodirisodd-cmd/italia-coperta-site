import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import Link from "next/link";
import Image from "next/image";
import { SectionKicker } from "@/components/SectionKicker";
import { productSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { PRODOTTO_TENDITORE as P, euro } from "@/lib/shop";

const price = euro(P.prezzo);
const shippingCost = euro(P.spedizione);
const totalPrice = euro(P.prezzo + P.spedizione);

const [heroImage, ...galleryImages] = P.images;

const SCHEDA_TECNICA = [
  { label: "Larghezza cinghia", value: "50 mm" },
  { label: "Lunghezza totale", value: "9,00 m" },
  { label: "Cinghia lunga (che avvolge il carico)", value: "8,60 m" },
  { label: "Cinghia corta (fissa al cricchetto)", value: "0,40 m" },
  { label: "Colore", value: P.colore },
  { label: "Materiale", value: P.materiale },
  { label: "Marchio", value: "LoadLok" },
];

export const metadata: Metadata = pageMeta({
  title: "Tenditore a cricchetto 9 m per camion",
  description:
    "Tenditore a cricchetto LoadLok 9 m: cricchetto in acciaio inox, cinghia in poliestere da 50 mm, gancio zincato. 13 € + 5 € di spedizione: acquista online.",
  path: P.path,
  image: { url: heroImage.src, alt: heroImage.alt, width: 1600, height: 1200 },
});

export default function TenditoreCricchettoPage() {
  return (
    <main>
      <JsonLd
        data={productSchema({
          name: `${P.nome} ${P.brand} 9 m`,
          description:
            "Tenditore a cricchetto per il fissaggio del carico: cricchetto in acciaio inox, cinghia in poliestere da 50 mm, lunghezza totale 9 m (cinghia lunga 8,60 m, cinghia corta 0,40 m), gancio aperto zincato.",
          path: P.path,
          images: P.images.map((i) => i.src),
          brand: P.brand,
          material: P.materiale,
          color: P.colore,
          price: P.prezzo,
          shippingCost: P.spedizione,
        })}
      />

      {/* hero */}
      <section className="border-b border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs path={P.path} />
          <div className="grid items-start gap-12 md:grid-cols-[0.95fr_1.05fr]">
            <div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-primary/20">
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 grid grid-cols-4 gap-3">
                {galleryImages.map((img) => (
                  <div
                    key={img.src}
                    className="relative aspect-square overflow-hidden rounded-md border border-avorio/[0.14]"
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 768px) 25vw, 12vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <SectionKicker label="Accessori per il carico" />
              <h1 className="font-display text-4xl font-bold uppercase leading-[0.98] text-avorio md:text-5xl">
                Tenditore a cricchetto standard
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-avorio/80">
                Cricchetto in acciaio inox, cinghia in poliestere, gancio aperto zincato. Robusto e
                affidabile per il fissaggio del carico.
              </p>

              <div className="mt-7 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-2xl font-bold text-primary">{price}</span>
                <span className="text-sm text-avorio/60">+ {shippingCost} di spedizione</span>
              </div>
              <p className="mt-1 text-xs text-avorio/55">
                Totale al checkout: {totalPrice} · quantità regolabile su Stripe.
              </p>

              <a
                href={P.stripePaymentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-block rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
              >
                Acquista ora
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* scheda tecnica + acquisto */}
      <section className="bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
          <div>
            <SectionKicker label="Scheda tecnica" />
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Misure e materiali
            </h2>
            <div className="mt-6 overflow-hidden rounded-lg border border-avorio/[0.14]">
              {SCHEDA_TECNICA.map((row, i) => (
                <div
                  key={row.label}
                  className={`flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 ${
                    i % 2 === 0 ? "bg-navy" : "bg-white/[0.03]"
                  }`}
                >
                  <span className="text-[13px] uppercase tracking-[0.06em] text-avorio/55">{row.label}</span>
                  <span className="text-[15px] font-semibold text-avorio">{row.value}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-avorio/60">
              Le misure sono quelle riportate sull&apos;etichetta del prodotto: TL (lunghezza totale) 9,00 m, LGL
              (cinghia lunga) 8,60 m, LGF (cinghia corta) 0,40 m.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            <div>
              <SectionKicker label="Come si acquista" />
              <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
                Pagamento, spedizione e reso
              </h2>
              <div className="mt-5 flex flex-col gap-4 text-[16px] leading-[1.7] text-avorio/80">
                <p>
                  Il pagamento avviene su Stripe con il pulsante &laquo;Acquista ora&raquo;: scegli la quantità
                  direttamente al checkout. Il prezzo è di {price} a pezzo, a cui si aggiungono {shippingCost} di
                  spedizione. Di Riso Teloni non riceve né conserva i dati della tua carta.
                </p>
                <p>
                  Gli ordini vengono spediti dopo la conferma del pagamento. Se acquisti come consumatore hai 14
                  giorni dal ricevimento per il diritto di recesso; tutti i dettagli su reso, rimborso e garanzia
                  legale sono nelle{" "}
                  <Link href="/condizioni" className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
                    condizioni di vendita
                  </Link>
                  .
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-primary/25 bg-navy p-6">
              <h2 className="font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">
                Ti serve il telone completo?
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-avorio/70">
                Cricchetti, cinghie e tenditori inox si possono richiedere anche come extra del telone su misura. Scopri
                i{" "}
                <Link
                  href="/settori/teloni-automezzi"
                  className="text-primary-on-dark underline underline-offset-2 hover:text-avorio"
                >
                  teloni per camion su misura
                </Link>{" "}
                o parti dal{" "}
                <Link href="/configuratore" className="text-primary-on-dark underline underline-offset-2 hover:text-avorio">
                  configuratore
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
