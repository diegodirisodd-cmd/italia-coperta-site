"use client";

import { useEffect, useMemo, useState } from "react";
import {
  INTERVENTI,
  SEDI,
  FASCE,
  buildGiorni,
  labelIntervento,
  labelSede,
  labelFascia,
  type Giorno,
} from "@/lib/riparazione";
import { waLink } from "@/lib/site";
import { Turnstile } from "@/components/Turnstile";
import { LIMITI } from "@/lib/limiti";
import { telefonoValido } from "@/lib/validazione";

const chip = (active: boolean, disabled = false) =>
  [
    "rounded-full border-[1.5px] px-4 py-2.5 text-[13px] font-medium transition-colors",
    disabled
      ? "cursor-not-allowed border-avorio/10 text-avorio/30"
      : active
        ? "border-primary bg-primary/[0.16] text-primary-light"
        : "border-avorio/20 bg-white/[0.04] text-avorio/80 hover:border-primary/60",
  ].join(" ");

export function Prenotazione() {
  const [intervento, setIntervento] = useState(INTERVENTI[0].id);
  const [sede, setSede] = useState<string>(SEDI[0].id);
  const [giornoIso, setGiornoIso] = useState("");
  const [fascia, setFascia] = useState("");
  const [nome, setNome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [error, setError] = useState("");
  const [reference, setReference] = useState<string | null>(null);

  // Generate the calendar only on the client, so statically-served HTML never
  // freezes build-day dates and there's no SSR/timezone hydration mismatch.
  const [giorni, setGiorni] = useState<Giorno[]>([]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la data di oggi va presa nel browser, non al momento della build
    setGiorni(buildGiorni(new Date(), 6));
  }, []);

  const canBook = Boolean(giornoIso && fascia && nome.trim() && telefonoValido(telefono));

  const waText = useMemo(
    () =>
      `Ciao Di Riso Teloni, vorrei prenotare una riparazione: ${labelIntervento(intervento)}, sede ${labelSede(sede)}.`,
    [intervento, sede],
  );

  async function book() {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/prenotazione", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intervento, sede, giorno: giornoIso, fascia, nome, telefono, turnstileToken }),
      });
      if (!res.ok) throw new Error("Prenotazione non riuscita");
      const json = (await res.json()) as { reference: string };
      setReference(json.reference);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Errore imprevisto");
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    const giorno = giorni.find((g) => g.iso === giornoIso);
    return (
      <div className="rounded-xl border border-primary/25 bg-navy p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-3xl font-bold text-white">
          ✓
        </div>
        <h3 className="mt-5 font-display text-2xl font-bold uppercase text-avorio">Richiesta inviata</h3>
        <p className="mt-2 text-avorio/75">Ti richiamiamo per confermare l&apos;appuntamento.</p>
        <p className="mt-1 text-sm text-avorio/50">
          Riferimento: <span className="text-primary-on-dark">{reference}</span>
        </p>
        <div className="mx-auto mt-6 max-w-sm overflow-hidden rounded-lg border border-avorio/12 text-left">
          <Row k="Intervento" v={labelIntervento(intervento)} />
          <Row k="Sede" v={labelSede(sede)} />
          <Row k="Giorno" v={giorno ? `${giorno.dow} ${giorno.day}` : giornoIso} />
          <Row k="Fascia" v={labelFascia(fascia)} last />
        </div>
        <button
          onClick={() => setReference(null)}
          className="mt-6 rounded-md border-[1.5px] border-avorio/40 px-6 py-3 font-display text-[13px] font-semibold uppercase tracking-[0.05em] text-avorio"
        >
          Nuova prenotazione
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-primary/[0.28] bg-navy p-6 md:p-8">
      <h3 className="mb-6 font-display text-2xl font-semibold uppercase tracking-[0.03em] text-avorio">
        Prenota il tuo intervento
      </h3>

      <FieldLabel id="pr-intervento">Tipo di intervento</FieldLabel>
      <div role="group" aria-labelledby="pr-intervento" className="mb-6 flex flex-wrap gap-2">
        {INTERVENTI.map((i) => (
          <button key={i.id} type="button" aria-pressed={intervento === i.id} onClick={() => setIntervento(i.id)} className={chip(intervento === i.id)}>
            {i.label}
          </button>
        ))}
      </div>

      <FieldLabel id="pr-sede">Dove</FieldLabel>
      <div role="group" aria-labelledby="pr-sede" className={`${sede === "lombardia" ? "mb-2" : "mb-6"} flex flex-wrap gap-2`}>
        {SEDI.map((s) => (
          <button key={s.id} type="button" aria-pressed={sede === s.id} onClick={() => setSede(s.id)} className={chip(sede === s.id)}>
            {s.label}
          </button>
        ))}
      </div>

      {sede === "lombardia" && (
        <p className="mb-6 text-xs text-avorio/65">
          Nell&apos;Area Nord interveniamo presso di te: al telefono concordiamo dove si trova il mezzo.
        </p>
      )}
      <FieldLabel id="pr-giorno">Giorno</FieldLabel>
      <div role="group" aria-labelledby="pr-giorno" className="mb-6 flex flex-wrap gap-2">
        {giorni.length === 0 ? (
          <span className="py-2 text-sm text-avorio/55">Caricamento calendario…</span>
        ) : (
          giorni.map((g) => {
            const active = giornoIso === g.iso;
            return (
              <button
                key={g.iso}
                type="button"
                aria-pressed={active}
                aria-label={`${g.dow} ${g.day}`}
                onClick={() => setGiornoIso(g.iso)}
                className={`min-w-[58px] rounded-lg border-[1.5px] px-3.5 py-2.5 text-center transition-colors ${
                  active ? "border-primary bg-primary/[0.16] text-primary-light" : "border-avorio/20 bg-white/[0.04] text-avorio/80 hover:border-primary/60"
                }`}
              >
                <span className="block text-[10px] uppercase tracking-[0.1em] opacity-80">{g.dow}</span>
                <span className="block font-display text-lg font-semibold leading-tight">{g.day}</span>
              </button>
            );
          })
        )}
      </div>

      <FieldLabel id="pr-fascia">Fascia oraria preferita{giornoIso ? "" : " (scegli prima il giorno)"}</FieldLabel>
      <div role="group" aria-labelledby="pr-fascia" className="mb-2 flex flex-wrap gap-2">
        {FASCE.map((f) => {
          const disabled = !giornoIso;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={fascia === f.id}
              onClick={() => !disabled && setFascia(f.id)}
              disabled={disabled}
              className={chip(fascia === f.id, disabled)}
            >
              {f.label}
            </button>
          );
        })}
      </div>
      <p className="mb-6 text-xs text-avorio/55">Ti richiamiamo per confermare giorno e orario.</p>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <FieldLabel>Nome *</FieldLabel>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={LIMITI.nome}
            className="w-full rounded-xl border-[1.5px] border-avorio/20 bg-white/[0.04] px-4 py-3 text-avorio outline-none focus:border-primary"
          />
        </label>
        <label className="block">
          <FieldLabel>Telefono *</FieldLabel>
          <input
            type="tel"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            maxLength={LIMITI.telefono}
            className="w-full rounded-xl border-[1.5px] border-avorio/20 bg-white/[0.04] px-4 py-3 text-avorio outline-none focus:border-primary"
          />
        </label>
      </div>

      <Turnstile onToken={setTurnstileToken} action="prenotazione" />

      {error && <p role="alert" className="mb-4 text-sm text-red-300">{error}</p>}

      <button
        onClick={book}
        disabled={!canBook || submitting}
        className="w-full rounded-full bg-primary px-6 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white disabled:cursor-not-allowed disabled:bg-primary/25 disabled:text-avorio/40"
      >
        {submitting ? "Invio in corso…" : canBook ? "Prenota intervento" : "Scegli giorno, fascia e dati"}
      </button>

      <a
        href={waLink(waText)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 block rounded-md border-[1.5px] border-primary/50 px-6 py-3.5 text-center font-display text-[14px] font-semibold uppercase tracking-[0.05em] text-primary-on-dark no-underline"
      >
        Oppure scrivici su WhatsApp
      </a>
    </div>
  );
}

function FieldLabel({ children, id }: { children: React.ReactNode; id?: string }) {
  return <span id={id} className="mb-2.5 block text-xs uppercase tracking-[0.14em] text-avorio/60">{children}</span>;
}

function Row({ k, v, last }: { k: string; v: string; last?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 px-4 py-3 ${last ? "" : "border-b border-avorio/10"}`}>
      <span className="text-xs uppercase tracking-[0.1em] text-avorio/55">{k}</span>
      <span className="text-sm font-semibold text-avorio">{v}</span>
    </div>
  );
}
