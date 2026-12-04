/* eslint-disable @next/next/no-img-element -- satori (next/og) richiede <img>, non next/image */
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * Immagine Open Graph 1200×630 con l'identità del sito: gradiente del brand
 * (#000 → #3533CD), logo ufficiale a 3 stelle, claim in Oswald e tricolore.
 * Con `photo` (settori) la foto occupa la metà destra.
 *
 * I file vengono letti dal disco in fase di build: le route OG sono statiche
 * (vedi `dynamic = "force-static"` nei file opengraph-image).
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";
export const OG_ALT = "Di Riso Teloni — Il telo che copre l'Italia. Teloni per camion dal 1950.";

// Percorsi limitati a cartelle precise (assets/og e public/images): con un
// path.join generico Turbopack includerebbe l'intero progetto nel server.
const ogFont = (name: string) => readFile(path.join(process.cwd(), "assets", "og", name));
const publicImage = (rel: string) => readFile(path.join(process.cwd(), "public", "images", rel));
const dataUri = async (buf: Promise<Buffer>, mime: string) => `data:${mime};base64,${(await buf).toString("base64")}`;

export async function renderOg({ kicker, title, photo }: { kicker?: string; title?: string; photo?: string }) {
  const [oswald, inter, logo, img] = await Promise.all([
    ogFont("Oswald-SemiBold.ttf"),
    ogFont("Inter-Medium.ttf"),
    dataUri(publicImage("logo-diriso-teloni.svg"), "image/svg+xml"),
    // `photo` è un percorso pubblico tipo "/images/settori/x.jpg".
    photo ? dataUri(publicImage(photo.replace(/^\/images\//, "")), "image/jpeg") : Promise.resolve(null),
  ]);

  const titleSize = title && title.length > 34 ? 58 : 68;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(90deg, #000000 0%, #3533CD 100%)",
          fontFamily: "Inter",
          color: "#ffffff",
          position: "relative",
        }}
      >
        {img && (
          <div style={{ position: "absolute", right: 0, top: 0, width: 560, height: 630, display: "flex" }}>
            <img src={img} alt="" width={560} height={630} style={{ objectFit: "cover", width: 560, height: 630 }} />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                background: "linear-gradient(90deg, rgba(8,8,40,1) 0%, rgba(8,8,40,0.35) 30%, rgba(8,8,40,0) 60%)",
              }}
            />
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 72px",
            width: img ? 700 : 1200,
            height: "100%",
          }}
        >
          <img src={logo} alt="" width={260} height={146} style={{ marginLeft: -18 }} />
          <div style={{ display: "flex", alignItems: "center", marginTop: 30 }}>
            <div style={{ width: 44, height: 3, background: "#E61C1C", marginRight: 16 }} />
            <div style={{ fontSize: 20, letterSpacing: 5, textTransform: "uppercase", color: "#F3E9CC" }}>
              {kicker ?? "Teloni per camion · dal 1950"}
            </div>
          </div>
          {/* Niente textTransform: satori misura il testo prima di metterlo in
              maiuscolo e non va a capo (il titolo sconfinava sulla foto).
              Le stringhe arrivano già in maiuscolo. */}
          {/* Con la foto la colonna è stretta: il claim va su due righe, come
              blocchi fratelli nella colonna padre. Niente Fragment: satori lo
              tratta come un flex in riga e rimetteva "l'Italia" sopra la foto. */}
          {img && !title && (
            <div style={{ display: "flex", width: 556, fontFamily: "Oswald", fontSize: 76, lineHeight: 1.02, marginTop: 18 }}>
              {"Il telo che copre".toUpperCase()}
            </div>
          )}
          {img && !title && (
            <div style={{ display: "flex", fontFamily: "Oswald", fontSize: 76, lineHeight: 1.02, color: "#FF5A5A" }}>
              {"l'Italia".toUpperCase()}
            </div>
          )}
          {!(img && !title) && (
            <div
              style={{
                fontFamily: "Oswald",
                fontSize: title ? titleSize : 84,
                lineHeight: 1.02,
                marginTop: 18,
                display: "flex",
                flexWrap: "wrap",
                width: img ? 556 : 1056,
              }}
            >
              {title ? title.toUpperCase() : null}
              {title ? null : <span style={{ marginRight: 22 }}>{"Il telo che copre".toUpperCase()}</span>}
              {title ? null : <span style={{ color: "#FF5A5A" }}>{"l'Italia".toUpperCase()}</span>}
            </div>
          )}
          <div style={{ marginTop: 26, fontSize: 24, color: "rgba(243,233,204,0.85)" }}>
            {img ? "dirisoteloni1950.com" : "dirisoteloni1950.com · WhatsApp +39 352 033 1778"}
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 1200, height: 10, display: "flex" }}>
          <div style={{ flex: 1, background: "#25904A" }} />
          <div style={{ flex: 1, background: "#FFFFFF" }} />
          <div style={{ flex: 1, background: "#D82427" }} />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Oswald", data: oswald, weight: 600, style: "normal" },
        { name: "Inter", data: inter, weight: 500, style: "normal" },
      ],
    },
  );
}
