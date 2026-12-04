import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { canLeaveStep } from "@/lib/configuratore/reducer";
import { buildRiepilogo, collectAllegati } from "@/lib/configuratore/riepilogo";
import { renderRichiestaPdf } from "@/lib/configuratore/pdf";
import { sendConfiguratoreEmails } from "@/lib/configuratore/email";
import { allegatiDelReference, isValidReference, newReference } from "@/lib/reference";
import {
  LIMITE_CONFERMA,
  LIMITE_FORM,
  rateLimit,
  rateLimitByIp,
  troppeRichieste,
} from "@/lib/rateLimit";
import { verificaFallita, verificaTurnstile } from "@/lib/turnstile";
import { leggiJson, logErrore, tokenTurnstile } from "@/lib/api/richiesta";
import { statoConfiguratoreEntroLimiti } from "@/lib/api/schemi";
import { MAX_BODY_CONFIGURATORE } from "@/lib/limiti";
import type { ConfiguratoreState } from "@/lib/configuratore/types";

export const runtime = "nodejs";

const BUCKET = "configuratore-uploads";
const SIGNED_URL_TTL = 60 * 60 * 24 * 60; // 60 days

type Payload = { state: ConfiguratoreState; turnstileToken?: string };

function isValidState(s: ConfiguratoreState | undefined): s is ConfiguratoreState {
  if (!s || typeof s !== "object" || !s.reference || !s.tipologiaMezzo || !s.macroCategoria) return false;
  // Tetti generici su stringhe, liste e profondità (S-06).
  if (!statoConfiguratoreEntroLimiti(s)) return false;
  // Re-run the same gate the UI uses for the final data step (required fields +
  // privacy) — never trust the client.
  // Stesse regole del wizard: email e provincia validate anche qui.
  return canLeaveStep(s, "sede-zona") && canLeaveStep(s, "dati-cliente");
}

export async function POST(req: Request) {
  // 1) Rate limit per IP, prima di leggere il corpo (S-02).
  const rl = await rateLimitByIp(req, { name: "configuratore", ...LIMITE_FORM });
  if (!rl.ok) return troppeRichieste(rl.retryAfter);

  // Corpo entro il limite di dimensione, poi parse (S-06).
  const corpo = await leggiJson(req, MAX_BODY_CONFIGURATORE);
  if (!corpo.ok) return corpo.risposta;
  const body = (corpo.data ?? {}) as Partial<Payload>;

  // 2) Turnstile, prima di qualunque scrittura (S-02).
  const turnstile = await verificaTurnstile(req, tokenTurnstile(body));
  if (!turnstile.ok) return verificaFallita();

  const state = body.state;
  if (!isValidState(state)) {
    return NextResponse.json({ error: "Dati incompleti" }, { status: 422 });
  }

  // 3) Il reference deve avere il formato emesso dal server. Se il client ne
  //    ha inventato uno, se ne conia uno nuovo invece di fidarsi (S-10).
  const reference = isValidReference(state.reference) ? state.reference : newReference();

  const createdAt = new Date().toLocaleString("it-IT", { dateStyle: "medium", timeStyle: "short" });
  const sections = buildRiepilogo(state);

  // 4) Gli allegati devono stare nella cartella di QUESTA richiesta: i path
  //    arrivano dallo stato del client, che potrebbe puntarli altrove nel
  //    bucket per farsi firmare file di terzi (S-09).
  const tuttiAllegati = collectAllegati(state);
  const allegati = allegatiDelReference(tuttiAllegati, reference);
  if (allegati.length !== tuttiAllegati.length) {
    console.warn(
      `Allegati scartati (path fuori da ${reference}/): ${tuttiAllegati.length - allegati.length}`,
    );
  }
  const fotoPaths = allegati.map((a) => a.path);
  const admin = supabaseAdmin();

  // Insert the request row. Old configuratore columns (veicolo/telo/…) stay
  // NULL for wizard rows; `nome` (still NOT NULL) mirrors nome_cognome.
  const { error } = await admin.from("preventivi").insert({
    reference,
    nome: state.datiCliente.nomeCognome,
    nome_cognome: state.datiCliente.nomeCognome,
    azienda: state.datiCliente.azienda || null,
    telefono: state.datiCliente.telefono,
    email: state.datiCliente.email,
    tipologia_mezzo: state.tipologiaMezzo,
    urgenza: state.urgenza.livello,
    sede_zona: state.sedeZona.sede,
    preferenza_contatto: state.datiCliente.preferenzaContatto,
    foto_urls: fotoPaths,
    dettagli_richiesta: {
      riepilogo: sections,
      macro_categoria: state.macroCategoria,
      sotto_opzione: state.sottoOpzione,
      richiesta_note: state.richiestaNote,
      mezzo_altro: state.mezzoAltro,
      colore_telo: state.coloreTelo,
      misure: state.misure,
      extra_optional: state.extraOptional,
      extra_note: state.extraNote,
      urgenza: state.urgenza,
      sede_zona: state.sedeZona,
      dati_cliente: state.datiCliente,
    },
  });

  if (error) {
    logErrore("Errore insert preventivi (configuratore):", error);
    return NextResponse.json({ error: "Errore nel salvataggio della richiesta" }, { status: 500 });
  }

  // Signed URLs for the notification email (bucket is private).
  let allegatiUrls: { label: string; url: string }[] = [];
  if (fotoPaths.length) {
    const { data: signed } = await admin.storage.from(BUCKET).createSignedUrls(fotoPaths, SIGNED_URL_TTL);
    if (signed) {
      allegatiUrls = allegati.map((a, i) => ({ label: a.label, url: signed[i]?.signedUrl ?? "" })).filter((a) => a.url);
    }
  }

  // 5) Limite per DESTINATARIO sulla conferma al cliente (S-02).
  //    Un attaccante dietro IP a rotazione supererebbe il limite per IP: senza
  //    questo, il dominio mittente diventerebbe uno strumento per tempestare
  //    di email un indirizzo di terzi. La richiesta viene comunque salvata e
  //    la notifica interna parte lo stesso — si sopprime solo la conferma.
  const clienteEmail = state.datiCliente.email.trim().toLowerCase();
  const confermaRl = await rateLimit({
    name: "conferma-email",
    identifier: clienteEmail,
    ...LIMITE_CONFERMA,
  });
  if (!confermaRl.ok) {
    console.warn("Conferma cliente soppressa: limite per destinatario superato.");
  }

  // Branded PDF + emails (best-effort — a mail/PDF failure must not lose the row).
  try {
    const pdf = await renderRichiestaPdf({ reference, createdAt, sections });
    await sendConfiguratoreEmails({
      reference,
      createdAt,
      sections,
      clienteEmail: state.datiCliente.email,
      clienteNome: state.datiCliente.nomeCognome,
      allegatiUrls,
      pdf,
      inviaConferma: confermaRl.ok,
    });
  } catch (e) {
    logErrore("Errore PDF/email configuratore (richiesta comunque salvata):", e);
  }

  return NextResponse.json({ reference });
}
