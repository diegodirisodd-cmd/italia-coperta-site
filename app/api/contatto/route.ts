import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { LIMITE_FORM, rateLimitByIp, troppeRichieste } from "@/lib/rateLimit";
import { verificaFallita, verificaTurnstile } from "@/lib/turnstile";
import { leggiJson, logErrore, tokenTurnstile, valida } from "@/lib/api/richiesta";
import { schemaContatto } from "@/lib/api/schemi";
import { MAX_BODY_FORM } from "@/lib/limiti";

export async function POST(req: Request) {
  // 1) Rate limit per IP, prima di leggere il corpo (S-02).
  const rl = await rateLimitByIp(req, { name: "contatto", ...LIMITE_FORM });
  if (!rl.ok) return troppeRichieste(rl.retryAfter);

  // 2) Corpo entro il limite di dimensione, poi parse (S-06).
  const corpo = await leggiJson(req, MAX_BODY_FORM);
  if (!corpo.ok) return corpo.risposta;

  // 3) Turnstile, prima di qualunque scrittura (S-02).
  const turnstile = await verificaTurnstile(req, tokenTurnstile(corpo.data));
  if (!turnstile.ok) return verificaFallita();

  // 4) Schema zod: solo i campi ammessi, lunghezze massime, formati (S-06).
  const v = valida(schemaContatto, corpo.data);
  if (!v.ok) return v.risposta;

  const reference = `${v.data.tipo === "preventivo" ? "PREV" : "CON"}-` + Date.now().toString(36).toUpperCase();

  // 5) Insert con i soli campi dello schema: zod scarta tutto il resto (S-18).
  const { error } = await supabaseAdmin()
    .from("richieste")
    .insert({ reference, ...v.data });

  if (error) {
    logErrore("Errore insert richieste:", error);
    return NextResponse.json({ error: "Errore nell'invio della richiesta" }, { status: 500 });
  }

  // TODO (Fase 6 backend, once the remaining integrations exist):
  //   - notify Di Riso via email (dirisoteloniitalia@dodiitalia.it — see
  //     EMAIL in lib/site.ts).

  return NextResponse.json({ reference });
}
