import Link from "next/link";
import { breadcrumbTrail } from "@/lib/seo/pages";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

/**
 * Breadcrumb visibile + BreadcrumbList JSON-LD dalla stessa catena
 * (lib/seo/pages.ts), così i due non possono divergere.
 */
export function Breadcrumbs({ path, className = "" }: { path: string; className?: string }) {
  const trail = breadcrumbTrail(path);
  if (trail.length < 2) return null;
  return (
    <>
      <JsonLd data={breadcrumbSchema(trail)} />
      <nav aria-label="Breadcrumb" className={`mb-6 ${className}`}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-semibold uppercase tracking-[0.14em]">
          {trail.map((c, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={c.path} className="flex items-center gap-x-2">
                {last ? (
                  <span aria-current="page" className="text-avorio/60">
                    {c.name}
                  </span>
                ) : (
                  <>
                    <Link href={c.path} className="text-primary-on-dark no-underline hover:text-avorio hover:underline">
                      {c.name}
                    </Link>
                    <span aria-hidden className="text-avorio/35">
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
