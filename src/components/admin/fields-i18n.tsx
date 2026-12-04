import type { ReactNode } from "react";
import { FIELD_INPUT, FIELD_LABEL, Hint } from "@/components/admin/fields";

interface LangFieldProps {
  label: string;
  // Invia <name>_it e <name>_en.
  name: string;
  it?: string;
  en?: string;
  required?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  multiline?: boolean;
  rows?: number;
}

// Testo in due lingue affiancate. L'inglese è facoltativo: se resta vuoto il sito in inglese mostra l'italiano.
export function LangField({ label, name, it, en, required, placeholder, hint, multiline, rows = 3 }: LangFieldProps) {
  const input = (lang: "it" | "en", value?: string) =>
    multiline ? (
      <textarea name={`${name}_${lang}`} defaultValue={value} rows={rows} required={lang === "it" && required} placeholder={lang === "it" ? placeholder : undefined} className={`${FIELD_INPUT} resize-y`} />
    ) : (
      <input name={`${name}_${lang}`} defaultValue={value} required={lang === "it" && required} placeholder={lang === "it" ? placeholder : undefined} className={FIELD_INPUT} />
    );

  return (
    <fieldset>
      <legend className={FIELD_LABEL}>
        {label}
        {required && <span className="text-accent"> *</span>}
      </legend>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="font-s-mono text-accent text-[10px] tracking-[0.14em] uppercase">IT · Italiano</span>
          {input("it", it)}
        </label>
        <label className="block">
          <span className="font-s-mono text-background/40 text-[10px] tracking-[0.14em] uppercase">EN · English</span>
          {input("en", en)}
        </label>
      </div>
      {hint && <Hint>{hint}</Hint>}
    </fieldset>
  );
}

// Elenchi una voce per riga: la riga N in inglese traduce la riga N in italiano.
export function LangLines({ label, name, it = [], en = [], hint }: { label: string; name: string; it?: string[]; en?: string[]; hint?: ReactNode }) {
  return (
    <LangField
      label={label}
      name={name}
      it={it.join("\n")}
      en={en.join("\n")}
      multiline
      rows={Math.max(4, it.length + 1)}
      hint={hint ?? "Una voce per riga. La riga in inglese traduce quella in italiano alla stessa altezza."}
    />
  );
}
