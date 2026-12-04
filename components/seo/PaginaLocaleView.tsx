import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionKicker } from "@/components/SectionKicker";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { getPaginaLocale } from "@/lib/seo/locali";

/** Vista condivisa delle pagine locali (vedi lib/seo/locali.ts). 404 finché non è pubblicata. */
export function PaginaLocaleView({ slug }: { slug: string }) {
  const p = getPaginaLocale(slug);
  if (!p || !p.pubblicata) notFound();
  return (
    <main>
      <section className="border-b border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs path={`/${p.slug}`} />
          <SectionKicker label={p.regione} />
          <h1 className="font-display text-4xl font-bold uppercase leading-[0.98] text-avorio md:text-5xl">{p.h1}</h1>
          {p.intro.map((t) => (
            <p key={t} className="mt-5 text-lg leading-relaxed text-avorio/80">
              {t}
            </p>
          ))}
        </div>
      </section>
      {p.zoneServite.length > 0 && (
        <section className="bg-ink-soft px-6 py-16 md:px-10">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-2xl font-bold uppercase text-avorio">Zone servite</h2>
            <p className="mt-4 text-[17px] leading-[1.7] text-avorio/80">{p.zoneServite.join(", ")}.</p>
          </div>
        </section>
      )}
      <section className="bg-navy px-6 py-16 md:px-10">
        <div className="mx-auto flex max-w-3xl flex-wrap gap-3">
          <Link
            href="/configuratore"
            className="rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
          >
            Configura il tuo telone
          </Link>
          <Link
            href="/settori/teloni-automezzi"
            className="rounded-full border-[1.5px] border-avorio/50 px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-avorio no-underline"
          >
            Teloni per camion su misura
          </Link>
        </div>
      </section>
    </main>
  );
}
