import { INDEXABLE_PAGES, SITE_URL, absoluteUrl } from "@/lib/seo/pages";
import { SETTORI } from "@/lib/settori";
import { LAVORI } from "@/lib/lavori";
import { PRODOTTO_TENDITORE } from "@/lib/shop";

/**
 * Sitemap XML scritta a mano (route handler) invece di app/sitemap.ts: in
 * Next 14.2 MetadataRoute.Sitemap non supporta le estensioni immagini e video,
 * che servono a far scoprire a Google le foto dei lavori/settori e i video.
 *
 * Le URL vengono SOLO da lib/seo/pages.ts (pagine `index: true`), con il loro
 * lastmod reale. Generata in build (statica).
 */
export const dynamic = "force-static";

type Img = { loc: string; title?: string };
type Video = {
  thumbnail: string;
  title: string;
  description: string;
  content: string;
  duration: number;
  publication: string;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const abs = (src: string) => `${SITE_URL}${src}`;

function imagesFor(path: string): Img[] {
  if (path === "/") {
    return [
      { loc: abs("/videos/bilico-strada-poster.webp"), title: "Bilico Di Riso Teloni con telo laterale blu in autostrada" },
      { loc: abs("/images/home/bilico-diriso-lato.jpg"), title: "Semirimorchio con telo laterale blu Di Riso Teloni" },
    ];
  }
  if (path === "/lavori") {
    return LAVORI.map((l) => ({ loc: abs(l.image), title: l.alt }));
  }
  if (path === PRODOTTO_TENDITORE.path) {
    return PRODOTTO_TENDITORE.images.map((i) => ({ loc: abs(i.src), title: i.alt }));
  }
  if (path === "/azienda") {
    return [
      { loc: abs("/images/fondatore-storica.jpg"), title: "Foto storica del fondatore di Di Riso Teloni, anni '50" },
      { loc: abs("/images/storia/diego-domenico-oggi.jpg"), title: "Domenico e Diego Di Riso, terza generazione" },
    ];
  }
  const settore = SETTORI.find((s) => `/settori/${s.slug}` === path);
  if (settore?.image) {
    return [
      { loc: abs(settore.image), title: settore.imageAlt },
      ...(settore.images ?? []).map((i) => ({ loc: abs(i.src), title: i.alt })),
    ];
  }
  return [];
}

function videosFor(path: string): Video[] {
  if (path !== "/lavori") return [];
  return LAVORI.filter((l) => l.video && l.videoMeta).map((l) => ({
    thumbnail: abs(l.image),
    title: l.cliente ? `${l.titolo} — ${l.cliente}` : l.titolo,
    description: l.descrizione,
    content: abs(l.video!),
    duration: Math.round(l.videoMeta!.durationSeconds),
    publication: l.videoMeta!.uploadDate,
  }));
}

export function GET() {
  const urls = INDEXABLE_PAGES.map((p) => {
    const imgs = imagesFor(p.path)
      .map(
        (i) =>
          `<image:image><image:loc>${esc(i.loc)}</image:loc>${i.title ? `<image:title>${esc(i.title)}</image:title>` : ""}</image:image>`,
      )
      .join("");
    const vids = videosFor(p.path)
      .map(
        (v) =>
          `<video:video><video:thumbnail_loc>${esc(v.thumbnail)}</video:thumbnail_loc><video:title>${esc(v.title)}</video:title><video:description>${esc(v.description)}</video:description><video:content_loc>${esc(v.content)}</video:content_loc><video:duration>${v.duration}</video:duration><video:publication_date>${esc(v.publication)}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>`,
      )
      .join("");
    return `<url><loc>${esc(absoluteUrl(p.path))}</loc><lastmod>${p.lastmod}</lastmod><changefreq>${p.changeFrequency}</changefreq><priority>${p.priority.toFixed(1)}</priority>${imgs}${vids}</url>`;
  });

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n` +
    urls.join("\n") +
    `\n</urlset>\n`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
