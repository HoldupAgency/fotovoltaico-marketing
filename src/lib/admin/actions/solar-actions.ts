"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import {
  type ActionState,
  friendlyError,
  GONE,
  isLink,
  isVideoUrl,
  localized,
  localizedLines,
  move,
  nextPosition,
  SLUG_PATTERN,
  slugify,
  text,
} from "@/lib/admin/form";
import { removeImages, removeVideos, sweepOrphanImages } from "@/lib/admin/images";
import { type AdminNotice, type AdminSection, adminHref } from "@/lib/admin/links";
import { publish } from "@/lib/admin/publish";
import { isTrashKind, TRASH_TABLE, type TrashKind } from "@/lib/admin/trash";
import { VIDEO_CATEGORIES, type VideoCategory } from "@/lib/solar/types";
import { type ImageFolder, isImagePath, isVideoPath, type VideoFolder } from "@/lib/supabase/storage";

/* ---------------------------------------------------------------- Helper */

// <name>_path dal form: vuoto, oppure un file caricato nel bucket "solar" nella cartella giusta.
function imageField(formData: FormData, name: string, folder: ImageFolder): string | null | "invalid" {
  const path = text(formData, `${name}_path`);
  if (!path) return null;
  return isImagePath(path, folder) ? path : "invalid";
}

// <name>_path e <name>_poster_path di VideoUploadField: vuoti, oppure un video nel bucket "solar-video" e il suo poster.
function videoField(formData: FormData, name: string, folder: VideoFolder): { video: string | null; poster: string | null } | "invalid" {
  const video = text(formData, `${name}_path`);
  const poster = text(formData, `${name}_poster_path`);
  if (!video) return { video: null, poster: null };
  if (!isVideoPath(video, folder) || (poster && !isImagePath(poster, "posters"))) return "invalid";
  return { video, poster: poster || null };
}

const published = (formData: FormData) => formData.get("is_published") === "on";

async function clientIsLive(supabase: SupabaseClient, clientId: string): Promise<boolean> {
  const { data } = await supabase.from("solar_clients").select("is_published").eq("id", clientId).is("deleted_at", null).maybeSingle();
  return Boolean(data?.is_published);
}

async function clientExists(supabase: SupabaseClient, clientId: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(clientId)) return false;
  const { data } = await supabase.from("solar_clients").select("id").eq("id", clientId).is("deleted_at", null).maybeSingle();
  return Boolean(data);
}

function notice(added: boolean, live: boolean): AdminNotice {
  return added ? (live ? "added" : "added-hidden") : live ? "saved" : "saved-hidden";
}

/**
 * Inserisce o aggiorna una riga e restituisce il suo id, oppure un messaggio d'errore.
 * Le righe nuove vanno in fondo al loro elenco.
 */
async function upsert(
  supabase: SupabaseClient,
  table: (typeof TRASH_TABLE)[TrashKind],
  id: string,
  fields: Record<string, unknown>,
  action: string,
): Promise<{ id: string } | { error: string }> {
  if (id) {
    const { data, error } = await supabase.from(table).update(fields).eq("id", id).is("deleted_at", null).select("id");
    if (error) return { error: friendlyError(error) };
    if (!data.length) return { error: GONE };
    return { id };
  }
  const { data, error } = await supabase
    .from(table)
    .insert({ ...fields, position: await nextPosition(supabase, table) })
    .select("id")
    .single();
  if (error || !data) return { error: friendlyError(error, action) };
  return { id: data.id as string };
}

// Una foto sostituita o rimossa va via subito; i resti di caricamenti non salvati se ne vanno con la pulizia.
async function replacedImage(supabase: SupabaseClient, table: string, column: string, id: string): Promise<string | null> {
  if (!id) return null;
  const { data } = await supabase.from(table).select(column).eq("id", id).maybeSingle<Record<string, string | null>>();
  return data?.[column] ?? null;
}

async function finish(supabase: SupabaseClient, oldImage: string | null, newImage: string | null) {
  if (oldImage && oldImage !== newImage) await removeImages(supabase, [oldImage]);
  after(() => sweepOrphanImages(supabase));
  await publish();
}

const SLUG_TAKEN = "Esiste già una pagina con questo indirizzo (slug). Scegline un altro.";

/* ---------------------------------------------------------------- Clienti */

export async function saveClient(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const name = text(formData, "name");
  if (!name) return { error: "Il nome del cliente è obbligatorio." };
  const slug = text(formData, "slug") || slugify(name);
  if (!SLUG_PATTERN.test(slug)) return { error: "L’indirizzo (slug) può avere solo lettere minuscole, numeri e trattini, es. prima-soluzioni." };
  const website = text(formData, "website");
  if (website && !isLink(website)) return { error: "Il sito deve essere un indirizzo completo (https://…)." };
  const logo = imageField(formData, "logo", "logos");
  if (logo === "invalid") return { error: "Carica di nuovo il logo." };

  const sector = localized(formData, "sector");
  const description = localized(formData, "description");
  const fields = {
    name,
    slug,
    sector_it: sector.it,
    sector_en: sector.en,
    description_it: description.it,
    description_en: description.en,
    logo_path: logo,
    website,
    is_published: published(formData),
  };

  const oldLogo = await replacedImage(supabase, "solar_clients", "logo_path", id);
  const saved = await upsert(supabase, "solar_clients", id, fields, "aggiungere il cliente");
  if ("error" in saved) return { error: saved.error.startsWith("Esiste già") ? SLUG_TAKEN : saved.error };
  await finish(supabase, oldLogo, logo);
  redirect(adminHref("clienti", {}, notice(!id, fields.is_published)));
}

/* ---------------------------------------------------------------- Lavori */

export async function saveWork(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const clientId = text(formData, "client_id");
  if (!(await clientExists(supabase, clientId))) return { error: "Scegli il cliente." };
  const title = localized(formData, "title");
  if (!title.it) return { error: "Il titolo in italiano è obbligatorio." };
  const videoUrl = text(formData, "video_url");
  if (!isVideoUrl(videoUrl)) return { error: "Il video deve essere un link YouTube, Vimeo o Bunny (https://…)." };
  const image = imageField(formData, "image", "works");
  if (image === "invalid") return { error: "Carica di nuovo l’immagine." };
  const services = localizedLines(formData, "services");
  if (services.length > 12) return { error: "Al massimo 12 servizi." };

  const description = localized(formData, "description");
  const result = localized(formData, "result");
  const fields = {
    client_id: clientId,
    title_it: title.it,
    title_en: title.en,
    services,
    image_path: image,
    video_url: videoUrl,
    description_it: description.it,
    description_en: description.en,
    result_it: result.it,
    result_en: result.en,
    is_published: published(formData),
  };

  const oldImage = await replacedImage(supabase, "solar_works", "image_path", id);
  const saved = await upsert(supabase, "solar_works", id, fields, "aggiungere il lavoro");
  if ("error" in saved) return saved;
  await finish(supabase, oldImage, image);
  const live = fields.is_published && (await clientIsLive(supabase, clientId));
  redirect(adminHref("lavori", {}, notice(!id, live)));
}

/* ---------------------------------------------------------------- Video */

export async function saveVideo(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const clientId = text(formData, "client_id");
  if (!(await clientExists(supabase, clientId))) return { error: "Scegli il cliente." };
  const category = text(formData, "category") as VideoCategory;
  if (!VIDEO_CATEGORIES.includes(category)) return { error: "Scegli il tipo di video." };
  const url = text(formData, "url");
  if (!isVideoUrl(url)) return { error: "Il link deve essere YouTube, Vimeo o Bunny (https://…)." };
  const file = videoField(formData, "file", "reels");
  if (file === "invalid") return { error: "Carica di nuovo il video." };
  const cover = imageField(formData, "cover", "covers");
  if (cover === "invalid") return { error: "Carica di nuovo la copertina." };

  const title = localized(formData, "title");
  const fields = {
    client_id: clientId,
    category,
    url,
    video_path: file.video,
    poster_path: file.poster,
    cover_path: cover,
    title_it: title.it,
    title_en: title.en,
    is_published: published(formData),
  };

  const { data: before } = id
    ? await supabase.from("solar_videos").select("cover_path, video_path, poster_path").eq("id", id).maybeSingle()
    : { data: null };
  const saved = await upsert(supabase, "solar_videos", id, fields, "aggiungere il video");
  if ("error" in saved) return saved;
  // Video e poster sostituiti o rimossi vanno via subito.
  if (before?.video_path && before.video_path !== file.video) await removeVideos(supabase, [before.video_path]);
  if (before?.poster_path && before.poster_path !== file.poster) await removeImages(supabase, [before.poster_path]);
  await finish(supabase, before?.cover_path ?? null, cover);
  const live = fields.is_published && (await clientIsLive(supabase, clientId));
  redirect(adminHref("video", {}, notice(!id, live)));
}

/* ---------------------------------------------------------------- Case study */

const MAX_RESULTS = 6;

export async function saveCaseStudy(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const clientId = text(formData, "client_id");
  if (!(await clientExists(supabase, clientId))) return { error: "Scegli il cliente." };
  const title = text(formData, "title");
  if (!title) return { error: "Il titolo è obbligatorio." };
  const slug = text(formData, "slug") || slugify(title);
  if (!SLUG_PATTERN.test(slug)) return { error: "L’indirizzo (slug) può avere solo lettere minuscole, numeri e trattini, es. prima-soluzioni." };

  const results = Array.from({ length: MAX_RESULTS }, (_, index) => ({
    value: text(formData, `result_value_${index}`),
    it: text(formData, `result_it_${index}`),
    en: text(formData, `result_en_${index}`),
  })).filter((row) => row.value || row.it);
  if (results.some((row) => !row.value || !row.it)) return { error: "Ogni risultato ha bisogno sia del numero sia della descrizione in italiano." };

  // Solo video esistenti e non cestinati, nell'ordine dell'elenco video.
  const chosen = formData.getAll("video_ids").map(String);
  const { data: videos } = chosen.length
    ? await supabase.from("solar_videos").select("id").in("id", chosen).is("deleted_at", null).order("position")
    : { data: [] as { id: string }[] };

  const actions = localizedLines(formData, "actions");
  if (actions.length > 12) return { error: "Al massimo 12 azioni." };
  const sector = localized(formData, "sector");
  const subtitle = localized(formData, "subtitle");
  const highlightLabel = localized(formData, "highlight_label");
  const situation = localized(formData, "situation");
  const quote = localized(formData, "quote");
  const fields = {
    client_id: clientId,
    slug,
    title,
    sector_it: sector.it,
    sector_en: sector.en,
    subtitle_it: subtitle.it,
    subtitle_en: subtitle.en,
    highlight_value: text(formData, "highlight_value"),
    highlight_label_it: highlightLabel.it,
    highlight_label_en: highlightLabel.en,
    situation_it: situation.it,
    situation_en: situation.en,
    actions,
    results,
    quote_it: quote.it,
    quote_en: quote.en,
    quote_author: text(formData, "quote_author"),
    video_ids: (videos ?? []).map((video) => video.id),
    is_published: published(formData),
  };

  const saved = await upsert(supabase, "solar_case_studies", id, fields, "aggiungere il case study");
  if ("error" in saved) return { error: saved.error.startsWith("Esiste già") ? SLUG_TAKEN : saved.error };
  await publish();
  const live = fields.is_published && (await clientIsLive(supabase, clientId));
  redirect(adminHref("case-study", {}, notice(!id, live)));
}

/* ---------------------------------------------------------------- Impostazioni */

const MAX_STATS = 4;

export async function saveSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const stats = [];
  for (let index = 0; index < MAX_STATS; index++) {
    const raw = text(formData, `stat_value_${index}`);
    const label = { it: text(formData, `stat_it_${index}`), en: text(formData, `stat_en_${index}`) };
    if (!raw && !label.it) continue;
    const value = Number(raw.replace(",", "."));
    if (!raw || !Number.isFinite(value) || value < 0) return { error: `Numero ${index + 1}: scrivi solo la cifra (es. 40), il resto va nel suffisso.` };
    if (!label.it) return { error: `Numero ${index + 1}: manca la descrizione in italiano.` };
    stats.push({ value, suffix: text(formData, `stat_suffix_${index}`), ...label });
  }
  const showreelUrl = text(formData, "showreel_url");
  if (!isVideoUrl(showreelUrl)) return { error: "Lo showreel deve essere un link YouTube, Vimeo o Bunny (https://…)." };
  const showreel = videoField(formData, "showreel", "showreel");
  if (showreel === "invalid") return { error: "Carica di nuovo lo showreel." };
  const { data: before } = await supabase.from("solar_settings").select("showreel_path, showreel_poster_path").eq("id", true).maybeSingle();

  const { data, error } = await supabase
    .from("solar_settings")
    .update({ stats, showreel_url: showreelUrl, showreel_path: showreel.video, showreel_poster_path: showreel.poster })
    .eq("id", true)
    .select("id");
  if (error) return { error: friendlyError(error) };
  if (!data.length) return { error: GONE };
  if (before?.showreel_path && before.showreel_path !== showreel.video) await removeVideos(supabase, [before.showreel_path]);
  if (before?.showreel_poster_path && before.showreel_poster_path !== showreel.poster) await removeImages(supabase, [before.showreel_poster_path]);
  after(() => sweepOrphanImages(supabase));
  await publish();
  redirect(adminHref("home", {}, "saved"));
}

/* ---------------------------------------------------------------- Azioni di riga (tutti i tipi) */

const SECTION_OF: Record<TrashKind, AdminSection> = {
  client: "clienti",
  work: "lavori",
  video: "video",
  case: "case-study",
};

function kindOf(formData: FormData): TrashKind | null {
  const kind = text(formData, "kind");
  return isTrashKind(kind) ? kind : null;
}

// Frecce ↑ ↓ degli elenchi.
export async function moveRow(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const kind = kindOf(formData);
  if (!kind) return { error: GONE };
  const table = TRASH_TABLE[kind];
  const { data: rows, error } = await supabase.from(table).select("id, position").is("deleted_at", null).order("position");
  if (error) return { error: friendlyError(error, "cambiare l’ordine") };
  const problem = await move(supabase, table, rows, text(formData, "id"), text(formData, "direction"));
  if (problem) return { error: problem };
  await publish();
  refresh();
  return {};
}

// Pubblica / Nascondi.
export async function toggleRow(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const kind = kindOf(formData);
  if (!kind) return { error: GONE };
  const { data, error } = await supabase
    .from(TRASH_TABLE[kind])
    .update({ is_published: formData.get("publish") === "1" })
    .eq("id", text(formData, "id"))
    .is("deleted_at", null)
    .select("id");
  if (error) return { error: friendlyError(error) };
  if (!data.length) return { error: GONE };
  await publish();
  refresh();
  return {};
}

// Sposta nel cestino. Un cliente porta con sé (nascosti dal sito) lavori, video e case study; le foto restano
// finché è nel cestino, così il ripristino lo riporta intero.
export async function trashRow(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const kind = kindOf(formData);
  if (!kind) return { error: GONE };
  const { data, error } = await supabase
    .from(TRASH_TABLE[kind])
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", text(formData, "id"))
    .is("deleted_at", null)
    .select("id");
  if (error) return { error: friendlyError(error, "eliminare") };
  if (!data.length) return { error: GONE };
  await publish();
  redirect(adminHref(SECTION_OF[kind], {}, "trashed"));
}
