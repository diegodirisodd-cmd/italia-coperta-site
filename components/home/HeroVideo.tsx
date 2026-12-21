"use client";

import { useEffect, useRef, useState } from "react";

const POSTER = "/videos/bilico-strada-poster.webp";
const VIDEO = "/videos/bilico-strada.mp4";

/**
 * Sfondo a tutto schermo dell'hero: video vero del bilico Di Riso in autostrada.
 * Il poster è un'immagine normale (pagina mai vuota, LCP leggero); il video parte
 * dopo e sfuma sopra. Con "riduci movimento" o risparmio dati resta il poster.
 */
export function HeroVideo({ alt }: { alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inPlay, setInPlay] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      c?.saveData ||
      c?.effectiveType === "2g" ||
      c?.effectiveType === "slow-2g"
    )
      return;
    v.src = VIDEO;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- poster LCP, già WebP 1280px */}
      <img
        src={POSTER}
        alt={alt}
        width={1280}
        height={720}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[62%_50%] md:object-center"
      />
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        onPlaying={() => setInPlay(true)}
        className={`absolute inset-0 h-full w-full object-cover object-[62%_50%] transition-opacity duration-700 md:object-center ${inPlay ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
