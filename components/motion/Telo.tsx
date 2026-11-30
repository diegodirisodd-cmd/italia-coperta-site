import type { CSSProperties, ReactNode } from "react";

/**
 * Il telo che si tende e svela la foto: un pannello in PVC (trama, orlo rosso
 * con occhielli) copre l'immagine e, quando entra in vista, prima si tende
 * leggermente e poi scorre via. Solo transform, nessun clip-path animato.
 * Senza JS o con riduzione del movimento il pannello resta fuori campo.
 * `ritardo` in ms per scaglionare le card di una griglia.
 */
export function Telo({
  children,
  className = "",
  ritardo = 0,
  style,
}: {
  children: ReactNode;
  className?: string;
  ritardo?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      data-reveal="telo"
      className={`telo relative overflow-hidden ${className}`}
      style={{ ...style, ["--telo-delay" as string]: `${ritardo}ms` }}
    >
      {children}
      <div aria-hidden className="telo-pannello">
        <div className="telo-orlo" />
      </div>
    </div>
  );
}

/** Solo il pannello, da mettere dentro un contenitore già `relative overflow-hidden`
 *  quando `data-reveal="telo"` sta su un antenato (card che sono già link). */
export function TeloPannello() {
  return (
    <div aria-hidden className="telo-pannello">
      <div className="telo-orlo" />
    </div>
  );
}

/** Attributi per un contenitore esistente (card/link) che deve fare da telo. */
export const teloProps = (ritardo = 0) => ({
  "data-reveal": "telo",
  style: { ["--telo-delay" as string]: `${ritardo}ms` } as CSSProperties,
});
