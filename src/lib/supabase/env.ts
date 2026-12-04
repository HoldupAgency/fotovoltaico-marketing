export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

// Immagini caricate da /admin (migrazione 20261120120000_solar_storage.sql).
export const SOLAR_BUCKET = "solar";
export const SOLAR_VIDEO_BUCKET = "solar-video";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}
