/**
 * Fonte unica delle pagine del sito per la SEO.
 *
 * Da qui leggono: la sitemap (app/sitemap.xml/route.ts), le breadcrumb visibili
 * e il loro BreadcrumbList (components/seo/Breadcrumbs.tsx) e pageMeta()
 * (robots noindex). Una pagina nuova si aggiunge QUI, non in tre posti.
 *
 * `lastmod` è la data dell'ultima modifica REALE del contenuto della pagina
 * (non l'ora della build): va aggiornata a mano quando cambia il testo. Se la
 * sitemap dichiara sempre "oggi", Google smette di fidarsi del dato.
 */

import { SETTORI } from "@/lib/settori";
import { PAGINE_LOCALI } from "@/lib/seo/locali";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dirisoteloni1950.com";

export type ChangeFrequency = "weekly" | "monthly" | "yearly";

export type PageDef = {
  /** Percorso senza slash finale ("/" per la home). */
  path: string;
  /** Nome breve: voce della breadcrumb (visibile e JSON-LD). */
  name: string;
  /** Pagina genitore nella breadcrumb. Assente = figlia diretta della home. */
  parent?: string;
  /** Ultima modifica reale del contenuto, YYYY-MM-DD. */
  lastmod: string;
  changeFrequency: ChangeFrequency;
  /** 0–1, solo relativa tra le pagine del sito. */
  priority: number;
  /** false = noindex,follow e fuori dalla sitemap. */
  index: boolean;
};

/** Data di questa revisione SEO: le pagine toccate oggi la usano come lastmod. */
const SEO_2026_12 = "2026-12-04";

/** lastmod dei settori, per slug (stessa regola: data reale dell'ultima modifica). */
const SETTORI_LASTMOD: Record<string, string> = {
  "teloni-automezzi": SEO_2026_12,
  "tensostrutture-industriali": SEO_2026_12,
  "coperture-pvc": SEO_2026_12,
  "teloni-pubblicitari": SEO_2026_12,
  "gazebo-pergole": SEO_2026_12,
  "coperture-civili": SEO_2026_12,
};

const STATIC_PAGES: PageDef[] = [
  { path: "/", name: "Home", lastmod: SEO_2026_12, changeFrequency: "weekly", priority: 1, index: true },
  { path: "/settori", name: "Settori", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.8, index: true },
  { path: "/configuratore", name: "Configuratore", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.8, index: true },
  { path: "/riparazione-rapida", name: "Riparazione rapida", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.8, index: true },
  { path: "/preventivo", name: "Preventivo", lastmod: SEO_2026_12, changeFrequency: "yearly", priority: 0.7, index: true },
  { path: "/contatti", name: "Contatti", lastmod: SEO_2026_12, changeFrequency: "yearly", priority: 0.7, index: true },
  { path: "/lavori", name: "Lavori realizzati", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.7, index: true },
  { path: "/guida-teloni", name: "Guida ai teloni", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.7, index: true },
  { path: "/azienda", name: "Azienda", lastmod: SEO_2026_12, changeFrequency: "yearly", priority: 0.6, index: true },
  { path: "/centri", name: "Centri autorizzati", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.6, index: true },
  { path: "/diventa-centro", name: "Diventa centro", parent: "/centri", lastmod: SEO_2026_12, changeFrequency: "yearly", priority: 0.5, index: true },
  { path: "/negozio/tenditore-cricchetto", name: "Tenditore a cricchetto", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.6, index: true },
  { path: "/promo-campania", name: "Promo tetto + laterali Campania", lastmod: "2026-12-07", changeFrequency: "weekly", priority: 0.7, index: true },
  { path: "/recensioni", name: "Recensioni", lastmod: SEO_2026_12, changeFrequency: "monthly", priority: 0.5, index: true },
  // Pagine legali: noindex voluto (restano raggiungibili dal footer).
  { path: "/privacy", name: "Privacy Policy", lastmod: "2026-11-30", changeFrequency: "yearly", priority: 0.1, index: false },
  { path: "/cookie-policy", name: "Cookie Policy", lastmod: "2026-11-30", changeFrequency: "yearly", priority: 0.1, index: false },
  { path: "/condizioni", name: "Condizioni d'uso", lastmod: "2026-11-30", changeFrequency: "yearly", priority: 0.1, index: false },
  { path: "/preferenze-cookie", name: "Preferenze cookie", lastmod: "2026-11-30", changeFrequency: "yearly", priority: 0.1, index: false },
  // Pagina di conferma: noindex,nofollow già nella pagina, qui solo per esclusione.
  { path: "/configuratore/conferma", name: "Richiesta inviata", parent: "/configuratore", lastmod: "2026-11-30", changeFrequency: "yearly", priority: 0.1, index: false },
];

const SETTORE_PAGES: PageDef[] = SETTORI.map((s) => ({
  path: `/settori/${s.slug}`,
  name: s.cardTitle,
  parent: "/settori",
  lastmod: SETTORI_LASTMOD[s.slug] ?? SEO_2026_12,
  changeFrequency: "monthly",
  // teloni-automezzi è la pagina commerciale principale ("teloni per camion").
  priority: s.slug === "teloni-automezzi" ? 0.9 : 0.7,
  index: true,
}));

// Pagine locali: entrano (in sitemap, breadcrumb…) solo quando sono pubblicate.
const LOCALI_PAGES: PageDef[] = PAGINE_LOCALI.filter((p) => p.pubblicata).map((p) => ({
  path: `/${p.slug}`,
  name: p.regione,
  lastmod: p.lastmod,
  changeFrequency: "monthly",
  priority: 0.7,
  index: true,
}));

export const PAGES: PageDef[] = [...STATIC_PAGES, ...SETTORE_PAGES, ...LOCALI_PAGES];

export function getPage(path: string): PageDef | undefined {
  return PAGES.find((p) => p.path === path);
}

/** Pagine da mettere in sitemap: solo indicizzabili. */
export const INDEXABLE_PAGES = PAGES.filter((p) => p.index);

/** URL assoluta (la home senza slash finale, come il canonical). */
export function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

export type Crumb = { name: string; path: string };

/** Catena Home → … → pagina, ricavata dai `parent`. */
export function breadcrumbTrail(path: string): Crumb[] {
  const trail: Crumb[] = [];
  let cur = getPage(path);
  const seen = new Set<string>();
  while (cur && !seen.has(cur.path)) {
    seen.add(cur.path);
    trail.unshift({ name: cur.name, path: cur.path });
    cur = cur.parent ? getPage(cur.parent) : cur.path === "/" ? undefined : getPage("/");
  }
  return trail;
}
