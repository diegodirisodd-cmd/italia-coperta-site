"use client";

import { useConfiguratore } from "./ConfiguratoreProvider";
import { STEP_META } from "@/lib/configuratore/reducer";

/**
 * Progress indicator for the wizard. Reflects the DYNAMIC path (spec §1): the
 * count and labels come from getVisibleSteps(), so a Riparazione request that
 * skips Colore telo + Misure reads "Step 3 di 7", not "di 9". Completed steps
 * are clickable to jump back; future steps are not (they may be gated).
 *
 * Grafica: una cinghia che si tende fino allo step corrente, con il cricchetto
 * che avanza e "scatta" a ogni passo. Solo transform (scaleX / translateX /
 * rotate); con riduzione del movimento niente transizioni né scatto.
 */
export function ProgressBar() {
  const { visibleSteps, stepIndex, dispatch } = useConfiguratore();
  const total = visibleSteps.length;
  const p = Math.min(1, (stepIndex + 1) / total);

  return (
    <nav aria-label="Avanzamento configuratore" className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-display text-sm font-bold uppercase tracking-[0.05em] text-primary-on-dark">
          Step {stepIndex + 1} di {total}
        </span>
        <span className="text-[13px] text-avorio/60">{STEP_META[visibleSteps[stepIndex]]?.label}</span>
      </div>

      <div className="relative h-8">
        {/* cinghia: parte lasca (binario) e parte tesa (rossa, con cuciture) */}
        <div aria-hidden className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-[3px]">
          <div className="absolute inset-0 bg-avorio/[0.12] [background-image:repeating-linear-gradient(90deg,transparent_0_7px,rgba(243,233,204,0.08)_7px_8px)]" />
          <div
            className="absolute inset-0 origin-left bg-primary transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none"
            style={{
              transform: `scaleX(${p})`,
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0 4px, transparent 4px 8px), repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0 4px, transparent 4px 8px), repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 1px, transparent 1px 3px)",
              backgroundSize: "100% 1px, 100% 1px, 100% 100%",
              backgroundPosition: "0 2px, 0 calc(100% - 2px), 0 0",
              backgroundRepeat: "no-repeat, no-repeat, repeat",
            }}
          />
        </div>

        {/* cricchetto: avanza con la cinghia (translate del contenitore largo quanto la barra) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(${(p - 1) * 100}%)` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2">
            <Cricchetto key={stepIndex} />
          </div>
        </div>

        {/* tacche: pulsanti accessibili (indietro agli step completati) */}
        <ol className="absolute inset-0 flex">
          {visibleSteps.map((step, i) => {
            const done = i < stepIndex;
            const active = i === stepIndex;
            const clickable = done;
            return (
              <li key={step} className="relative flex-1">
                <button
                  type="button"
                  onClick={() => clickable && dispatch({ type: "GO_TO_STEP", step })}
                  disabled={!clickable}
                  aria-current={active ? "step" : undefined}
                  title={STEP_META[step]?.label}
                  className={`h-full w-full rounded-sm ${clickable ? "cursor-pointer hover:bg-white/[0.06]" : "cursor-default"}`}
                >
                  <span className="sr-only">
                    {STEP_META[step]?.label}
                    {active ? " (attuale)" : done ? " (completato)" : ""}
                  </span>
                </button>
                {i < visibleSteps.length - 1 && (
                  <span aria-hidden className="pointer-events-none absolute right-0 top-1/2 h-3 w-px -translate-y-1/2 bg-ink/60" />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

/** Cricchetto in acciaio visto di lato: corpo, rocchetto e leva che scatta (CSS, vedi globals.css). */
function Cricchetto() {
  return (
    <svg width="42" height="32" viewBox="0 0 34 26" className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.55)]">
      <defs>
        <linearGradient id="crk-acciaio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef0f4" />
          <stop offset="0.5" stopColor="#a9adb7" />
          <stop offset="1" stopColor="#6b7280" />
        </linearGradient>
      </defs>
      {/* corpo */}
      <rect x="4" y="8" width="20" height="10" rx="2.5" fill="url(#crk-acciaio)" stroke="#3b3f49" strokeWidth="0.8" />
      {/* rocchetto */}
      <circle cx="10" cy="13" r="4.2" fill="#d5d8de" stroke="#3b3f49" strokeWidth="0.8" />
      <circle cx="10" cy="13" r="1.4" fill="#3b3f49" />
      {/* leva: ruota attorno al rocchetto a ogni step */}
      <g className="cricchetto-leva" style={{ transformOrigin: "10px 13px" }}>
        <path d="M10 13 L31 6.5 Q33 6 32.6 8.2 L31.8 9.4 L11.5 15.2 Z" fill="url(#crk-acciaio)" stroke="#3b3f49" strokeWidth="0.8" />
        <rect x="25" y="6.6" width="6.5" height="3.4" rx="1.2" transform="rotate(-17 28 8)" fill="#e61c1c" />
      </g>
    </svg>
  );
}
