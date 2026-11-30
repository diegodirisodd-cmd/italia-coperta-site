"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Un solo IntersectionObserver per tutte le animazioni d'ingresso del sito
 * (`data-reveal="titolo" | "telo" | "mappa"`, stili in globals.css).
 *
 * - Senza JavaScript, o prima dell'idratazione, tutto è visibile: lo stato
 *   iniziale "nascosto" (`data-reveal-state="armed"`) lo mette solo questo
 *   componente, e solo agli elementi ancora fuori schermo, prima del paint.
 *   Gli elementi già visibili non si animano: niente lampi.
 * - Con prefers-reduced-motion non fa nulla.
 * - Solo transform/opacity/stroke-dashoffset: nessun layout shift.
 */
export function RevealController() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.revealState = "in";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );

    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal-state])").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.9 && r.bottom > 0) {
          el.dataset.revealState = "static"; // già in vista: resta com'è
          return;
        }
        el.dataset.revealState = "armed";
        io.observe(el);
      });
    };

    scan();
    // Contenuti montati dopo (carosello, pagine client): un secondo passaggio dopo il primo frame.
    const raf = requestAnimationFrame(scan);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
