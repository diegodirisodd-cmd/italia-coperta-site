import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { getPaginaLocale } from "@/lib/seo/locali";
import { PaginaLocaleView } from "@/components/seo/PaginaLocaleView";

// Pagina locale NON pubblicata: vedi lib/seo/locali.ts (TODO DIEGO).
const SLUG = "teloni-camion-lombardia";

export function generateMetadata(): Metadata {
  const p = getPaginaLocale(SLUG);
  if (!p || !p.pubblicata) return {};
  return pageMeta({ title: p.metaTitle, description: p.metaDescription, path: `/${SLUG}` });
}

export default function Page() {
  return <PaginaLocaleView slug={SLUG} />;
}
