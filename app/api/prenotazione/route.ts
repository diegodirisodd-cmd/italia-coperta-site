import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { LIMITE_FORM, rateLimitByIp, troppeRichieste } from "@/lib/rateLimit";
import { verificaFallita, verificaTurnstile } from "@/lib/turnstile";
import { leggiJson, logErrore, tokenTurnstile, valida } from "@/lib/api/richiesta";
import { schemaPrenotazione } from "@/lib/api/schemi";
import { MAX_BODY_FORM } from "@/lib/limiti";

export async function POST(req: Request) {
  // 1) Rate limit per IP, prima di leggere il corpo (S-02).
  const rl = await rateLimitByIp(req, { name: "prenotazione", ...LIMITE_FORM });
  if (!rl.ok) return troppeRichieste(rl.retryAfter);

  // 2) Corpo entro il limite di dimensione, poi parse (S-06).
  const corpo = await leggiJson(req, MAX_BODY_FORM);
  if (!corpo.ok) return corpo.risposta;

  // 3) Turnstile, prima di qualunque scrittura (S-02).
  const turnstile = await verificaTurnstile(req, tokenTurnstile(corpo.data));
  if (!turnstile.ok) return verificaFallita();

  // 4) Schema zod: solo i campi ammessi, lunghezze massime, formati (S-06).
  const v = valida(schemaPrenotazione, corpo.data);
  if (!v.ok) return v.risposta;

  const reference = "RIP-" + Date.now().toString(36).toUpperCase();

  // 5) Insert con i soli campi dello schema: zod scarta tutto il resto (S-18).
  const { error } = await supabaseAdmin()
    .from("prenotazioni")
    .insert({ reference, ...v.data });

  if (error) {
    logErrore("Errore insert prenotazioni:", error);
    return NextResponse.json({ error: "Errore nel salvataggio della prenotazione" }, { status: 500 });
  }

  // Limite noto: la disponibilità degli slot non è ancora un calendario reale
  // (vedi SECURITY-AUDIT S-11): la prenotazione è una richiesta, confermata
  // poi per telefono.

  return NextResponse.json({ reference });
}
