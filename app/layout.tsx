import type { Metadata } from "next";
import { Oswald, Inter } from "next/font/google";
import "./globals.css";
import { OG_IMAGE } from "@/lib/seo/meta";
import { SITE_URL } from "@/lib/seo/pages";
import { siteGraph } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Spotlight } from "@/components/motion/Spotlight";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { CookieBanner } from "@/components/cookie/CookieBanner";
import { MobileContactBar } from "@/components/MobileContactBar";
import { Assistente } from "@/components/ai/Assistente";
import { assistenteAttivo } from "@/lib/ai/attivo";

// Font variabili: un solo file per famiglia copre tutti i pesi (400–700).
// Prima erano 8 file statici da precaricare (139 KB), ora 2 (circa 76 KB):
// meno richieste ad alta priorità all'apertura della pagina, stessa resa.
const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Di Riso Teloni — Teloni per camion e teli per bilico dal 1950",
    template: "%s | Di Riso Teloni",
  },
  description:
    "Teloni per camion e teli per bilico su misura dal 1950. Terza generazione, sede ad Angri (SA) e Area Nord – Lombardia. Preventivo gratuito su WhatsApp.",
  // Default per le pagine senza pageMeta() (es. 404). L'immagine arriva da
  // app/opengraph-image.tsx (usata anche come twitter:image).
  openGraph: { type: "website", locale: "it_IT", siteName: "Di Riso Teloni", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${oswald.variable} ${inter.variable}`}>
      <body className="font-body">
        {/* Organization/LocalBusiness + WebSite su ogni pagina, lato server. */}
        <JsonLd data={siteGraph()} />
        {/* Senza JavaScript le animazioni di entrata (Framer Motion) restano spostate
            di qualche pixel: qui le si rimette al loro posto. */}
        <noscript
          dangerouslySetInnerHTML={{
            __html: "<style>[data-reveal]{opacity:1!important;transform:none!important}</style>",
          }}
        />
        <MotionProvider>
          <Spotlight />
          <div className="w-full overflow-x-clip">
            <Header />
            {children}
            <Footer />
          </div>
          <MobileContactBar />
          {assistenteAttivo() && <Assistente />}
          <CookieBanner />
        </MotionProvider>
      </body>
    </html>
  );
}
