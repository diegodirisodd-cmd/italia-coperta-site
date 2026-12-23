/**
 * Recupero delle informazioni (la parte "retrieval" della RAG).
 *
 * La base di conoscenza è piccola (qualche decina di brani, tutti presi dai
 * testi già pubblicati sul sito): un indice BM25 in memoria basta e avanza, è
 * deterministico, non costa nulla e non manda dati a servizi esterni.
 */
export type Brano = { titolo: string; testo: string; fonte: string };

const VUOTE = new Set(
  ("a ad al alla alle ai agli allo anche che chi ci come con cosa da dal dalla dei del della delle di do e ed è " +
    "fa fare gli ha hai ho i il in io la le lo ma mi mio mia ne nel nella non o per più puo può quale quali quando " +
    "quanto quanta se si sono su sul sulla ti tra tu tuo un una uno vi voi vorrei avete siete essere questo questa").split(" "),
);

/** Minuscole, niente accenti, plurali/genere appiattiti togliendo le vocali finali. */
export function parole(testo: string): string[] {
  return testo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length > 1 && !VUOTE.has(p))
    .map((p) => (p.length > 4 ? p.replace(/[aeiou]+$/, "").replace(/([cg])h$/, "$1") : p));
}

export function creaRicerca(brani: readonly Brano[]) {
  const docs = brani.map((b) => {
    const tf = new Map<string, number>();
    // Il titolo pesa il triplo del testo.
    const p = [...parole(b.titolo), ...parole(b.titolo), ...parole(b.titolo), ...parole(b.testo)];
    for (const t of p) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { tf, len: p.length };
  });
  const media = docs.reduce((s, d) => s + d.len, 0) / Math.max(1, docs.length);
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);

  return function cerca(domanda: string, max = 5): Brano[] {
    const q = [...new Set(parole(domanda))];
    return docs
      .map((d, i) => {
        let s = 0;
        for (const t of q) {
          const f = d.tf.get(t);
          if (!f) continue;
          const n = df.get(t) ?? 0;
          const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
          s += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.len) / media));
        }
        return { s, i };
      })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, max)
      .map((x) => brani[x.i]);
  };
}
