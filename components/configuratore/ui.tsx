"use client";

// Small shared field primitives for the wizard steps, matching the styling
// established in the earlier steps. Kept lightweight (no state of their own).

import { useId, type ReactNode } from "react";
import { PROVINCE, provinciaValida } from "@/lib/validazione";
import { LIMITI } from "@/lib/limiti";

export function StepHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <header className="mx-auto max-w-xl text-center">
      <h2 className="font-display text-3xl font-bold uppercase tracking-[0.02em] text-primary md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-avorio/70">{sub}</p>
    </header>
  );
}

export function Legend({ children }: { children: ReactNode }) {
  return (
    <legend className="mb-3 text-[11px] uppercase tracking-[0.2em] text-avorio/50">{children}</legend>
  );
}

/**
 * Single option button. `variant`:
 *  - "radio" → circle indicator (single-select)
 *  - "check" → square indicator (multi-select)
 */
export function OptionButton({
  label,
  desc,
  selected,
  onClick,
  variant = "radio",
}: {
  label: string;
  desc?: string;
  selected: boolean;
  onClick: () => void;
  variant?: "radio" | "check";
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={[
        "flex min-h-[44px] items-center gap-3 rounded-xl border-[1.5px] bg-white/[0.04] px-4 py-3 text-left transition-colors",
        selected ? "border-primary" : "border-avorio/[0.14] hover:border-primary/60",
      ].join(" ")}
    >
      <span
        className={[
          "flex h-4 w-4 flex-none items-center justify-center border-[1.5px]",
          variant === "radio" ? "rounded-full" : "rounded",
          selected ? "border-primary" : "border-avorio/35",
        ].join(" ")}
        aria-hidden="true"
      >
        {selected &&
          (variant === "radio" ? (
            <span className="h-2 w-2 rounded-full bg-primary" />
          ) : (
            <span className="text-[11px] font-bold leading-none text-primary-on-dark">✓</span>
          ))}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-avorio">{label}</span>
        {desc && <span className="mt-0.5 block text-[12px] text-avorio/55">{desc}</span>}
      </span>
    </button>
  );
}

export function TextField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
  error,
  autoComplete,
  onBlur,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  /** Messaggio d'errore da mostrare sotto il campo (aria-invalid). */
  error?: string;
  autoComplete?: string;
  onBlur?: () => void;
}) {
  const errId = useId();
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-avorio/60">
        {label}
        {required && <span className="text-primary-on-dark"> *</span>}
      </span>
      <input
        type={type}
        value={value}
        maxLength={LIMITI.messaggio}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
        className={`w-full rounded-xl border-[1.5px] bg-white/[0.04] px-4 py-3 text-avorio outline-none transition-colors placeholder:text-avorio/30 focus:border-primary ${
          error ? "border-primary-on-dark" : "border-avorio/20"
        }`}
      />
      {error && (
        <span id={errId} role="alert" className="mt-1.5 block text-xs text-primary-on-dark">
          {error}
        </span>
      )}
    </label>
  );
}

/** Provincia come elenco delle sigle reali (niente testo libero). */
export function ProvinciaField({
  value,
  onChange,
  required,
  label = "Provincia",
}: {
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  label?: string;
}) {
  const known = !value || provinciaValida(value);
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-avorio/60">
        {label}
        {required && <span className="text-primary-on-dark"> *</span>}
      </span>
      <select
        value={known ? value.toUpperCase() : ""}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-xl border-[1.5px] border-avorio/20 bg-navy px-4 py-3 text-avorio outline-none transition-colors focus:border-primary"
      >
        <option value="">Seleziona…</option>
        {PROVINCE.map((p) => (
          <option key={p.sigla} value={p.sigla}>
            {p.sigla} — {p.nome}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-avorio/60">{label}</span>
      <textarea
        value={value}
        maxLength={LIMITI.messaggio}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full rounded-xl border-[1.5px] border-avorio/20 bg-white/[0.04] px-4 py-3 text-avorio outline-none transition-colors placeholder:text-avorio/30 focus:border-primary"
      />
    </label>
  );
}

export function CheckboxRow({
  label,
  checked,
  onChange,
  required,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  required?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 flex-none accent-primary"
      />
      <span className="text-sm text-avorio">
        {label}
        {required && <span className="text-primary-on-dark"> *</span>}
      </span>
    </label>
  );
}
