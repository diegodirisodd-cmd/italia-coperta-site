/**
 * Dal messaggio del browser al messaggio per il modello.
 *
 * Tutto ciò che arriva dal client è inaffidabile. Qui si ricostruisce la
 * conversazione da zero tenendo solo: testo (con un tetto) e foto incorporate
 * JPEG/PNG/WebP. Ruoli diversi da user/assistant, URL esterne (SSRF), risultati
 * di strumenti e qualunque altra parte vengono scartati: gli esiti degli
 * strumenti li produce solo il server.
 */
import type { ModelMessage } from "ai";

export const MAX_MESSAGGI = 24;
export const MAX_TESTO = 2000;
export const MAX_FOTO = 3;
/** Vercel rifiuta corpi oltre 4,5 MB: le foto vengono rimpicciolite dal client. */
export const MAX_CORPO = 4_200_000;

const FOTO_RE = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

/** I primi byte devono corrispondere al formato dichiarato. */
function firmaValida(mime: string, base64: string): boolean {
  if (mime === "image/jpeg") return base64.startsWith("/9j/");
  if (mime === "image/png") return base64.startsWith("iVBORw0KGgo");
  return base64.startsWith("UklGR"); // RIFF (webp)
}

type Foto = { mediaType: string; data: string };
type Letto = { role: "user" | "assistant"; testo: string; foto: Foto[] };

const oggetto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function leggi(m: unknown): Letto | null {
  if (!oggetto(m) || (m.role !== "user" && m.role !== "assistant") || !Array.isArray(m.parts)) return null;
  const testi: string[] = [];
  const foto: Foto[] = [];
  for (const p of m.parts.slice(0, 60)) {
    if (!oggetto(p)) continue;
    if (p.type === "text" && typeof p.text === "string") testi.push(p.text);
    // La scheda preparata prima torna al modello come promemoria testuale.
    else if (m.role === "assistant" && typeof p.type === "string" && /^tool-prepara_/.test(p.type) && oggetto(p.input)) {
      testi.push(`[Scheda già mostrata al cliente: ${JSON.stringify(p.input).slice(0, 1200)}]`);
    } else if (m.role === "user" && p.type === "file" && typeof p.url === "string" && foto.length < MAX_FOTO) {
      const r = FOTO_RE.exec(p.url);
      if (r && firmaValida(r[1], r[2])) foto.push({ mediaType: r[1], data: r[2] });
    }
  }
  const limite = m.role === "user" ? MAX_TESTO : MAX_TESTO * 3;
  const testo = testi.join("\n").trim().slice(0, limite);
  return testo || foto.length ? { role: m.role, testo, foto } : null;
}

export type Conversazione = { messaggi: ModelMessage[]; conFoto: boolean; ultimoTesto: string; turni: number };

export function pulisciConversazione(corpo: unknown): Conversazione | null {
  if (!oggetto(corpo) || !Array.isArray(corpo.messages)) return null;
  const letti = corpo.messages
    .slice(-MAX_MESSAGGI)
    .map(leggi)
    .filter((x): x is Letto => x !== null);
  while (letti.length && letti[0].role !== "user") letti.shift();
  const ultimo = letti[letti.length - 1];
  if (!ultimo || ultimo.role !== "user") return null;

  // Solo le foto più recenti: rimandarle tutte a ogni turno costerebbe e basta.
  const iFoto = letti.findLastIndex((l) => l.foto.length > 0);
  const messaggi: ModelMessage[] = letti.map((l, i) => {
    if (l.role === "assistant") return { role: "assistant", content: l.testo };
    if (!l.foto.length) return { role: "user", content: l.testo };
    if (i !== iFoto) return { role: "user", content: `${l.testo}\n[foto inviata in precedenza]`.trim() };
    return {
      role: "user",
      content: [
        ...l.foto.map((f) => ({ type: "file" as const, mediaType: f.mediaType, data: f.data })),
        { type: "text" as const, text: l.testo || "Ti ho inviato una foto." },
      ],
    };
  });
  return {
    messaggi,
    conFoto: iFoto >= 0,
    ultimoTesto: ultimo.testo,
    turni: letti.filter((l) => l.role === "user").length,
  };
}
