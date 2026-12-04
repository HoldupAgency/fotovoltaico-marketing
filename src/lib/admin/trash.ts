import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sweepOrphanImages } from "@/lib/admin/images";
import type { AdminTable } from "@/lib/admin/form";

// "Elimina" in /admin sposta qui (deleted_at viene impostato). Si ripristina per TRASH_DAYS giorni,
// poi purgeExpiredTrash() lo cancella definitivamente; le foto seguono con la pulizia degli orfani.
export const TRASH_DAYS = 30;

export const TRASH_KINDS = ["client", "work", "video", "case"] as const;
export type TrashKind = (typeof TRASH_KINDS)[number];

export const TRASH_TABLE: Record<TrashKind, AdminTable> = {
  client: "solar_clients",
  work: "solar_works",
  video: "solar_videos",
  case: "solar_case_studies",
};

export interface TrashItem {
  kind: TrashKind;
  id: string;
  title: string;
  // Il cliente a cui appartiene (lavori, video, case study).
  parent: string | null;
  // Lavori, video e case study che tornano insieme al cliente.
  childCount: number;
  deletedAt: string;
  daysLeft: number;
}

export function isTrashKind(value: string): value is TrashKind {
  return (TRASH_KINDS as readonly string[]).includes(value);
}

export function daysLeft(deletedAt: string, now = Date.now()): number {
  const expires = new Date(deletedAt).getTime() + TRASH_DAYS * 24 * 60 * 60 * 1000;
  return Math.max(0, Math.ceil((expires - now) / (24 * 60 * 60 * 1000)));
}

function cutoff(): string {
  return new Date(Date.now() - TRASH_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

type Embedded = { name: string } | { name: string }[] | null;
const clientName = (value: Embedded) => (Array.isArray(value) ? value[0]?.name : value?.name) ?? null;
const count = (value: unknown) => (Array.isArray(value) ? ((value[0] as { count?: number })?.count ?? 0) : 0);

export async function listTrash(supabase: SupabaseClient): Promise<TrashItem[]> {
  const [clients, works, videos, cases] = await Promise.all([
    supabase.from("solar_clients").select("id, name, deleted_at, solar_works(count), solar_videos(count), solar_case_studies(count)").not("deleted_at", "is", null),
    supabase.from("solar_works").select("id, title_it, deleted_at, solar_clients(name)").not("deleted_at", "is", null),
    supabase.from("solar_videos").select("id, title_it, category, deleted_at, solar_clients(name)").not("deleted_at", "is", null),
    supabase.from("solar_case_studies").select("id, title, deleted_at, solar_clients(name)").not("deleted_at", "is", null),
  ]);
  const failed = [clients, works, videos, cases].find((result) => result.error);
  if (failed?.error) throw failed.error;

  const items: Omit<TrashItem, "daysLeft">[] = [
    ...(clients.data ?? []).map((row) => ({
      kind: "client" as const,
      id: row.id,
      title: row.name,
      parent: null,
      childCount: count(row.solar_works) + count(row.solar_videos) + count(row.solar_case_studies),
      deletedAt: row.deleted_at,
    })),
    ...(works.data ?? []).map((row) => ({
      kind: "work" as const,
      id: row.id,
      title: row.title_it,
      parent: clientName(row.solar_clients as Embedded),
      childCount: 0,
      deletedAt: row.deleted_at,
    })),
    ...(videos.data ?? []).map((row) => ({
      kind: "video" as const,
      id: row.id,
      title: row.title_it || `Video ${row.category}`,
      parent: clientName(row.solar_clients as Embedded),
      childCount: 0,
      deletedAt: row.deleted_at,
    })),
    ...(cases.data ?? []).map((row) => ({
      kind: "case" as const,
      id: row.id,
      title: row.title,
      parent: clientName(row.solar_clients as Embedded),
      childCount: 0,
      deletedAt: row.deleted_at,
    })),
  ];
  const now = Date.now();
  // Prima i cestinati più di recente.
  return items.map((item) => ({ ...item, daysLeft: daysLeft(item.deletedAt, now) })).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
}

export async function countTrash(supabase: SupabaseClient): Promise<number> {
  const counts = await Promise.all(
    TRASH_KINDS.map((kind) => supabase.from(TRASH_TABLE[kind]).select("id", { count: "exact", head: true }).not("deleted_at", "is", null)),
  );
  return counts.reduce((total, result) => total + (result.count ?? 0), 0);
}

// Cancella le righe nel cestino da più di TRASH_DAYS (i figli di un cliente vanno in cascata), poi le foto rimaste
// senza riga. Gira dopo il caricamento delle pagine admin, quindi non rallenta mai l'admin.
export async function purgeExpiredTrash(supabase: SupabaseClient) {
  const before = cutoff();
  const results = await Promise.all(TRASH_KINDS.map((kind) => supabase.from(TRASH_TABLE[kind]).delete().lt("deleted_at", before).select("id")));
  let purged = 0;
  for (const result of results) {
    if (result.error) console.error(result.error);
    purged += result.data?.length ?? 0;
  }
  if (purged > 0) await sweepOrphanImages(supabase);
}
