/// <reference lib="webworker" />
// Decodifica dei fotogrammi dell'hero fuori dal main thread: ritaglio "cover" e ridimensionamento
// alla misura esatta del canvas, poi la bitmap viene trasferita (senza copia) al thread principale.
// Servito dal nostro dominio come chunk del bundle: compatibile con la CSP (script-src 'self').

type Richiesta = { id: number; blob: Blob; sx: number; sy: number; sw: number; sh: number; w: number; h: number };

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = async (e: MessageEvent<Richiesta>) => {
  const { id, blob, sx, sy, sw, sh, w, h } = e.data;
  try {
    let bmp: ImageBitmap;
    try {
      bmp = await createImageBitmap(blob, sx, sy, sw, sh, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
    } catch {
      bmp = await createImageBitmap(blob); // senza opzioni: il main thread ritaglia al disegno
    }
    ctx.postMessage({ id, bmp }, [bmp]);
  } catch {
    ctx.postMessage({ id, bmp: null });
  }
};

export {};
