import "server-only";
import type { AdminSupabase } from "@/lib/admin/auth";
import type { CaseStudyRow, ClientRow, VideoRow, WorkRow } from "@/lib/solar/types";

export interface ClientInfo {
  id: string;
  name: string;
  logo_path: string | null;
  is_published: boolean;
}

export async function clientsInfo(supabase: AdminSupabase): Promise<ClientInfo[]> {
  const { data } = await supabase.from("solar_clients").select("id, name, logo_path, is_published").is("deleted_at", null).order("position");
  return data ?? [];
}

export const byId = <T extends { id: string }>(rows: T[]) => new Map(rows.map((row) => [row.id, row]));

export async function loadClients(supabase: AdminSupabase) {
  const { data } = await supabase.from("solar_clients").select("*").is("deleted_at", null).order("position").overrideTypes<ClientRow[], { merge: false }>();
  return data ?? [];
}

export async function loadWorks(supabase: AdminSupabase) {
  const { data } = await supabase.from("solar_works").select("*").is("deleted_at", null).order("position").overrideTypes<WorkRow[], { merge: false }>();
  return data ?? [];
}

export async function loadVideos(supabase: AdminSupabase) {
  const { data } = await supabase.from("solar_videos").select("*").is("deleted_at", null).order("position").overrideTypes<VideoRow[], { merge: false }>();
  return data ?? [];
}

export async function loadCases(supabase: AdminSupabase) {
  const { data } = await supabase.from("solar_case_studies").select("*").is("deleted_at", null).order("position").overrideTypes<CaseStudyRow[], { merge: false }>();
  return data ?? [];
}

/**
 * Etichetta "In home" per i primi `limit` elementi visibili ai visitatori (pubblicati e con cliente pubblicato):
 * la home di Solar mostra proprio quelli, nell'ordine dell'elenco.
 */
export function homeLabels<T extends { id: string; is_published: boolean; client_id: string }>(
  rows: T[],
  clients: Map<string, ClientInfo>,
  limit: number,
  first?: string,
): Map<string, string> {
  const labels = new Map<string, string>();
  for (const row of rows) {
    if (labels.size >= limit) break;
    if (!row.is_published || !clients.get(row.client_id)?.is_published) continue;
    labels.set(row.id, labels.size === 0 && first ? first : "In home");
  }
  return labels;
}

export const services = (value: unknown) =>
  (Array.isArray(value) ? value : []).flatMap((entry) => (typeof entry?.it === "string" && entry.it ? [entry.it as string] : []));
