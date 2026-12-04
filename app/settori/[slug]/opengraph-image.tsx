import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";
import { SETTORI, getSettore } from "@/lib/settori";

// Immagine social del settore: identità del sito + foto reale del settore.
export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Di Riso Teloni — settore di lavorazione";

export function generateStaticParams() {
  return SETTORI.map((s) => ({ slug: s.slug }));
}

// Next 15+: params è una Promise anche per le immagini OG.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getSettore(slug);
  return renderOg({ kicker: "Settori · Di Riso Teloni", title: s?.cardTitle ?? "Teloni su misura", photo: s?.image });
}
