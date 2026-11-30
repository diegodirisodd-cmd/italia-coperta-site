import type { Metadata } from "next";
import { Oswald, Inter } from "next/font/google";
import "./globals.css";
import { OG_IMAGE } from "@/lib/seo/meta";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Spotlight } from "@/components/motion/Spotlight";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { CookieBanner } from "@/components/cookie/CookieBanner";
import { MobileContactBar } from "@/components/MobileContactBar";
import { RevealController } from "@/components/motion/RevealController";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dirisoteloni1950.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Di Riso Teloni — Teli per bilico e teloni per camion dal 1950",
    template: "%s · Di Riso Teloni",
  },
  description:
    "Teli per bilico, teloni per camion e tensostrutture su misura dal 1950. Terza generazione, sede ad Angri (SA) e Area Nord – Lombardia.",
  // Default per le pagine senza pageMeta() (es. 404). L'immagine arriva da
  // app/opengraph-image.tsx (usata anche come twitter:image).
  openGraph: { type: "website", locale: "it_IT", siteName: "Di Riso Teloni", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${oswald.variable} ${inter.variable}`}>
      <body className="font-body">
        <MotionProvider>
          <Spotlight />
          <div className="w-full overflow-x-clip">
            <Header />
            {children}
            <Footer />
          </div>
          <MobileContactBar />
          <CookieBanner />
          <RevealController />
        </MotionProvider>
      </body>
    </html>
  );
}
