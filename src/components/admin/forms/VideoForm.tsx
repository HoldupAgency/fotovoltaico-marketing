"use client";

import { useState } from "react";
import { Checkbox, FIELD_LABEL, TextField } from "@/components/admin/fields";
import { LangField } from "@/components/admin/fields-i18n";
import ImageField from "@/components/admin/ImageField";
import VideoUploadField from "@/components/admin/VideoUploadField";
import { saveVideo } from "@/lib/admin/actions/solar-actions";
import { CATEGORY_LABEL } from "@/lib/solar/labels";
import { VIDEO_CATEGORIES, type VideoCategory, type VideoRow } from "@/lib/solar/types";
import { imageUrl } from "@/lib/supabase/storage";
import ClientSelect, { type ClientOption } from "./ClientSelect";
import FormShell from "./FormShell";


export default function VideoForm({ video, clients, clientId, cancelHref }: { video?: VideoRow; clients: ClientOption[]; clientId?: string; cancelHref: string }) {
  const [category, setCategory] = useState<VideoCategory>(video?.category ?? "ads");
  const [hasFile, setHasFile] = useState(Boolean(video?.video_path));

  return (
    <FormShell action={saveVideo} id={video?.id} submitLabel={video ? "Salva" : "Aggiungi video"} cancelHref={cancelHref}>
      <ClientSelect clients={clients} defaultValue={video?.client_id ?? clientId} />

      <fieldset>
        <legend className={FIELD_LABEL}>Tipo di video *</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {VIDEO_CATEGORIES.map((value) => (
            <label
              key={value}
              className={`cursor-pointer rounded-2xl border px-4 py-3 transition-colors ${category === value ? "border-accent bg-accent/10" : "border-s-line hover:border-background/40"}`}
            >
              <input type="radio" name="category" value={value} checked={category === value} onChange={() => setCategory(value)} className="sr-only" />
              <span className="block text-[15px] font-medium">{CATEGORY_LABEL[value].label}</span>
              <span className="mt-1 block text-[13px] leading-snug text-background/50">{CATEGORY_LABEL[value].hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <VideoUploadField
        label="Video"
        name="file"
        folder="reels"
        defaultPath={video?.video_path}
        defaultPosterPath={video?.poster_path}
        onChange={setHasFile}
      />
      <TextField
        label={hasFile ? "Link esterno (non usato: c’è un video caricato)" : "Oppure: link YouTube, Vimeo o Bunny"}
        name="url"
        type="url"
        defaultValue={video?.url}
        placeholder="https://www.youtube.com/shorts/… · vimeo.com/… · iframe.mediadelivery.net/…"
        hint="Se carichi un video, sul sito si usa quello. Senza video né link la card mostra “Video in arrivo”."
      />
      <ImageField
        label="Copertina personalizzata"
        name="cover"
        folder="covers"
        aspect="aspect-[9/16]"
        defaultUrl={imageUrl(video?.cover_path)}
        defaultPath={video?.cover_path}
        hint="Facoltativa: se carichi un video, la copertina è un suo fotogramma. Carica qui un’immagine 9:16 per sceglierne una tua."
      />
      <LangField label="Titolo" name="title" it={video?.title_it} en={video?.title_en} hint="Facoltativo. Vuoto: il sito scrive “tipo · cliente”, es. “Ads · EcoFlow”." />
      <Checkbox label="Pubblicato" name="is_published" defaultChecked={video?.is_published ?? true} hint="Togli la spunta per tenerlo qui senza mostrarlo sul sito." />
    </FormShell>
  );
}
