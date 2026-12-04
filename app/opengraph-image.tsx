import { OG_ALT, OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

// Immagine social di default per tutte le pagine (i settori hanno la propria):
// foto reale del bilico con il telo Di Riso Teloni + logo ufficiale.
export const dynamic = "force-static";
export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ photo: "/images/home/bilico-diriso-lato-og.jpg" });
}
