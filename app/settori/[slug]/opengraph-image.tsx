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

export default function Image({ params }: { params: { slug: string } }) {
  const s = getSettore(params.slug);
  return renderOg({ kicker: "Settori · Di Riso Teloni", title: s?.cardTitle ?? "Teloni su misura", photo: s?.image });
}
