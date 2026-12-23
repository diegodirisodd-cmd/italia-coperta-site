"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { STORAGE_KEY, type Persisted } from "@/lib/configuratore/storage";
import type { ConfiguratoreState } from "@/lib/configuratore/types";
import { statoDaScheda, type EsitoScheda, type Scheda } from "@/lib/ai/scheda";
import { isValidReference } from "@/lib/reference";
import { waLink } from "@/lib/site";
import { fileDaUrl } from "./foto";

const SLOT_FOTO = ["foto-danno", "foto-telo", "foto-mezzo"];

/** Carica le foto della chat come allegati della richiesta, con le stesse route
 *  del wizard. Se qualcosa va storto si prosegue: il cliente le riallega lì. */
async function allegaFoto(stato: ConfiguratoreState, foto: string[]): Promise<{ stato: ConfiguratoreState; perse: boolean }> {
  try {
    const r = (await (await fetch("/api/configuratore/reference", { cache: "no-store" })).json()) as { reference?: string };
    if (!isValidReference(r.reference)) return { stato, perse: true };
    const allegati: Record<string, string> = {};
    for (const [i, url] of foto.slice(0, SLOT_FOTO.length).entries()) {
      const fd = new FormData();
      fd.append("reference", r.reference);
      fd.append("slot", SLOT_FOTO[i]);
      fd.append("file", await fileDaUrl(url, `${SLOT_FOTO[i]}.jpg`));
      const res = await fetch("/api/configuratore/upload", { method: "POST", body: fd });
      if (res.ok) allegati[SLOT_FOTO[i]] = ((await res.json()) as { path: string }).path;
    }
    return {
      stato: { ...stato, reference: r.reference, datiCliente: { ...stato.datiCliente, allegati } },
      perse: Object.keys(allegati).length < Math.min(foto.length, SLOT_FOTO.length),
    };
  } catch {
    return { stato, perse: true };
  }
}

export function SchedaRichiesta({ scheda, esito, foto, attuale }: { scheda: Scheda; esito: EsitoScheda; foto: string[]; attuale: boolean }) {
  const router = useRouter();
  const [apro, setApro] = useState(false);
  const [avviso, setAvviso] = useState("");
  const righe = esito.riepilogo.flatMap((s) => s.rows);

  async function apri() {
    setApro(true);
    let stato = statoDaScheda(scheda);
    if (foto.length && !avviso) {
      const r = await allegaFoto(stato, foto);
      stato = r.stato;
      if (r.perse) {
        setAvviso("Le foto non si sono caricate. Puoi aprire lo stesso il configuratore e allegarle lì.");
        setApro(false);
        return;
      }
    }
    try {
      const bozza: Persisted = { savedAt: Date.now(), state: stato };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bozza));
    } catch {
      // Memoria del browser bloccata: il configuratore si apre vuoto.
    }
    // Il wizard si monta solo sulla sua pagina e in quel momento legge la bozza.
    router.push("/configuratore");
    setApro(false);
  }

  const testo = `Ciao Di Riso Teloni, ho preparato questa richiesta con l'assistente del sito:\n${righe.map((r) => `- ${r.label}: ${r.value}`).join("\n")}`;

  if (!attuale) {
    return <p className="text-[13px] text-avorio/60">Scheda aggiornata più sotto.</p>;
  }
  return (
    <section aria-label="Scheda della richiesta" className="overflow-hidden rounded-2xl border border-avorio/15 bg-white/[0.05]">
      <h3 className="border-b border-avorio/10 px-4 py-3 font-display text-[17px] font-semibold uppercase tracking-[0.02em] text-white">
        La tua richiesta
      </h3>
      <dl className="divide-y divide-avorio/10 px-4">
        {righe.map((r) => (
          <div key={r.label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2 text-[14px]">
            <dt className="text-avorio/65">{r.label}</dt>
            <dd className="break-words text-avorio">{r.value}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-2.5 border-t border-avorio/10 p-4">
        {esito.mancanti.length > 0 && <p className="text-[13px] text-avorio/75">Da completare: {esito.mancanti.join(", ")}.</p>}
        {avviso && (
          <p role="alert" className="text-[13px] text-primary-on-dark">
            {avviso}
          </p>
        )}
        <button
          type="button"
          onClick={apri}
          disabled={apro}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-primary px-4 font-display text-[15px] font-semibold uppercase tracking-[0.04em] text-white transition-colors hover:bg-primary-dark disabled:opacity-70"
        >
          {apro ? "Apro il configuratore…" : "Rivedi e invia"} <ArrowRight size={18} aria-hidden />
        </button>
        <a
          href={waLink(testo)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-avorio/30 px-4 text-[14px] font-medium text-avorio no-underline hover:border-avorio/60"
        >
          <MessageCircle size={17} aria-hidden /> Mandala su WhatsApp
        </a>
        <p className="text-[12.5px] leading-snug text-avorio/65">
          Non è ancora stata inviata. La controlli e la invii tu dal configuratore{foto.length ? ", con le foto allegate" : ""}.
        </p>
      </div>
    </section>
  );
}
