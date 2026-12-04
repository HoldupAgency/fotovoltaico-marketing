"use client";

import { useState } from "react";
import { Checkbox, FIELD_INPUT, FIELD_LABEL, Hint, TextField } from "@/components/admin/fields";
import { LangField, LangLines } from "@/components/admin/fields-i18n";
import { saveCaseStudy } from "@/lib/admin/actions/solar-actions";
import { slugify } from "@/lib/admin/slug";
import type { CaseStudyRow } from "@/lib/solar/types";
import ClientSelect, { type ClientOption } from "./ClientSelect";
import FormShell from "./FormShell";

export interface VideoOption {
  id: string;
  label: string;
  clientId: string;
}

type Entry = { value?: string; it?: string; en?: string };
const MAX_RESULTS = 6;

export default function CaseForm({ cs, clients, videos, cancelHref }: { cs?: CaseStudyRow; clients: ClientOption[]; videos: VideoOption[]; cancelHref: string }) {
  const [title, setTitle] = useState(cs?.title ?? "");
  const [slug, setSlug] = useState(cs?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(cs));
  const shownSlug = slugTouched ? slug : slugify(title);
  const [clientId, setClientId] = useState(cs?.client_id ?? "");

  const actions = (Array.isArray(cs?.actions) ? cs.actions : []) as Entry[];
  const results = (Array.isArray(cs?.results) ? cs.results : []) as Entry[];
  const chosen = new Set(cs?.video_ids ?? []);
  // Prima i video del cliente scelto, poi gli altri.
  const sortedVideos = [...videos].sort((a, b) => Number(b.clientId === clientId) - Number(a.clientId === clientId));

  return (
    <FormShell action={saveCaseStudy} id={cs?.id} submitLabel={cs ? "Salva" : "Aggiungi case study"} cancelHref={cancelHref}>
      <ClientSelect clients={clients} defaultValue={cs?.client_id} onChange={setClientId} />

      <label className="block">
        <span className={FIELD_LABEL}>Titolo *</span>
        <input name="title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={80} placeholder="Prima Soluzioni" className={FIELD_INPUT} />
      </label>
      <label className="block">
        <span className={FIELD_LABEL}>Indirizzo della pagina (slug)</span>
        <input
          name="slug"
          value={shownSlug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value.toLowerCase());
          }}
          maxLength={60}
          className={FIELD_INPUT}
        />
        <Hint>
          La pagina sarà /it/case-study/<b>{shownSlug || "…"}</b>.{cs && " Cambiandolo, i vecchi link smettono di funzionare."}
        </Hint>
      </label>

      <LangField label="Settore" name="sector" it={cs?.sector_it} en={cs?.sector_en} placeholder="Fotovoltaico" />
      <LangField label="Sottotitolo" name="subtitle" it={cs?.subtitle_it} en={cs?.subtitle_en} multiline hint="Una o due frasi sotto il titolo." />

      <fieldset className="border-s-line rounded-[20px] border p-5">
        <legend className={`${FIELD_LABEL} px-2`}>Numero in evidenza</legend>
        <div className="grid gap-4 md:grid-cols-[160px_1fr]">
          <TextField label="Numero" name="highlight_value" defaultValue={cs?.highlight_value} placeholder="2M€+" hint="Max 16 caratteri." />
          <LangField label="Cosa misura" name="highlight_label" it={cs?.highlight_label_it} en={cs?.highlight_label_en} placeholder="Generati dalle campagne" />
        </div>
      </fieldset>

      <LangField label="01 · Situazione iniziale" name="situation" it={cs?.situation_it} en={cs?.situation_en} multiline rows={4} hint="Da dove partiva il cliente: fatturato, commerciali, come arrivavano i contatti." />
      <LangLines label="02 · Cosa abbiamo fatto" name="actions" it={actions.map((a) => a.it ?? "")} en={actions.map((a) => a.en ?? "")} />

      <fieldset className="border-s-line rounded-[20px] border p-5">
        <legend className={`${FIELD_LABEL} px-2`}>03 · Risultati</legend>
        <div className="space-y-3">
          {Array.from({ length: MAX_RESULTS }, (_, index) => (
            <div key={index} className="grid gap-2 md:grid-cols-[120px_1fr_1fr]">
              <input name={`result_value_${index}`} defaultValue={results[index]?.value} placeholder="1.200" aria-label={`Risultato ${index + 1}: numero`} className={FIELD_INPUT} />
              <input name={`result_it_${index}`} defaultValue={results[index]?.it} placeholder="Lead generati" aria-label={`Risultato ${index + 1}: descrizione italiano`} className={FIELD_INPUT} />
              <input name={`result_en_${index}`} defaultValue={results[index]?.en} placeholder="Leads generated" aria-label={`Risultato ${index + 1}: descrizione inglese`} className={FIELD_INPUT} />
            </div>
          ))}
        </div>
        <Hint>Numero · descrizione italiano · descrizione inglese. Le righe vuote vengono ignorate; ne bastano due o quattro.</Hint>
      </fieldset>

      <LangField label="Citazione del cliente" name="quote" it={cs?.quote_it} en={cs?.quote_en} multiline hint="Facoltativa. Vuota: il blocco citazione non compare." />
      <TextField label="Autore della citazione" name="quote_author" defaultValue={cs?.quote_author} placeholder="Nome Cognome, Azienda" />

      <fieldset>
        <legend className={FIELD_LABEL}>Video della campagna</legend>
        {sortedVideos.length ? (
          <div className="border-s-line mt-3 grid max-h-72 gap-1 overflow-y-auto rounded-2xl border p-2 sm:grid-cols-2">
            {sortedVideos.map((video) => (
              <label key={video.id} className="hover:bg-s-surface-2 flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-[14px]">
                <input type="checkbox" name="video_ids" value={video.id} defaultChecked={chosen.has(video.id)} className="size-4 accent-accent" />
                <span className={video.clientId === clientId ? "" : "text-background/50"}>{video.label}</span>
              </label>
            ))}
          </div>
        ) : (
          <Hint>Nessun video ancora: aggiungili dalla sezione Video.</Hint>
        )}
        <Hint>Compaiono in fondo al case study, nell’ordine dell’elenco video.</Hint>
      </fieldset>

      <Checkbox label="Pubblicato" name="is_published" defaultChecked={cs?.is_published ?? true} hint="Togli la spunta per tenerlo qui senza mostrarlo sul sito." />
    </FormShell>
  );
}
