import type { ReactNode } from "react";

const LABEL = "block font-s-mono text-[11px] tracking-[0.14em] text-s-muted uppercase";
const INPUT =
  "mt-2 block w-full rounded-xl border border-s-line bg-s-surface-2 px-4 py-3 text-[15px] text-background outline-none transition-colors placeholder:text-background/25 hover:border-background/25 focus:border-accent";

interface FieldProps {
  label: string;
  name: string;
  defaultValue?: string;
  hint?: ReactNode;
  required?: boolean;
  placeholder?: string;
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[13px] leading-snug text-background/45">{children}</p>;
}

export function TextField({ label, name, defaultValue, hint, required, placeholder, type = "text" }: FieldProps & { type?: "text" | "url" | "email" | "password" }) {
  return (
    <label className="block">
      <span className={LABEL}>
        {label}
        {required && <span className="text-accent"> *</span>}
      </span>
      <input name={name} type={type} defaultValue={defaultValue} required={required} placeholder={placeholder} className={INPUT} />
      {hint && <Hint>{hint}</Hint>}
    </label>
  );
}

export function TextArea({ label, name, defaultValue, hint, placeholder }: FieldProps) {
  return (
    <label className="block">
      <span className={LABEL}>{label}</span>
      <textarea name={name} defaultValue={defaultValue} rows={3} placeholder={placeholder} className={`${INPUT} resize-y`} />
      {hint && <Hint>{hint}</Hint>}
    </label>
  );
}

// Interruttore "Online sul sito": più chiaro di una checkbox per chi gestisce i contenuti.
export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6 rounded-2xl border border-s-line bg-s-surface-2 p-4">
      <span>
        <span className="block text-[15px] font-medium text-background">{label}</span>
        {hint && <Hint>{hint}</Hint>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input name={name} type="checkbox" defaultChecked={defaultChecked} className="peer sr-only" />
        <span className="h-7 w-12 rounded-full bg-background/15 transition-colors peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
        <span className="absolute top-1 left-1 size-5 rounded-full bg-background transition-transform peer-checked:translate-x-5 peer-checked:bg-foreground" />
      </span>
    </label>
  );
}

// Gruppo di campi con titolo, come una "card" del sito.
export function FieldGroup({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[20px] border border-s-line p-5 md:p-6">
      <h3 className="font-s-display text-[18px] font-semibold tracking-[-0.02em] text-background">{title}</h3>
      {hint && <Hint>{hint}</Hint>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export const FIELD_LABEL = LABEL;
export const FIELD_INPUT = INPUT;
