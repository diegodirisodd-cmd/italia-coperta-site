"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EASE_OUT } from "./variants";

type CountUpProps = {
  /** Raw label such as "76", "2" or "3ª" — the numeric part is counted up,
   *  any prefix/suffix (e.g. the ordinal "ª") is preserved verbatim. */
  value: string;
  className?: string;
  duration?: number;
};

const NUM_RE = /^(\D*)(\d+(?:[.,]\d+)?)(.*)$/;

// useLayoutEffect warns on the server; on the client it runs before paint.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The FINAL value is always what the server renders, so without JavaScript (or
 * while it is still loading) the visitor reads "76", never "0". The count-up
 * is a client-only enhancement: right after hydration, counters that are still
 * below the fold are reset to 0 before the browser paints them and count up
 * when they scroll into view. Counters already visible at hydration keep their
 * value (resetting them would flash final → 0 → final).
 */
export function CountUp({ value, className, duration = 1.4 }: CountUpProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const match = value.match(NUM_RE);
  const [display, setDisplay] = useState(value);
  const [armed, setArmed] = useState(false);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!match || reduced || !el) return;
    const r = el.getBoundingClientRect();
    const visible = r.top < window.innerHeight && r.bottom > 0;
    if (visible) return;
    setDisplay(`${match[1]}0${match[3]}`);
    setArmed(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!match || reduced || !armed || !inView) return;
    const prefix = match[1];
    const target = parseFloat(match[2].replace(",", "."));
    const suffix = match[3];
    const decimals = (match[2].split(/[.,]/)[1] ?? "").length;
    const controls = animate(0, target, {
      duration,
      ease: EASE_OUT,
      onUpdate: (v) => setDisplay(`${prefix}${v.toFixed(decimals)}${suffix}`),
      onComplete: () => setDisplay(value),
    });
    return () => controls.stop();
  }, [armed, inView, reduced, duration, value]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!match) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className}>
      {reduced ? value : display}
    </span>
  );
}
