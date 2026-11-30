"use client";

import { useState } from "react";
import Link from "next/link";
import { CENTRI_ATTIVI, type Centro } from "@/lib/centri";
import { ITALY_PATH_MAINLAND, ITALY_PATH_SICILY, ITALY_PATH_SARDINIA } from "@/lib/italiaPaths";
import { waLink } from "@/lib/site";

// Shared interactive map + list + detail, used by the home preview and the
// full /centri page so the two never drift. Shows only the active poles; the
// network expansion is a single CTA to the partner application.
export function CentriExplorer({ footerHref }: { footerHref?: string }) {
  const [activeId, setActiveId] = useState<string>("angri");
  const active = CENTRI_ATTIVI.find((c) => c.id === activeId) ?? CENTRI_ATTIVI[0];

  return (
    <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
      {/* MAP */}
      {/* La sagoma si disegna quando entra in vista (RevealController); i pin compaiono con il riempimento. */}
      <div data-reveal="mappa" className="relative mx-auto w-full max-w-[440px]" style={{ aspectRatio: "260 / 313.3" }}>
        <svg viewBox="0 0 260 313.3" className="block h-full w-full drop-shadow-[0_16px_32px_rgba(0,0,0,0.4)]" aria-hidden="true">
          <defs>
            <linearGradient id="icMapFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#12335c" />
              <stop offset="1" stopColor="#1A1980" />
            </linearGradient>
          </defs>
          <path d={ITALY_PATH_MAINLAND} pathLength={1} className="mappa-tratto" fill="url(#icMapFill)" stroke="#E61C1C" strokeWidth={1.4} />
          <path d={ITALY_PATH_SICILY} pathLength={1} className="mappa-tratto" fill="url(#icMapFill)" stroke="#E61C1C" strokeWidth={1.4} />
          <path d={ITALY_PATH_SARDINIA} pathLength={1} className="mappa-tratto" fill="url(#icMapFill)" stroke="#E61C1C" strokeWidth={1.4} />
        </svg>
        {CENTRI_ATTIVI.map((c) => (
          <MapPin key={c.id} centro={c} active={c.id === activeId} onSelect={() => setActiveId(c.id)} />
        ))}
      </div>

      {/* LIST + DETAIL */}
      <div>
        <div role="group" aria-label="Poli Italia Coperta" className="mb-6 flex flex-col gap-px border border-primary/20 bg-primary/[0.14]">
          {CENTRI_ATTIVI.map((c) => {
            const sel = c.id === activeId;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={sel}
                onClick={() => setActiveId(c.id)}
                className={`flex items-center justify-between gap-3 px-4 py-4 text-left transition-colors ${
                  sel ? "bg-navy-deep" : "bg-navy"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="h-2 w-2 flex-none rounded-full bg-primary" />
                  <span className="font-display text-base font-semibold uppercase tracking-[0.02em] text-avorio">
                    {c.citta}
                  </span>
                </span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-primary-on-dark">{c.tipo}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-navy-deep/70 to-ink p-7">
          <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-on-dark">
            {active.tipo}
          </span>
          <h2 className="mb-3.5 font-display text-3xl font-bold uppercase text-avorio">{active.citta}</h2>
          <div className="flex flex-col gap-2.5 text-[15px] text-avorio/80">
            <div>{active.indirizzo}</div>
            <div className="font-semibold text-primary-on-dark">{active.servizi}</div>
            <div className="font-display text-xl font-semibold tracking-[0.03em] text-avorio">{active.tel}</div>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href={waLink(`Ciao Di Riso Teloni, vorrei informazioni per la zona ${active.citta}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary px-5 py-2.5 font-display text-[13px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
              >
                Scrivi su WhatsApp
              </a>
              <a
                href={`tel:${active.tel.replace(/\s/g, "")}`}
                className="rounded-md border-[1.5px] border-avorio/40 px-5 py-2.5 font-display text-[13px] font-semibold uppercase tracking-[0.05em] text-avorio no-underline"
              >
                Chiama
              </a>
            </div>
          </div>

          {footerHref && (
            <Link
              href={footerHref}
              className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-primary-on-dark no-underline"
            >
              Vedi i dettagli dei poli →
            </Link>
          )}
        </div>

        {/* Rete in espansione: una CTA, niente elenco di città "cerchiamo partner". */}
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-dashed border-avorio/20 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] leading-snug text-avorio/75">
            Hai un&apos;officina o una teloneria? Porta la rete nella tua zona.
          </p>
          <Link
            href="/diventa-centro#candidatura"
            className="inline-block w-fit whitespace-nowrap rounded-md border-[1.5px] border-primary/50 px-5 py-2.5 font-display text-[13px] font-semibold uppercase tracking-[0.05em] text-primary-on-dark no-underline transition-colors hover:border-primary"
          >
            Diventa centro Italia Coperta →
          </Link>
        </div>
      </div>
    </div>
  );
}

function MapPin({ centro, active, onSelect }: { centro: Centro; active: boolean; onSelect: () => void }) {
  const size = active ? 26 : 20;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={centro.citta}
      aria-pressed={active}
      className="mappa-pin absolute -translate-x-1/2 -translate-y-full border-none bg-transparent p-0"
      style={{ left: `${centro.x}%`, top: `${centro.y}%`, zIndex: active ? 6 : 4 }}
    >
      <span className="relative block" style={{ width: size, height: size }}>
        {active && (
          <span className="absolute left-1/2 top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 animate-ic-pulse rounded-full bg-primary" />
        )}
        <span
          className="absolute inset-0 rounded-[50%_50%_50%_0] bg-primary shadow-[0_4px_10px_rgba(0,0,0,0.4)]"
          style={{ transform: "rotate(-45deg)", border: `2px solid ${active ? "#F3E9CC" : "#E61C1C"}` }}
        />
        <span className="absolute left-1/2 top-[44%] h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black" />
      </span>
      <span className="absolute bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-2.5 py-1 font-display text-xs font-semibold uppercase tracking-[0.04em] text-white">
        {centro.breve}
      </span>
    </button>
  );
}
