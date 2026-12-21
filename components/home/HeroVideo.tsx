"use client";

import { useEffect, useRef } from "react";

/**
 * Video verticale del bilico in strada, in una card accanto ai testi dell'hero.
 * Muto e in loop. Con "riduci movimento" o risparmio dati resta fermo sul poster
 * e non scarica il video.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || c?.saveData) return;
    v.src = "/videos/bilico-strada-natale.mp4";
    // Parte solo quando la card è sullo schermo (su mobile è sotto i pulsanti).
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <div className="relative mt-10 overflow-hidden rounded-3xl border border-white/15 bg-black shadow-[0_24px_60px_rgba(0,0,0,0.55)] md:mt-0 md:w-[290px] lg:w-[330px]">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster="/videos/bilico-strada-natale-poster.webp"
        aria-label="Bilico Di Riso Teloni con telo laterale blu in viaggio in autostrada"
        className="aspect-square w-full object-cover md:aspect-[9/16]"
      />
    </div>
  );
}
