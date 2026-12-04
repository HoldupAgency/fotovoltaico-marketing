"use client";

import { Checkbox, TextField } from "@/components/admin/fields";
import { LangField, LangLines } from "@/components/admin/fields-i18n";
import ImageField from "@/components/admin/ImageField";
import { saveWork } from "@/lib/admin/actions/solar-actions";
import type { WorkRow } from "@/lib/solar/types";
import { imageUrl } from "@/lib/supabase/storage";
import ClientSelect, { type ClientOption } from "./ClientSelect";
import FormShell from "./FormShell";

type Service = { it?: string; en?: string };

export default function WorkForm({ work, clients, clientId, cancelHref }: { work?: WorkRow; clients: ClientOption[]; clientId?: string; cancelHref: string }) {
  const services = (Array.isArray(work?.services) ? work.services : []) as Service[];

  return (
    <FormShell action={saveWork} id={work?.id} submitLabel={work ? "Salva" : "Aggiungi lavoro"} cancelHref={cancelHref}>
      <ClientSelect clients={clients} defaultValue={work?.client_id ?? clientId} />
      <LangField label="Titolo" name="title" it={work?.title_it} en={work?.title_en} required placeholder="Campagne, video e setter" />
      <ImageField
        label="Immagine di copertina"
        name="image"
        folder="works"
        aspect="aspect-[16/10]"
        defaultUrl={imageUrl(work?.image_path)}
        defaultPath={work?.image_path}
        hint="Facoltativa. Senza immagine la card mostra il nome del cliente su sfondo arancio. Formato orizzontale."
      />
      <LangLines label="Servizi" name="services" it={services.map((s) => s.it ?? "")} en={services.map((s) => s.en ?? "")} />
      <LangField
        label="Cosa abbiamo fatto"
        name="description"
        it={work?.description_it}
        en={work?.description_en}
        multiline
        hint="Due o tre righe. I testi tra [parentesi quadre] non vengono mostrati: sono segnaposto."
      />
      <LangField label="Risultato" name="result" it={work?.result_it} en={work?.result_en} placeholder="2M€+ generati" hint="Breve, in arancione sulla card." />
      <TextField
        label="Video (facoltativo)"
        name="video_url"
        type="url"
        defaultValue={work?.video_url}
        placeholder="https://www.youtube.com/watch?v=… · vimeo.com/… · iframe.mediadelivery.net/…"
        hint="Link YouTube, Vimeo o Bunny Stream. I video non si caricano sul server."
      />
      <Checkbox label="Pubblicato" name="is_published" defaultChecked={work?.is_published ?? true} hint="Togli la spunta per tenerlo qui senza mostrarlo sul sito." />
    </FormShell>
  );
}
