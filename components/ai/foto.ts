/** Rimpicciolisce la foto nel browser (max 1280 px, JPEG). Ridisegnandola si
 *  perdono anche i metadati, posizione GPS compresa. */
export async function preparaFoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Scegli una foto.");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Non riesco ad aprire questa foto. Prova con un JPG o uno screenshot.");
  }
  const scala = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * scala);
  c.height = Math.round(bitmap.height * scala);
  c.getContext("2d")?.drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  return c.toDataURL("image/jpeg", 0.8);
}

export async function fileDaUrl(url: string, nome: string): Promise<File> {
  // atob e non fetch(): la CSP del sito non ammette data: in connect-src.
  const bin = atob(url.slice(url.indexOf(",") + 1));
  return new File([Uint8Array.from(bin, (ch) => ch.charCodeAt(0))], nome, { type: "image/jpeg" });
}
