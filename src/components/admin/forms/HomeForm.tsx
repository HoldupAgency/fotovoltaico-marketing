"use client";

import { useActionState, useRef } from "react";
import { SubmitButton } from "@/components/admin/buttons";
import { FIELD_INPUT, Hint } from "@/components/admin/fields";
import FormStatus from "@/components/admin/FormStatus";
import VideoUploadField from "@/components/admin/VideoUploadField";
import { UnsavedBadge, useUnsavedChanges } from "@/components/admin/useUnsavedChanges";
import { saveSettings } from "@/lib/admin/actions/solar-actions";
import type { ActionState } from "@/lib/admin/form";
import type { SettingsRow } from "@/lib/solar/types";

type Stat = { value?: number; suffix?: string; it?: string; en?: string };
const MAX_STATS = 4;
const CELL_INPUT = "rounded-lg border border-transparent bg-transparent px-2 py-1 outline-none transition-colors hover:border-background/15 focus:border-accent";

// Showreel e numeri della home, disposti come sul sito: la card verticale e la griglia dei numeri.
// Ogni cella si modifica direttamente: cifra, suffisso arancione, descrizione IT e EN.
export default function HomeForm({ settings }: { settings: SettingsRow | null }) {
  const [state, action] = useActionState<ActionState, FormData>(saveSettings, {});
  const formRef = useRef<HTMLFormElement>(null);
  const dirty = useUnsavedChanges(formRef);
  const stats = (Array.isArray(settings?.stats) ? settings.stats : []) as Stat[];

  return (
    <form ref={formRef} action={action} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Showreel */}
        <section className="border-s-line bg-s-surface rounded-[20px] border p-5 md:p-6 lg:col-span-5">
          <div className="font-s-mono text-s-muted flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase">
            <i className="s-pill-dot" aria-hidden /> Showreel
          </div>
          <div className="mt-5">
            <VideoUploadField
              label="Video caricato"
              name="showreel"
              folder="showreel"
              defaultPath={settings?.showreel_path}
              defaultPosterPath={settings?.showreel_poster_path}
              hint="Ha la precedenza sul link. Compresso nel browser (720p, sotto 45 MB): sul sito parte muto in loop solo quando è visibile."
            />
          </div>
          <label className="mt-5 block">
            <span className="font-s-mono text-s-muted block text-[11px] tracking-[0.14em] uppercase">Oppure link YouTube, Vimeo o Bunny</span>
            <input name="showreel_url" type="url" defaultValue={settings?.showreel_url} placeholder="https://www.youtube.com/shorts/…" className={FIELD_INPUT} />
          </label>
          <Hint>La card verticale in alto a destra nella home. Senza video né link la card mostra il segnaposto arancio, come le altre sezioni.</Hint>
        </section>

        {/* Numeri */}
        <section className="lg:col-span-7">
          <div className="font-s-mono text-s-muted mb-3 flex items-center gap-3 text-[11px] tracking-[0.14em] uppercase">
            <span className="s-bar" aria-hidden /> I numeri · “Risultati, non like.”
          </div>
          <div className="border-s-line bg-s-line grid grid-cols-1 gap-px overflow-hidden rounded-[20px] border sm:grid-cols-2">
            {Array.from({ length: MAX_STATS }, (_, index) => (
              <div key={index} className="bg-foreground flex min-h-[220px] flex-col justify-between gap-4 p-5">
                <span className="font-s-mono text-s-muted text-[11px]">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <div className="font-s-display flex items-baseline text-[56px] leading-none font-semibold tracking-[-0.05em]">
                    <input
                      name={`stat_value_${index}`}
                      inputMode="decimal"
                      defaultValue={stats[index]?.value ?? ""}
                      placeholder="0"
                      aria-label={`Numero ${index + 1}: cifra`}
                      className={`${CELL_INPUT} text-background placeholder:text-background/15 w-[3.4ch]`}
                    />
                    <input
                      name={`stat_suffix_${index}`}
                      defaultValue={stats[index]?.suffix ?? ""}
                      placeholder="+"
                      aria-label={`Numero ${index + 1}: suffisso`}
                      className={`${CELL_INPUT} text-accent placeholder:text-accent/30 w-[4ch] text-[0.55em]`}
                    />
                  </div>
                  <input
                    name={`stat_it_${index}`}
                    defaultValue={stats[index]?.it ?? ""}
                    placeholder="Descrizione (italiano)"
                    aria-label={`Numero ${index + 1}: descrizione italiano`}
                    className={`${CELL_INPUT} text-background/80 placeholder:text-background/25 mt-2 w-full text-[15px]`}
                  />
                  <input
                    name={`stat_en_${index}`}
                    defaultValue={stats[index]?.en ?? ""}
                    placeholder="Description (English)"
                    aria-label={`Numero ${index + 1}: descrizione inglese`}
                    className={`${CELL_INPUT} text-background/50 placeholder:text-background/20 w-full text-[14px]`}
                  />
                </div>
              </div>
            ))}
          </div>
          <Hint>Clicca su cifra o testo per modificarli. Sul sito la cifra si anima da 0 e il suffisso (+, M€+, %) è arancione. Una cella vuota non compare.</Hint>
        </section>
      </div>

      <div className="border-s-line bg-foreground/90 sticky bottom-4 z-20 flex w-max max-w-full flex-wrap items-center gap-4 rounded-full border py-2 pr-2 pl-2 backdrop-blur">
        <SubmitButton>Salva showreel e numeri</SubmitButton>
        <FormStatus state={state} />
        <UnsavedBadge dirty={dirty} />
      </div>
    </form>
  );
}
