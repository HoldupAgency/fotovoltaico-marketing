"use server";

import { requireAdmin } from "@/lib/admin/auth";
import { type ActionState, type AdminTable, friendlyError, saveOrder } from "@/lib/admin/form";
import { publish } from "@/lib/admin/publish";

export type GridList = "clients" | "works" | "videos" | "cases";

const TABLES: Record<GridList, AdminTable> = {
  clients: "solar_clients",
  works: "solar_works",
  videos: "solar_videos",
  cases: "solar_case_studies",
};

export interface GridChanges {
  // Elenco completo nel nuovo ordine (solo se è cambiato).
  order?: string[];
  // id → pubblicato sì/no, solo per gli elementi cambiati.
  visibility?: Record<string, boolean>;
  // Elementi da spostare nel cestino.
  trash?: string[];
}

// Applica in un colpo solo le modifiche fatte nella griglia (ordine, mostra/nascondi, cestino) e pubblica una volta.
export async function applyGridChanges(list: GridList, changes: GridChanges): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const table = TABLES[list];
  if (!table) return { error: "Elenco non valido. Ricarica la pagina." };

  const { data, error } = await supabase.from(table).select("id").is("deleted_at", null);
  if (error) return { error: friendlyError(error) };
  const current = new Set(data.map((row) => row.id as string));
  const known = (id: string) => current.has(id);

  const order = Array.isArray(changes.order) ? changes.order : null;
  const visibility = Object.entries(changes.visibility ?? {}).filter(([id, value]) => known(id) && typeof value === "boolean");
  const trash = (changes.trash ?? []).filter(known);
  if ((changes.trash ?? []).length !== trash.length || Object.keys(changes.visibility ?? {}).length !== visibility.length) {
    return { error: "Alcuni elementi non esistono più (modificati in un'altra scheda). Ricarica la pagina e riprova." };
  }
  // Il nuovo ordine deve contenere esattamente gli elementi di oggi.
  if (order && (order.length !== current.size || new Set(order).size !== order.length || !order.every(known))) {
    return { error: "L’elenco è cambiato nel frattempo. Ricarica la pagina e riprova." };
  }

  if (order) {
    const problem = await saveOrder(supabase, table, order);
    if (problem) return { error: problem };
  }
  for (const value of [true, false]) {
    const ids = visibility.filter(([, published]) => published === value).map(([id]) => id);
    if (!ids.length) continue;
    const { error: updateError } = await supabase.from(table).update({ is_published: value }).in("id", ids).is("deleted_at", null);
    if (updateError) return { error: friendlyError(updateError) };
  }
  if (trash.length) {
    const { error: trashError } = await supabase.from(table).update({ deleted_at: new Date().toISOString() }).in("id", trash).is("deleted_at", null);
    if (trashError) return { error: friendlyError(trashError, "eliminare") };
  }

  await publish();
  return { savedAt: Date.now() };
}
