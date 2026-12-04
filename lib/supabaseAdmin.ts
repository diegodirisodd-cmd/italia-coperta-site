import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client (route handlers, server actions).
 *
 * Usa la chiave SEGRETA del progetto, quindi scavalca la RLS: non va MAI
 * importato da un componente client. I valori arrivano dall'ambiente al
 * momento della chiamata, mai scritti nel codice. Da impostare su Vercel (e in
 * .env.local in sviluppo, vedi .env.example):
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - SUPABASE_SECRET_KEY        (nuova chiave "sb_secret_…")
 *
 * Migrazione chiavi (dic 2026): Supabase dismette le chiavi legacy JWT
 * (anon / service_role) entro fine 2026. SUPABASE_SERVICE_ROLE_KEY resta letta
 * solo come ripiego per la transizione: una volta che SUPABASE_SECRET_KEY è
 * attiva in produzione e le chiavi legacy sono disattivate in Supabase, la
 * variabile vecchia va eliminata da Vercel. Il sito non usa la chiave anon
 * (nessun accesso diretto a Supabase dal browser).
 */
export function supabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secretKey) {
    throw new Error("Supabase non configurato: impostare NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY.");
  }

  return createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
