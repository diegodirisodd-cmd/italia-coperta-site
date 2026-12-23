"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai/ui";
import { ArrowUp, ImagePlus, Square, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AZIONI, type AzioneId } from "@/lib/ai/azioni";
import type { EsitoScheda, Scheda } from "@/lib/ai/scheda";
import { waLink } from "@/lib/site";
import { preparaFoto } from "./foto";
import { Paracadute } from "./Paracadute";
import { SchedaRichiesta } from "./SchedaRichiesta";
import { Testo } from "./Testo";

type Messaggio = UIMessage<
  unknown,
  never,
  {
    cerca_informazioni: { input: { domanda: string }; output: unknown };
    prepara_configuratore: { input: Scheda; output: EsitoScheda };
    mostra_azioni: { input: { azioni: AzioneId[] }; output: { azioni: AzioneId[] } };
  }
>;

const AVVII = [
  "Devo rifare laterali e tetto di un bilico",
  "Ho il telone strappato, potete aiutarmi?",
  "Quanto costa un telone su misura?",
  "Voglio il logo della mia azienda sul telo",
];
const MAX_FOTO = 3;

/** Le foto vecchie non si rimandano: solo quelle dell'ultimo messaggio che ne ha. */
function alleggerisci(messaggi: Messaggio[]): Messaggio[] {
  const ultimi = messaggi.slice(-24);
  const conFoto = ultimi.findLastIndex((m) => m.parts.some((p) => p.type === "file"));
  return ultimi.map((m, i) => (i === conFoto ? m : { ...m, parts: m.parts.filter((p) => p.type !== "file") }));
}

/** Una pagina HTML (login, proxy, wifi pubblico) al posto dello stream è un errore. */
async function soloStream(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, init);
  if (res.ok && !res.headers.get("content-type")?.includes("text/event-stream")) {
    throw new Error("Risposta inattesa dal server.");
  }
  return res;
}

const trasporto = new DefaultChatTransport<Messaggio>({
  api: "/api/ai/chat",
  fetch: soloStream,
  prepareSendMessagesRequest: ({ messages }) => ({ body: { messages: alleggerisci(messages) } }),
});

function messaggioErrore(e: Error | undefined): string {
  try {
    const j = JSON.parse(e?.message ?? "") as { error?: string };
    if (j.error) return j.error;
  } catch {
    // non è JSON: errore di rete o messaggio già leggibile dallo stream
  }
  return "Non riesco a rispondere in questo momento. Riprova o scrivici su WhatsApp.";
}

export function Chat({ className = "" }: { className?: string }) {
  return (
    <Paracadute whatsapp={waLink("Ciao Di Riso Teloni, vorrei parlare con un operatore.")}>
      <Conversazione className={className} />
    </Paracadute>
  );
}

function Conversazione({ className }: { className: string }) {
  const { messages, sendMessage, status, stop, error, regenerate } = useChat<Messaggio>({ transport: trasporto, throttle: 60 });
  const [testo, setTesto] = useState("");
  const [foto, setFoto] = useState<string[]>([]);
  const [avviso, setAvviso] = useState("");
  const fondo = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const scegli = useRef<HTMLInputElement>(null);
  const occupato = status === "submitted" || status === "streaming";

  // Segue la risposta solo se il cliente è già in fondo: chi rilegge non viene spostato.
  useEffect(() => {
    const l = lista.current;
    if (l && l.scrollHeight - l.scrollTop - l.clientHeight < 180) fondo.current?.scrollIntoView({ block: "end" });
  }, [messages, status]);

  function invia(contenuto: string) {
    if (occupato || (!contenuto.trim() && !foto.length)) return;
    sendMessage({
      text: contenuto.trim() || "Ecco la foto.",
      files: foto.map((url) => ({ type: "file" as const, mediaType: "image/jpeg", url })),
    });
    setTesto("");
    setFoto([]);
    setAvviso("");
    requestAnimationFrame(() => fondo.current?.scrollIntoView({ block: "end" }));
  }

  async function aggiungi(files: FileList | null) {
    setAvviso("");
    try {
      const nuove = await Promise.all([...(files ?? [])].slice(0, MAX_FOTO - foto.length).map(preparaFoto));
      setFoto((f) => [...f, ...nuove].slice(0, MAX_FOTO));
    } catch (e) {
      setAvviso(e instanceof Error ? e.message : "Foto non leggibile.");
    }
    if (scegli.current) scegli.current.value = "";
  }

  const fotoChat = messages.flatMap((m) => m.parts.flatMap((p) => (p.type === "file" ? [p.url] : [])));
  const ultimaScheda = messages.flatMap((m) => m.parts).findLast((p) => p.type === "tool-prepara_configuratore" && p.state === "output-available");
  const ultimo = messages[messages.length - 1];
  // Risposta conclusa senza contenuto (connessione caduta a metà): va detto.
  const muta =
    status === "ready" &&
    ultimo !== undefined &&
    (ultimo.role === "user" ||
      !ultimo.parts.some((p) => (p.type === "text" && p.text.trim() !== "") || (p.type.startsWith("tool-") && "state" in p && p.state === "output-available")));
  const inAttesa =
    occupato && !(ultimo?.role === "assistant" && ultimo.parts.some((p) => p.type === "text" && p.text.trim() !== ""));

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      <div ref={lista} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-5" role="log" aria-live="polite">
        {messages.length === 0 && (
          <div>
            <p className="font-display text-[26px] font-semibold leading-tight text-white">Raccontami del tuo camion.</p>
            <p className="mt-2 text-[15px] leading-relaxed text-avorio/75">
              Dimmi mezzo, lavoro e zona, anche con una foto. Ti preparo la richiesta di preventivo.
            </p>
            <ul className="mt-6 divide-y divide-avorio/10 border-y border-avorio/10">
              {AVVII.map((a) => (
                <li key={a}>
                  <button
                    type="button"
                    onClick={() => invia(a)}
                    className="min-h-[52px] w-full py-3 text-left text-[15.5px] text-avorio transition-colors hover:text-white"
                  >
                    {a}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-5">
          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="ml-10 flex flex-col items-end gap-2">
                <div className="flex flex-wrap justify-end gap-2">
                  {m.parts.map((p, i) =>
                    p.type === "file" ? (
                      // eslint-disable-next-line @next/next/no-img-element -- foto locale (data:), non c'è nulla da ottimizzare
                      <img key={i} src={p.url} alt="Foto inviata" className="h-28 w-28 rounded-xl object-cover" />
                    ) : null,
                  )}
                </div>
                {m.parts.map((p, i) =>
                  p.type === "text" ? (
                    <p key={i} className="whitespace-pre-line break-words rounded-2xl rounded-br-md bg-indaco px-4 py-2.5 text-[15.5px] leading-relaxed text-white">
                      {p.text}
                    </p>
                  ) : null,
                )}
              </div>
            ) : (
              <div key={m.id} className="space-y-3 text-[15.5px] leading-relaxed text-avorio">
                {m.parts.map((p, i) => {
                  if (p.type === "text" && p.text.trim()) return <Testo key={i}>{p.text}</Testo>;
                  if (p.type === "tool-prepara_configuratore" && p.state === "output-available")
                    return <SchedaRichiesta key={i} scheda={p.input} esito={p.output} foto={fotoChat} attuale={p === ultimaScheda} />;
                  if (p.type === "tool-mostra_azioni" && p.state === "output-available")
                    return (
                      <div key={i} className="flex flex-wrap gap-2">
                        {p.output.azioni.map((id) => {
                          const a = AZIONI[id];
                          if (!a) return null;
                          const stile =
                            "inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-avorio/30 px-4 text-[14px] font-medium text-avorio no-underline hover:border-avorio/70";
                          return a.href.startsWith("/") ? (
                            <Link key={id} href={a.href} className={stile}>
                              {a.label}
                            </Link>
                          ) : (
                            <a key={id} href={a.href} target={a.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={stile}>
                              {a.label}
                            </a>
                          );
                        })}
                      </div>
                    );
                  return null;
                })}
              </div>
            ),
          )}
          {inAttesa && (
            <p className="text-[14px] text-avorio/65 motion-safe:animate-pulse">{fotoChat.length ? "Sto guardando…" : "Sto controllando…"}</p>
          )}
          {(error || muta) && (
            <div role="alert" className="rounded-xl border border-primary-on-dark/50 px-4 py-3 text-[14.5px] text-avorio">
              <p>{messaggioErrore(error)}</p>
              <div className="mt-2 flex gap-5">
                <button type="button" onClick={() => regenerate()} className="min-h-[44px] font-semibold text-white underline underline-offset-4">
                  Riprova
                </button>
                <a
                  href={waLink("Ciao Di Riso Teloni, vorrei parlare con un operatore.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center font-semibold text-white underline underline-offset-4"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
        <div ref={fondo} />
      </div>

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          invia(testo);
        }}
        className="border-t border-avorio/10 px-3 pt-3 md:px-4"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {foto.length > 0 && (
          <ul className="mb-3 flex gap-2">
            {foto.map((f, i) => (
              <li key={f.slice(-40)} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- anteprima locale (data:) */}
                <img src={f} alt={`Foto ${i + 1} da inviare`} className="h-16 w-16 rounded-lg object-cover" />
                <button
                  type="button"
                  aria-label={`Togli foto ${i + 1}`}
                  onClick={() => setFoto((l) => l.filter((_, j) => j !== i))}
                  className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink"
                >
                  <X size={15} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {avviso && (
          <p role="alert" className="mb-2 text-[13.5px] text-primary-on-dark">
            {avviso}
          </p>
        )}
        <div className="flex items-end gap-2">
          <input ref={scegli} type="file" accept="image/*" multiple hidden onChange={(e) => aggiungi(e.target.files)} />
          <button
            type="button"
            onClick={() => scegli.current?.click()}
            disabled={foto.length >= MAX_FOTO}
            aria-label="Aggiungi una foto"
            className="flex h-12 w-12 flex-none items-center justify-center rounded-full border-[1.5px] border-avorio/25 text-avorio hover:border-avorio/60 disabled:opacity-40"
          >
            <ImagePlus size={20} aria-hidden />
          </button>
          <textarea
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) {
                e.preventDefault();
                invia(testo);
              }
            }}
            rows={1}
            maxLength={2000}
            aria-label="Scrivi il tuo messaggio"
            placeholder="Scrivi qui…"
            className="max-h-32 min-h-[48px] flex-1 resize-none rounded-3xl border-[1.5px] border-avorio/25 bg-white/[0.05] px-4 py-[11px] text-[16px] leading-snug text-avorio outline-none [field-sizing:content] placeholder:text-avorio/50 focus:border-avorio/70"
          />
          {occupato ? (
            <button type="button" onClick={() => stop()} aria-label="Ferma la risposta" className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-avorio text-ink">
              <Square size={16} fill="currentColor" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!testo.trim() && !foto.length}
              aria-label="Invia"
              className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-primary text-white hover:bg-primary-dark disabled:bg-avorio/15 disabled:text-avorio/50"
            >
              <ArrowUp size={21} aria-hidden />
            </button>
          )}
        </div>
        <p className="mt-2 text-center text-[12px] leading-snug text-avorio/65">
          Assistente AI, può sbagliare. Non scrivere dati personali qui.{" "}
          <Link href="/privacy" className="text-avorio/80 underline underline-offset-2">
            Privacy
          </Link>
        </p>
      </form>
    </div>
  );
}
