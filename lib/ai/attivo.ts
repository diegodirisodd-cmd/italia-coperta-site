/**
 * Interruttore dell'assistente AI.
 *
 * Regola: sulle anteprime Vercel e in sviluppo è acceso, in PRODUZIONE è spento
 * finché la direzione non imposta AI_ASSISTANT_ENABLED=1 (e rifà il deploy, le
 * pagine sono statiche). AI_ASSISTANT_ENABLED=0 lo spegne ovunque.
 */
export function assistenteAttivo(): boolean {
  const flag = process.env.AI_ASSISTANT_ENABLED;
  if (flag === "0") return false;
  if (flag === "1") return true;
  return process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
}
