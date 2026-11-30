import type { ReactNode } from "react";

/**
 * Titolo "parola per parola" (kinetic typography). Server component: il testo
 * completo è nell'HTML (SEO e screen reader invariati); ogni parola è in una
 * maschera e sale con un ritardo crescente quando il titolo entra in vista.
 * Va usato dentro un elemento con `data-reveal="titolo"` (vedi RevealController).
 */
export function Parole({ children }: { children: string }): ReactNode {
  const parole = children.split(" ");
  return parole.map((p, i) => (
    <span key={`${p}-${i}`}>
      <span className="kt-w">
        <span className="kt-i" style={{ ["--i" as string]: i }}>
          {p}
        </span>
      </span>
      {i < parole.length - 1 ? " " : null}
    </span>
  ));
}
