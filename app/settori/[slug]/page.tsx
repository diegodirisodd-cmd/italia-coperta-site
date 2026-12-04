import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SectionKicker } from "@/components/SectionKicker";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { Faq } from "@/components/Faq";
import { SETTORI, getSettore } from "@/lib/settori";
import { serviceSchema, faqPageSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export function generateStaticParams() {
  return SETTORI.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const settore = getSettore(params.slug);
  if (!settore) return {};
  return pageMeta({
    title: settore.metaTitle,
    description: settore.metaDescription,
    path: `/settori/${settore.slug}`,
    image: {
      url: `/settori/${settore.slug}/opengraph-image`,
      alt: `${settore.cardTitle} — Di Riso Teloni`,
    },
  });
}

/** Link nei testi (HTML da lib/settori.ts): stesso stile dei link della guida. */
const prose =
  "[&_a]:text-primary-on-dark [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-avorio [&_strong]:font-semibold [&_strong]:text-avorio";

export default async function SettoreSlugPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const settore = getSettore(params.slug);
  if (!settore) notFound();
  const path = `/settori/${settore.slug}`;
  const correlati = SETTORI.filter((s) => s.slug !== settore.slug);

  return (
    <main>
      <JsonLd
        data={serviceSchema({
          name: settore.h1,
          serviceType: settore.serviceType,
          description: settore.metaDescription,
          path,
          image: settore.image,
        })}
      />
      {settore.faq && settore.faq.length > 0 && <JsonLd data={faqPageSchema(settore.faq)} />}

      {/* hero */}
      <section className="border-b border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs path={path} />
          <div className="grid items-center gap-12 md:grid-cols-[1.05fr_0.95fr]">
            <div>
              <SectionKicker label="Settore" />
              <h1 className="font-display text-4xl font-bold uppercase leading-[0.98] text-avorio md:text-5xl">
                {settore.h1}
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-avorio/80">{settore.tagline}</p>
            </div>
            {settore.image ? (
              <div>
                <div className="relative aspect-[16/11] overflow-hidden rounded-md border border-primary/20">
                  <Image
                    src={settore.image}
                    alt={settore.imageAlt ?? settore.h1}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 45vw"
                    className="object-cover"
                  />
                </div>
                {settore.images && settore.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {settore.images.map((img) => (
                      <div
                        key={img.src}
                        className="relative aspect-square overflow-hidden rounded-md border border-avorio/[0.14]"
                      >
                        <Image
                          src={img.src}
                          alt={img.alt}
                          fill
                          sizes="(max-width: 768px) 33vw, 15vw"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <PhotoPlaceholder caption={settore.photoCaption} aspect="16 / 11" />
            )}
          </div>
        </div>
      </section>

      {/* body + highlights */}
      <section className="bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.4fr_0.6fr]">
          <div className={`flex flex-col gap-5 ${prose}`}>
            {settore.body.map((paragraph, i) => (
              <p
                key={i}
                className="text-[17px] leading-[1.7] text-avorio/80"
                dangerouslySetInnerHTML={{ __html: paragraph }}
              />
            ))}
          </div>
          <aside className="h-fit rounded-lg border border-primary/25 bg-navy p-7">
            <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-on-dark">
              In sintesi
            </span>
            <ul className="flex flex-col gap-3.5">
              {settore.highlights.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-snug text-avorio/80">
                  <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* approfondimenti */}
      {settore.sections && settore.sections.length > 0 && (
        <section className="border-t border-white/[0.06] bg-ink-soft px-6 pb-20 md:px-10">
          <div className={`mx-auto flex max-w-3xl flex-col gap-14 pt-16 ${prose}`}>
            {settore.sections.map((sec) => (
              <div key={sec.h2}>
                <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
                  {sec.h2}
                </h2>
                {sec.paragraphs.map((p, i) => (
                  <p
                    key={i}
                    className="mt-5 text-[17px] leading-[1.7] text-avorio/80"
                    dangerouslySetInnerHTML={{ __html: p }}
                  />
                ))}
                {sec.list && (
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {sec.list.map((item) => (
                      <li key={item.t} className="rounded-lg border border-avorio/[0.14] bg-navy p-5">
                        <h3 className="font-display text-base font-semibold uppercase tracking-[0.02em] text-avorio">
                          {item.t}
                        </h3>
                        <p className="mt-2 text-[15px] leading-relaxed text-avorio/70">{item.d}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {settore.faq && settore.faq.length > 0 && (
        <section className="border-t border-white/[0.06] bg-navy px-6 py-20 md:px-10">
          <div className="mx-auto max-w-3xl">
            <SectionKicker label="Domande frequenti" />
            <h2 className="mb-8 font-display text-3xl font-bold uppercase leading-none text-avorio md:text-4xl">
              {settore.cardTitle}: le domande più comuni
            </h2>
            <Faq items={settore.faq} />
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-lg border border-primary/25 bg-navy-black px-8 py-10 md:flex-row md:items-center md:px-12">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Un preventivo su misura, senza impegno
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-avorio/75">
              Raccontaci cosa ti serve: ti prepariamo una proposta concreta con materiali, misure e tempi.
            </p>
          </div>
          <Link
            href={settore.cta.href}
            className="whitespace-nowrap rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
          >
            {settore.cta.label}
          </Link>
        </div>
      </section>

      {/* settori correlati */}
      <section className="border-t border-white/[0.06] bg-ink-soft px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio">Settori correlati</h2>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {correlati.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/settori/${s.slug}`}
                  className="group block h-full rounded-lg border border-avorio/[0.14] bg-navy p-5 no-underline transition-colors hover:border-primary/60"
                >
                  <span className="block font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">
                    {s.cardTitle}
                  </span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-avorio/65">{s.tagline}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/guida-teloni"
                className="group block h-full rounded-lg border border-avorio/[0.14] bg-navy p-5 no-underline transition-colors hover:border-primary/60"
              >
                <span className="block font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">
                  Guida ai teloni
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-avorio/65">
                  Tipi di teloni per camion, materiali e quando conviene riparare.
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
