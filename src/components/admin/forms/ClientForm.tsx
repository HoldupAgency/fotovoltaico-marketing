"use client";

import { useState } from "react";
import { Checkbox, FIELD_INPUT, FIELD_LABEL, Hint, TextField } from "@/components/admin/fields";
import { LangField } from "@/components/admin/fields-i18n";
import ImageField from "@/components/admin/ImageField";
import { saveClient } from "@/lib/admin/actions/solar-actions";
import { slugify } from "@/lib/admin/slug";
import type { ClientRow } from "@/lib/solar/types";
import { imageUrl } from "@/lib/supabase/storage";
import FormShell from "./FormShell";

export default function ClientForm({ client, cancelHref }: { client?: ClientRow; cancelHref: string }) {
  const [name, setName] = useState(client?.name ?? "");
  // Lo slug segue il nome finché non viene modificato a mano (e non cambia da solo per un cliente già online).
  const [slug, setSlug] = useState(client?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(client));
  const shownSlug = slugTouched ? slug : slugify(name);

  return (
    <FormShell action={saveClient} id={client?.id} submitLabel={client ? "Salva" : "Aggiungi cliente"} cancelHref={cancelHref}>
      <label className="block">
        <span className={FIELD_LABEL}>Nome del brand *</span>
        <input name="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} placeholder="Prima Soluzioni" className={FIELD_INPUT} />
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
          placeholder="prima-soluzioni"
          className={FIELD_INPUT}
        />
        <Hint>
          La pagina sarà /it/clienti/<b>{shownSlug || "…"}</b>. Solo minuscole, numeri e trattini.
          {client && " Cambiandolo, i vecchi link al cliente smettono di funzionare."}
        </Hint>
      </label>

      <ImageField
        label="Logo"
        name="logo"
        folder="logos"
        fit="contain"
        aspect="aspect-[3/2]"
        defaultUrl={imageUrl(client?.logo_path)}
        defaultPath={client?.logo_path}
        hint="Meglio un PNG con sfondo trasparente e logo chiaro: il sito è scuro. Senza logo il sito mostra il nome scritto."
      />

      <LangField label="Settore" name="sector" it={client?.sector_it} en={client?.sector_en} placeholder="Fotovoltaico" />
      <LangField
        label="Descrizione breve"
        name="description"
        it={client?.description_it}
        en={client?.description_en}
        multiline
        placeholder="Oltre 2 milioni di euro generati dalle campagne."
        hint="Facoltativa. Compare sotto il nome nella griglia clienti e nella pagina del cliente."
      />
      <TextField label="Sito del cliente" name="website" type="url" defaultValue={client?.website} placeholder="https://…" hint="Facoltativo. Mostra il link “Visita il sito” nella pagina del cliente." />
      <Checkbox
        label="Pubblicato"
        name="is_published"
        defaultChecked={client?.is_published ?? true}
        hint="Togli la spunta per nasconderlo dal sito insieme ai suoi lavori, video e case study."
      />
    </FormShell>
  );
}
