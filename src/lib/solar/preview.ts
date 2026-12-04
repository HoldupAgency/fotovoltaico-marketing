import "server-only";
import { draftMode } from "next/headers";
import { buildSolarContent, readSolarRows, type SolarContent } from "@/lib/solar/content";
import { createSessionClient } from "@/lib/supabase/server";

// Anteprima admin di Holdup Solar: la pagina vera più ciò che i visitatori non vedono, marcato "Nascosto".
// Serve Draft Mode (attivato da /admin/preview) e una sessione admin; per tutti gli altri restituisce null e la
// pagina usa i contenuti pubblici in cache. Le righe nel cestino non compaiono mai.
export async function getSolarPreview(): Promise<SolarContent | null> {
  // Spento per ogni visitatore e al build: la sessione si legge solo se un admin ha attivato l'anteprima.
  if (!(await draftMode()).isEnabled) return null;
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.app_metadata?.role !== "admin") return null;
  return buildSolarContent(await readSolarRows(supabase, { skipTrashed: true }));
}

// Pagine pubbliche apribili in anteprima: solo percorsi Solar, mai un indirizzo preso dalla query string.
export function isPreviewPath(value: string): boolean {
  return /^\/(it|en)(\/[a-z0-9-]+){0,2}$/.test(value);
}
