import { createUIMessageStreamResponse, stepCountIs, streamText, toUIMessageStream } from "ai";
import { after, NextResponse } from "next/server";
import { assistenteAttivo } from "@/lib/ai/attivo";
import { MAX_CORPO, pulisciConversazione } from "@/lib/ai/messaggi";
import { costoUsd, modello, scegliPercorso } from "@/lib/ai/modelli";
import { COMPLESSO, ISTRUZIONI } from "@/lib/ai/prompt";
import { controllaBudget, limiteIp, registraUso } from "@/lib/ai/spesa";
import { strumenti } from "@/lib/ai/strumenti";
import { leggiJson, logErrore } from "@/lib/api/richiesta";
import { clientIp } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const errore = (status: number, error: string) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Solo richieste partite dal sito stesso. */
function stessaOrigine(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!assistenteAttivo()) return errore(404, "Assistente non attivo.");
  if (!stessaOrigine(req)) return errore(403, "Origine non consentita.");
  const ip = clientIp(req);
  if (!(await limiteIp(ip, 20, 600)) || !(await limiteIp(`g:${ip}`, 120, 86_400))) {
    return errore(429, "Hai inviato molti messaggi. Riprova tra qualche minuto o scrivici su WhatsApp.");
  }

  const corpo = await leggiJson(req, MAX_CORPO);
  if (!corpo.ok) return corpo.risposta;
  const chat = pulisciConversazione(corpo.data);
  if (!chat) return errore(422, "Messaggio non valido.");

  const budget = await controllaBudget();
  if (budget !== "ok") {
    console.warn("[ai] assistente in pausa:", budget);
    return errore(503, "L'assistente è in pausa. Scrivici su WhatsApp, ti rispondiamo noi.");
  }

  const percorso = scegliPercorso(chat, COMPLESSO);
  const id = modello(percorso);

  const risultato = streamText({
    model: id,
    instructions: ISTRUZIONI,
    messages: chat.messaggi,
    tools: strumenti,
    stopWhen: stepCountIs(5),
    maxOutputTokens: 1500,
    maxRetries: 1,
    abortSignal: AbortSignal.any([req.signal, AbortSignal.timeout(50_000)]),
    providerOptions: { gateway: { disallowPromptTraining: true, tags: ["di-riso-ai", percorso] } },
    onError: ({ error }) => logErrore("[ai] errore modello:", error),
  });

  // Conteggio a risposta conclusa: solo numeri, mai il testo della chat.
  after(async () => {
    try {
      const [uso, passi] = await Promise.all([risultato.totalUsage, risultato.steps]);
      const schede = passi.flatMap((p) => p.toolCalls).filter((t) => t.toolName === "prepara_configuratore").length;
      await registraUso(costoUsd(id, uso), {
        messaggi: 1,
        conversazioni: chat.turni === 1 ? 1 : 0,
        schede,
        foto: percorso === "foto" ? 1 : 0,
        [`modello_${percorso}`]: 1,
      });
    } catch {
      // Risposta interrotta dal cliente o in errore: il consumo esatto non è
      // noto, si registra una stima così il tetto di spesa resta affidabile.
      await registraUso(costoUsd(id, { inputTokens: 6000, outputTokens: 500 }), { interrotte: 1 });
    }
  });

  return createUIMessageStreamResponse({
    headers: { "Cache-Control": "no-store" },
    stream: toUIMessageStream({
      stream: risultato.stream,
      sendReasoning: false,
      onError: () => "Non riesco a rispondere in questo momento. Riprova o scrivici su WhatsApp.",
    }),
  });
}
