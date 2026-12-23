import type { ReactNode } from "react";

/** Testo del modello reso come testo: paragrafi, elenchi e grassetti. Niente
 *  HTML e niente link, quindi nessun collegamento inventato è cliccabile. */
function grassetti(s: string): ReactNode[] {
  return s.split(/\*\*(.+?)\*\*/g).map((x, i) => (i % 2 ? <strong key={i}>{x}</strong> : x));
}

export function Testo({ children }: { children: string }) {
  return (
    <div className="space-y-2.5">
      {children
        .trim()
        .split(/\n{2,}/)
        .map((blocco, i) => {
          const righe = blocco.split("\n");
          if (righe.every((r) => /^\s*([-•]|\d+\.)\s/.test(r))) {
            return (
              <ul key={i} className="list-disc space-y-1 pl-5">
                {righe.map((r, j) => (
                  <li key={j}>{grassetti(r.replace(/^\s*([-•]|\d+\.)\s+/, ""))}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={i} className="whitespace-pre-line">
              {grassetti(blocco.replace(/^#+\s*/gm, ""))}
            </p>
          );
        })}
    </div>
  );
}
