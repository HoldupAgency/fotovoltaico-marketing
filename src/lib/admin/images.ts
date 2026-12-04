import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SOLAR_BUCKET, SOLAR_VIDEO_BUCKET } from "@/lib/supabase/env";
import { IMAGE_FOLDERS, VIDEO_FOLDERS } from "@/lib/supabase/storage";

// I caricamenti più recenti di così possono appartenere a un form ancora aperto: la pulizia li lascia stare.
const ORPHAN_GRACE_MS = 24 * 60 * 60 * 1000;
const LIST_LIMIT = 1000;

// Cancella file dal bucket. Storage non dà errore quando RLS nasconde un file, quindi si registra anche un esito parziale.
export async function removeImages(supabase: SupabaseClient, paths: (string | null | undefined)[], bucket: string = SOLAR_BUCKET) {
  const keep = paths.filter((path): path is string => Boolean(path));
  if (keep.length === 0) return;
  const { data, error } = await supabase.storage.from(bucket).remove(keep);
  if (error) console.error(error);
  else if (data.length < keep.length) console.error(`Removed ${data.length} of ${keep.length} files from ${bucket}`, keep);
}

export const removeVideos = (supabase: SupabaseClient, paths: (string | null | undefined)[]) => removeImages(supabase, paths, SOLAR_VIDEO_BUCKET);

// Rimuove i caricamenti a cui nessuna riga punta: foto scelte in un form mai salvato o lasciate da una cancellazione
// fallita. Gira dopo i salvataggi admin, così il bucket non si riempie.
export async function sweepOrphanImages(supabase: SupabaseClient) {
  const [clients, works, videos, settings, ...listings] = await Promise.all([
    // Righe cestinate incluse: i loro file devono restare finché la riga non è cancellata definitivamente.
    supabase.from("solar_clients").select("logo_path"),
    supabase.from("solar_works").select("image_path"),
    supabase.from("solar_videos").select("cover_path, video_path, poster_path"),
    supabase.from("solar_settings").select("showreel_path, showreel_poster_path"),
    ...IMAGE_FOLDERS.map((folder) => supabase.storage.from(SOLAR_BUCKET).list(folder, { limit: LIST_LIMIT })),
    ...VIDEO_FOLDERS.map((folder) => supabase.storage.from(SOLAR_VIDEO_BUCKET).list(folder, { limit: LIST_LIMIT })),
  ]);
  // Mai indovinare: se una lettura fallisce, un file usato potrebbe sembrare inutilizzato.
  const failed = [clients, works, videos, settings, ...listings].find((result) => result.error);
  if (failed) {
    console.error(failed.error);
    return;
  }

  const used = new Set<string>();
  const add = (path: string | null | undefined) => path && used.add(path);
  for (const row of clients.data ?? []) add(row.logo_path);
  for (const row of works.data ?? []) add(row.image_path);
  for (const row of videos.data ?? []) [row.cover_path, row.video_path, row.poster_path].forEach(add);
  for (const row of settings.data ?? []) [row.showreel_path, row.showreel_poster_path].forEach(add);

  const cutoff = Date.now() - ORPHAN_GRACE_MS;
  const folders = [...IMAGE_FOLDERS, ...VIDEO_FOLDERS];
  const orphans = listings.map((listing, index) =>
    (listing.data ?? [])
      // I segnaposto di cartella non hanno id; i file recenti possono essere in un form aperto.
      .filter((file) => file.id && file.created_at && new Date(file.created_at).getTime() < cutoff)
      .map((file) => `${folders[index]}/${file.name}`)
      .filter((path) => !used.has(path)),
  );
  await removeImages(supabase, orphans.slice(0, IMAGE_FOLDERS.length).flat());
  await removeVideos(supabase, orphans.slice(IMAGE_FOLDERS.length).flat());
}
