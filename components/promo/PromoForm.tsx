"use client";

import { useState } from "react";
import { Turnstile } from "@/components/Turnstile";
import { LIMITI } from "@/lib/limiti";
import { emailValida, telefonoValido } from "@/lib/validazione";
import { PROMO_CAMPANIA as P, euroIntero } from "@/lib/promo";

type Form = { nome: string; azienda: string; telefono: string; email: string; comune: string; note: string };
const EMPTY: Form = { nome: "", azienda: "", telefono: "", email: "", comune: "", note: "" };

/**
 * Prenotazione posto promo. Usa /api/contatto (tipo "preventivo"): stessa
 * tabella `richieste`, stesso rate limit e Turnstile delle altre form.
 * Il settore "Promo Tetto + Laterali Campania" la rende filtrabile nel CRM.
 */
export function PromoForm() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");

  const set = (k: keyof Form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const valid =
    form.nome.trim() && form.azienda.trim() && form.comune.trim() && emailValida(form.email) && telefonoValido(form.telefono);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const messaggio = [
      `Prenotazione ${P.nome}: tetto + laterali per ${P.mezzo} con logo Di Riso Teloni sulle fiancate, ${euroIntero(P.prezzo)} + IVA, pagamento anticipato, consegna entro ${P.giorniConsegna} giorni dal rilievo misure.`,
      `Comune sede/mezzo: ${form.comune.trim()}`,
      form.note.trim() ? `Note: ${form.note.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      const res = await fetch("/api/contatto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: "preventivo",
          nome: form.nome,
          azienda: form.azienda,
          email: form.email,
          telefono: form.telefono,
          settore: P.nome,
          messaggio,
          turnstileToken,
        }),
      });
      if (!res.ok) throw new Error("Invio non riuscito, riprova o scrivici su WhatsApp");
      const json = (await res.json()) as { reference: string };
      setReference(json.reference);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore imprevisto");
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-xl border border-primary/25 bg-navy p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-3xl font-bold text-white">
          ✓
        </div>
        <h3 className="mt-5 font-display text-2xl font-bold uppercase text-avorio">Richiesta ricevuta</h3>
        <p className="mt-2 text-avorio/75">
          Ti chiamiamo per fissare il rilievo misure. Il posto è confermato con il pagamento anticipato.
        </p>
        <p className="mt-1 text-sm text-avorio/50">
          Riferimento: <span className="text-primary-on-dark">{reference}</span>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-primary/[0.28] bg-navy p-6 md:p-8">
      <h3 className="mb-6 font-display text-2xl font-semibold uppercase tracking-[0.03em] text-avorio">
        Prenota il tuo posto
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nome e cognome *" maxLength={LIMITI.nome} value={form.nome} onChange={(v) => set("nome", v)} />
        <Field label="Azienda di trasporto *" maxLength={LIMITI.azienda} value={form.azienda} onChange={(v) => set("azienda", v)} />
        <Field label="Telefono *" type="tel" maxLength={LIMITI.telefono} value={form.telefono} onChange={(v) => set("telefono", v)} />
        <Field label="Email *" type="email" maxLength={LIMITI.email} value={form.email} onChange={(v) => set("email", v)} />
      </div>
      <div className="mt-4">
        <Field
          label="Comune dove si trova il bilico (Campania) *"
          maxLength={LIMITI.zona}
          value={form.comune}
          onChange={(v) => set("comune", v)}
          placeholder="Es. Nola, Salerno, Caserta…"
        />
      </div>
      <label className="mt-4 block">
        <FieldLabel>Note (marca semirimorchio, colore telo…)</FieldLabel>
        <textarea
          value={form.note}
          onChange={(e) => set("note", e.target.value)}
          rows={3}
          maxLength={1000}
          className="w-full rounded-xl border-[1.5px] border-avorio/20 bg-white/[0.04] px-4 py-3 text-avorio placeholder:text-avorio/30 outline-none focus:border-primary"
        />
      </label>

      <Turnstile onToken={setTurnstileToken} action="contatto" />
      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

      <button
        type="submit"
        disabled={!valid || submitting}
        className="mt-6 w-full rounded-full bg-primary px-6 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-primary/25 disabled:text-avorio/40"
      >
        {submitting ? "Invio in corso…" : "Prenota il rilievo misure"}
      </button>
      <p className="mt-3 text-center text-xs text-avorio/55">
        Il rilievo è gratuito. Il posto si blocca solo con il pagamento anticipato.
      </p>
    </form>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <span className="mb-2 block text-xs uppercase tracking-[0.14em] text-avorio/60">{children}</span>;
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  maxLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxLength}
        placeholder={placeholder}
        className="w-full rounded-xl border-[1.5px] border-avorio/20 bg-white/[0.04] px-4 py-3 text-avorio placeholder:text-avorio/30 outline-none focus:border-primary"
      />
    </label>
  );
}
