"use client";

import { useEffect, useRef } from "react";

/**
 * Linea tricolore sotto l'header che si disegna con lo scroll della pagina.
 * Un solo listener passivo + rAF che scrive transform: scaleX sul DOM: nessun
 * re-render React, solo compositing. Con riduzione del movimento resta piena e ferma.
 */
export function LineaTricolore() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px]">
      <div
        ref={ref}
        className="flex h-full w-full origin-left [transform:scaleX(0)] motion-reduce:[transform:none]"
      >
        <span className="flex-1 bg-tricolore-verde" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-tricolore-rosso" />
      </div>
    </div>
  );
}
