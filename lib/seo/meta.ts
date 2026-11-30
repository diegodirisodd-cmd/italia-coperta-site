import type { Metadata } from "next";

export const SITE_NAME = "Di Riso Teloni";

/** Immagine generata da app/opengraph-image.tsx. Va indicata esplicitamente:
 *  un `openGraph` di pagina sostituisce quello ereditato e l'immagine della
 *  root si perderebbe. Con `images` in config Next ignora anche gli
 *  opengraph-image del segmento: i settori passano la loro con `image`. */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Di Riso Teloni — Il telo che copre l'Italia. Teloni per camion dal 1950.",
};

/**
 * Metadata di pagina con Open Graph e Twitter Card coerenti.
 *
 * In Next un `openGraph` definito nella pagina sostituisce per intero quello
 * del layout, quindi qui si ripetono siteName/locale/type e l'immagine.
 */
export function pageMeta({
  title,
  description,
  path,
  absoluteTitle = false,
  noindex = false,
  image,
}: {
  title: string;
  description: string;
  path: string;
  /** true = title usato così com'è, senza il suffisso " · Di Riso Teloni". */
  absoluteTitle?: boolean;
  noindex?: boolean;
  /** Percorso di un'immagine OG diversa da quella di default (es. il settore). */
  image?: { url: string; alt: string };
}): Metadata {
  const img = image ? { ...OG_IMAGE, ...image } : OG_IMAGE;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "it_IT",
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      images: [img],
    },
    twitter: { card: "summary_large_image", title, description, images: [img.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
