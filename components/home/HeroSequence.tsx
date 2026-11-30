"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import manifest from "@/public/sequenze/hero/manifest.json";
import {
  canvasBacking,
  coverRect,
  decodeWindow,
  frameForProgress,
  frameUrl,
  loadOrder,
  nearestLoaded,
  reducedFrames,
  type Formato,
  type Serie,
} from "@/lib/heroSequence";
import { FRASI, HeroOverlay } from "@/components/home/HeroOverlay";

const TOTAL = manifest.frames;
const alt = "Bilico Di Riso Teloni in 3D: la sagoma dell'Italia diventa il telo laterale rosso con il marchio";

// Primo fotogramma come immagine vera (LCP leggero, pagina mai vuota). Art direction a 768 px come l'hero precedente.
const { props: posterDesktop } = getImageProps({
  src: "/sequenze/hero/poster-desktop.webp",
  alt,
  width: manifest.desktop.w,
  height: manifest.desktop.h,
  priority: true,
  sizes: "100vw",
});
const { props: posterMobile } = getImageProps({
  src: "/sequenze/hero/poster-mobile.webp",
  alt,
  width: manifest.mobile.w,
  height: manifest.mobile.h,
  priority: true,
  sizes: "100vw",
});

type Modo = "sequenza" | "statico-movimento" | "statico-dati";
type Conn = { saveData?: boolean; effectiveType?: string };

function rileva(reduced: boolean | null): Modo {
  if (reduced) return "statico-movimento";
  if (typeof createImageBitmap !== "function") return "statico-movimento"; // browser molto vecchi
  const c = (navigator as Navigator & { connection?: Conn }).connection;
  if (c?.saveData || c?.effectiveType === "2g" || c?.effectiveType === "slow-2g") return "statico-dati";
  return "sequenza";
}

/** 3g: si scarica un fotogramma ogni 3 (51 su 150), il resto della logica non cambia. */
const passoRete = () =>
  (navigator as Navigator & { connection?: Conn }).connection?.effectiveType === "3g" ? 3 : 1;

/** Fotogrammi decodificati tenuti attorno a quello corrente (± raggio). Desktop: 10 → max ~21 bitmap. */
const RAGGIO = { desktop: 10, mobile: 7 } as const;
const DECODIFICHE_PARALLELE = 2;

const formatiManifest = ((manifest as { formats?: Formato[] }).formats ?? ["webp"]) as Formato[];

/** AVIF solo se il manifest lo offre e il browser decodifica davvero il primo fotogramma;
 *  altrimenti WebP. Il fotogramma di prova non va sprecato: torna insieme al formato. */
async function scegliFormato(serie: Serie, i: number): Promise<{ formato: Formato; blob?: Blob }> {
  if (!formatiManifest.includes("avif")) return { formato: "webp" };
  try {
    const res = await fetch(frameUrl(serie, i, "avif"));
    if (!res.ok) throw new Error();
    const blob = await res.blob();
    (await createImageBitmap(blob)).close();
    return { formato: "avif", blob };
  } catch {
    return { formato: "webp" };
  }
}

type Decoder = (blob: Blob, r: { sx: number; sy: number; sw: number; sh: number }, w: number, h: number) => Promise<ImageBitmap>;

/** Decodifica sul thread principale: usata solo se il Worker non parte. */
const decodeMain: Decoder = (blob, r, w, h) =>
  createImageBitmap(blob, r.sx, r.sy, r.sw, r.sh, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" }).catch(() =>
    createImageBitmap(blob),
  );

/** Decodifica in un Web Worker con trasferimento della bitmap (zero copie). */
function creaDecoderWorker(): { decode: Decoder; stop: () => void } | null {
  let worker: Worker;
  try {
    worker = new Worker(new URL("./heroDecoder.worker.ts", import.meta.url));
  } catch {
    return null;
  }
  let seq = 0;
  const attese = new Map<number, { ok: (b: ImageBitmap) => void; ko: () => void }>();
  worker.onmessage = (e: MessageEvent<{ id: number; bmp: ImageBitmap | null }>) => {
    const a = attese.get(e.data.id);
    attese.delete(e.data.id);
    if (!a) return e.data.bmp?.close();
    if (e.data.bmp) a.ok(e.data.bmp);
    else a.ko();
  };
  worker.onerror = () => {
    for (const a of attese.values()) a.ko();
    attese.clear();
  };
  return {
    decode: (blob, r, w, h) =>
      new Promise<ImageBitmap>((ok, ko) => {
        const id = ++seq;
        attese.set(id, { ok, ko });
        worker.postMessage({ id, blob, ...r, w, h });
      }),
    stop: () => {
      worker.terminate();
      for (const a of attese.values()) a.ko();
      attese.clear();
    },
  };
}

export function HeroSequence() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [modo, setModo] = useState<Modo>("sequenza");
  const [pronto, setPronto] = useState(false);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  // Tutto fuori da React: niente re-render per fotogramma.
  const state = useRef({
    serie: "desktop" as Serie,
    blobs: new Map<number, Blob>(), // compressi: ~5,7 MB in tutto su desktop
    bitmaps: new Map<number, ImageBitmap>(), // decodificati: solo la finestra attorno al fotogramma corrente
    decoding: new Set<number>(),
    drawn: 0,
    target: 1,
    dir: 1 as 1 | -1,
    visible: true,
    raf: 0,
    gen: 0,
    w: 0,
    h: 0,
    pumpScheduled: false,
    decode: decodeMain as Decoder,
  });

  useEffect(() => setModo(rileva(reduced)), [reduced]);

  const srcSize = () => (state.current.serie === "desktop" ? manifest.desktop : manifest.mobile);

  /** Libera le bitmap lontane dal fotogramma corrente: la memoria resta limitata (~20 bitmap). */
  const evict = () => {
    const s = state.current;
    const keep = RAGGIO[s.serie] + 2;
    for (const [i, bmp] of s.bitmaps) {
      if (Math.abs(i - s.target) > keep && i !== s.drawn) {
        bmp.close();
        s.bitmaps.delete(i);
      }
    }
  };

  /** Decodifica asincrona (fuori dal main thread dove il browser lo consente) dei fotogrammi vicini. */
  const pump = () => {
    const s = state.current;
    s.pumpScheduled = false;
    if (!s.w || !s.visible) return;
    const gen = s.gen;
    const wanted = decodeWindow(s.target, RAGGIO[s.serie], new Set(s.blobs.keys()), s.dir).filter(
      (i) => !s.bitmaps.has(i) && !s.decoding.has(i),
    );
    const { w: sw0, h: sh0 } = srcSize();
    const r = coverRect(sw0, sh0, s.w, s.h);
    for (const i of wanted) {
      if (s.decoding.size >= DECODIFICHE_PARALLELE) break;
      const blob = s.blobs.get(i)!;
      s.decoding.add(i);
      s.decode(blob, r, s.w, s.h)
        .catch(() => decodeMain(blob, r, s.w, s.h)) // worker fallito: si riprova qui
        .then((bmp) => {
          s.decoding.delete(i);
          if (gen !== s.gen || Math.abs(i - s.target) > RAGGIO[s.serie] + 2) {
            bmp.close();
          } else {
            s.bitmaps.get(i)?.close();
            s.bitmaps.set(i, bmp);
            if (i === s.target || s.drawn === 0) schedule();
          }
          evict();
          pump();
        })
        .catch(() => {
          s.decoding.delete(i);
        });
    }
  };
  const schedulePump = () => {
    const s = state.current;
    if (s.pumpScheduled) return;
    s.pumpScheduled = true;
    queueMicrotask(pump);
  };

  // Disegno: solo se il fotogramma da mostrare cambia e la sezione è visibile.
  const draw = () => {
    const s = state.current;
    s.raf = 0;
    const canvas = canvasRef.current;
    if (!canvas || !s.visible) return;
    const target = frameForProgress(scrollYProgress.get(), TOTAL);
    if (target !== s.target) {
      s.dir = target > s.target ? 1 : -1;
      s.target = target;
      schedulePump();
    }
    const i = nearestLoaded(target, new Set(s.bitmaps.keys()));
    if (i === null || i === s.drawn) return;
    const bmp = s.bitmaps.get(i)!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (bmp.width === canvas.width && bmp.height === canvas.height) ctx.drawImage(bmp, 0, 0);
    else {
      // bitmap non ridimensionata (fallback): ritaglio cover al momento del disegno
      const r = coverRect(bmp.width, bmp.height, canvas.width, canvas.height);
      ctx.drawImage(bmp, r.sx, r.sy, r.sw, r.sh, 0, 0, canvas.width, canvas.height);
    }
    s.drawn = i;
    if (!pronto) setPronto(true);
  };
  const schedule = () => {
    const s = state.current;
    if (!s.raf) s.raf = requestAnimationFrame(draw);
  };

  useMotionValueEvent(scrollYProgress, "change", schedule);

  useEffect(() => {
    if (modo !== "sequenza") return;
    const s = state.current;
    const canvas = canvasRef.current!;
    const mq = window.matchMedia("(min-width: 768px)");
    const worker = creaDecoderWorker();
    s.decode = worker?.decode ?? decodeMain;

    const svuota = () => {
      for (const b of s.bitmaps.values()) b.close();
      s.bitmaps.clear();
      s.drawn = 0;
    };

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const { w: sw0, h: sh0 } = srcSize();
      const b = canvasBacking(width, height, window.devicePixelRatio || 1, sw0, sh0);
      if (b.w === s.w && b.h === s.h) return;
      canvas.width = s.w = b.w;
      canvas.height = s.h = b.h;
      svuota(); // le bitmap sono già alla misura del canvas: vanno rifatte
      schedulePump();
      schedule();
    };

    const carica = async () => {
      const gen = ++s.gen;
      s.serie = mq.matches ? "desktop" : "mobile";
      s.blobs.clear();
      s.decoding.clear();
      svuota();
      s.w = 0;
      resize();
      // Il fotogramma della posizione attuale per primo (ritorno con "indietro" a metà sezione), poi l'ordine a fasi.
      // Progresso letto dal DOM: dopo un ripristino dello scroll il motion value può non essere ancora aggiornato.
      const r = sectionRef.current!.getBoundingClientRect();
      const subito = frameForProgress(-r.top / Math.max(1, r.height - window.innerHeight), TOTAL);
      s.target = subito;
      const passo = passoRete();
      const insieme = new Set(reducedFrames(TOTAL, passo));
      const base = loadOrder(TOTAL).filter((i) => insieme.has(i));
      const vicino = nearestLoaded(subito, insieme) ?? 1;
      const ordine = [vicino, ...base.filter((i) => i !== vicino)];
      const prova = await scegliFormato(s.serie, vicino);
      if (gen !== s.gen) return;
      const formato = prova.formato;
      if (prova.blob) s.blobs.set(vicino, prova.blob);
      let k = 0;
      const next = () => {
        if (gen !== s.gen) return;
        if (document.hidden || !s.visible) {
          setTimeout(next, 500); // in pausa con scheda nascosta o sezione fuori schermo
          return;
        }
        const batch = ordine.slice(k, k + 4);
        k += batch.length;
        if (!batch.length) return;
        Promise.all(
          batch.map((i) =>
            s.blobs.has(i)
              ? Promise.resolve()
              : fetch(frameUrl(s.serie, i, formato))
              .then((res) => (res.ok ? res.blob() : Promise.reject()))
              .then((blob) => {
                if (gen !== s.gen) return;
                s.blobs.set(i, blob);
                if (Math.abs(i - s.target) <= RAGGIO[s.serie]) schedulePump();
              })
              .catch(() => {}),
          ),
        ).then(next);
      };
      next();
    };

    resize();
    // I fotogrammi partono al primo segno di interesse (scroll, tocco, tasto) oppure 5 s dopo il load:
    // così non competono con il caricamento iniziale della pagina (LCP) né con chi apre e chiude subito.
    let annullato = false;
    let partito = false;
    const EVENTI = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"] as const;
    const avvia = () => {
      if (annullato || partito) return;
      partito = true;
      EVENTI.forEach((e) => window.removeEventListener(e, avvia));
      carica();
    };
    EVENTI.forEach((e) => window.addEventListener(e, avvia, { passive: true, once: true }));
    let t = 0;
    const dopoLoad = () => {
      t = window.setTimeout(avvia, 5000);
    };
    if (document.readyState === "complete") dopoLoad();
    else window.addEventListener("load", dopoLoad, { once: true });
    // Pagina ricaricata già scrollata (ritorno con "indietro"): l'utente sta già guardando la sequenza.
    if (window.scrollY > 0) avvia();

    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      if (s.visible) {
        schedulePump();
        schedule();
      } else {
        // Fuori schermo: si libera tutta la memoria decodificata, restano solo i file compressi.
        svuota();
      }
    });
    io.observe(sectionRef.current!);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onMq = () => {
      if (partito) carica(); // cambio di breakpoint: altra serie
    };
    mq.addEventListener("change", onMq);
    // iOS: tornando sulla scheda dopo tanto tempo il sistema può aver tolto le bitmap.
    const onPageShow = () => {
      svuota();
      schedulePump();
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      annullato = true;
      s.gen++;
      if (s.raf) cancelAnimationFrame(s.raf);
      clearTimeout(t);
      window.removeEventListener("load", dopoLoad);
      window.removeEventListener("pageshow", onPageShow);
      EVENTI.forEach((e) => window.removeEventListener(e, avvia));
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      svuota();
      s.blobs.clear();
      worker?.stop();
      s.decode = decodeMain;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo]);

  const sequenza = modo === "sequenza";

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Di Riso Teloni — teli per bilico dal 1950"
      className={sequenza ? "relative h-[300svh] motion-reduce:h-auto" : "relative"}
    >
      <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden bg-black">
        <picture>
          <source media="(min-width: 768px)" srcSet={posterDesktop.srcSet} sizes="100vw" />
          <img {...posterMobile} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        {sequenza && (
          <canvas
            ref={canvasRef}
            aria-hidden
            className={`absolute inset-0 h-full w-full transition-opacity duration-300 motion-reduce:hidden ${pronto ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {/* fondo che sfuma nella pagina, come l'hero precedente */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 md:h-56"
          style={{ background: "linear-gradient(to bottom, rgba(11,13,24,0) 0%, #0B0D18 100%)" }}
        />
        <HeroOverlay p={scrollYProgress} statico={!sequenza} />
      </div>

      {/* Sempre nel markup ma visibile solo con "riduci movimento" (CSS): nessun salto di layout dopo l'idratazione. */}
      {modo !== "statico-dati" && (
        <div className="mx-auto hidden max-w-6xl gap-6 px-6 py-16 motion-reduce:grid md:grid-cols-3 md:px-10">
          {FRASI.map((f, n) => (
            <figure key={f.testo} className="overflow-hidden rounded-2xl border border-white/10">
              <picture>
                <source media="(min-width: 768px)" srcSet={`/sequenze/hero/statici-desktop-${n + 1}.webp`} />
                <img
                  src={`/sequenze/hero/statici-mobile-${n + 1}.webp`}
                  alt=""
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </picture>
              <figcaption className="px-5 py-4 font-display text-lg font-semibold uppercase text-white">{f.testo}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
