import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SOLAR_BUCKET, SOLAR_VIDEO_BUCKET } from "@/lib/supabase/env";
import type { Usage } from "@/lib/admin/usage";

type Raw = { buckets?: Record<string, { bytes: number; files: number }>; total_bytes?: number; database_bytes?: number };

// Spazio usato da public.solar_storage_usage() (solo admin). Null se la lettura fallisce: gli avvisi spariscono
// invece di mostrare numeri sbagliati, e l'errore va nei log.
export async function readUsage(supabase: SupabaseClient): Promise<Usage | null> {
  const { data, error } = await supabase.rpc("solar_storage_usage");
  if (error) {
    console.error("solar_storage_usage", error);
    return null;
  }
  const raw = (data ?? {}) as Raw;
  return {
    storageBytes: Number(raw.total_bytes ?? 0),
    imagesBytes: Number(raw.buckets?.[SOLAR_BUCKET]?.bytes ?? 0),
    videosBytes: Number(raw.buckets?.[SOLAR_VIDEO_BUCKET]?.bytes ?? 0),
    videosCount: Number(raw.buckets?.[SOLAR_VIDEO_BUCKET]?.files ?? 0),
    databaseBytes: Number(raw.database_bytes ?? 0),
  };
}
