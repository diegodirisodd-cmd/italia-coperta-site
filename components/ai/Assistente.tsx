"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { MessageSquareText, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// La chat (e la libreria AI) si scarica solo quando il cliente la apre: finché
// resta chiusa il peso sulle pagine è quello di questo pulsante.
const Chat = dynamic(() => import("./Chat").then((x) => x.Chat), {
  ssr: false,
  loading: () => <p className="flex-1 p-5 text-avorio/65">Apro la chat…</p>,
});

// Qui ci sono già i comandi del modulo in fondo alla pagina, o la chat stessa.
const NASCOSTO = ["/configuratore", "/preventivo", "/assistente"];

export function Assistente() {
  const pathname = usePathname();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [montata, setMontata] = useState(false);
  const [barra, setBarra] = useState(false);

  // Su telefono la barra WhatsApp/Chiama compare dopo 480 px: il pulsante le sta sopra.
  useEffect(() => {
    const f = () => setBarra(window.scrollY > 480);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  // Un link dentro la chat porta a un'altra pagina: il pannello si chiude.
  useEffect(() => {
    dialogo.current?.close();
  }, [pathname]);

  // Si toglie solo il pulsante: la conversazione resta lì quando il cliente torna indietro.
  const nascosto = NASCOSTO.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  return (
    <>
      <button
        type="button"
        hidden={nascosto}
        onClick={() => {
          setMontata(true);
          dialogo.current?.showModal();
        }}
        className={`fixed right-4 z-[64] ${nascosto ? "hidden" : "flex"} min-h-[52px] items-center gap-2.5 rounded-full border border-white/25 bg-indaco px-5 font-display text-[15px] font-semibold tracking-[0.02em] text-white shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-[bottom,background-color] duration-300 hover:bg-navy-deep md:bottom-6 md:right-6 ${
          barra ? "bottom-[calc(5.25rem+env(safe-area-inset-bottom))]" : "bottom-[calc(1rem+env(safe-area-inset-bottom))]"
        }`}
      >
        <MessageSquareText size={19} aria-hidden /> Di Riso AI
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby="di-riso-ai-titolo"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="pannello-ai m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-ink p-0 text-avorio backdrop:bg-black/60 md:w-[460px]"
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between border-b border-avorio/10 py-2 pl-4 pr-2 md:pl-5">
            <h2 id="di-riso-ai-titolo" className="font-display text-[19px] font-semibold text-white">
              Di Riso AI
            </h2>
            <button type="button" onClick={() => dialogo.current?.close()} aria-label="Chiudi" className="flex h-12 w-12 items-center justify-center rounded-full text-avorio hover:text-white">
              <X size={22} aria-hidden />
            </button>
          </header>
          {montata && <Chat className="flex-1" />}
        </div>
      </dialog>
    </>
  );
}
