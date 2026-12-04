"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { type ActionState, friendlyError, GONE, nextPosition, text } from "@/lib/admin/form";
import { sweepOrphanImages } from "@/lib/admin/images";
import { adminHref } from "@/lib/admin/links";
import { publish } from "@/lib/admin/publish";
import { isTrashKind, TRASH_KINDS, TRASH_TABLE } from "@/lib/admin/trash";

// Un elemento ripristinato torna in fondo al suo elenco, così non si scontra con ciò che è stato aggiunto nel frattempo.
export async function restoreFromTrash(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const kind = text(formData, "kind");
  const id = text(formData, "id");
  if (!isTrashKind(kind)) return { error: GONE };
  const table = TRASH_TABLE[kind];

  if (kind !== "client") {
    // Prima deve tornare il suo cliente, altrimenti tornerebbe in un posto invisibile.
    const { data: row } = await supabase.from(table).select("client_id").eq("id", id).maybeSingle<{ client_id: string }>();
    if (!row) return { error: GONE };
    const { data: client } = await supabase.from("solar_clients").select("name, deleted_at").eq("id", row.client_id).maybeSingle();
    if (!client) return { error: GONE };
    if (client.deleted_at) return { error: `Appartiene a “${client.name}”, che è nel cestino: ripristina prima il cliente.` };
  }

  const position = await nextPosition(supabase, table);
  const { data, error } = await supabase.from(table).update({ deleted_at: null, position }).eq("id", id).not("deleted_at", "is", null).select("id");
  if (error) return { error: friendlyError(error, "ripristinare") };
  if (!data.length) return { error: GONE };
  await publish();
  redirect(adminHref("cestino", {}, "restored"));
}

// Solo le righe già nel cestino si cancellano definitivamente. Lavori, video e case study di un cliente vanno in
// cascata; le foto rimaste senza riga se ne vanno con la pulizia (che le ignora per 24 ore dopo il caricamento,
// non dopo la cancellazione, quindi qui partono subito).
export async function deleteForever(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const kind = text(formData, "kind");
  const id = text(formData, "id");
  if (!isTrashKind(kind)) return { error: GONE };

  const { data, error } = await supabase.from(TRASH_TABLE[kind]).delete().eq("id", id).not("deleted_at", "is", null).select("id");
  if (error) return { error: friendlyError(error, "eliminare definitivamente") };
  if (!data.length) return { error: GONE };
  await sweepOrphanImages(supabase);
  redirect(adminHref("cestino", {}, "deleted"));
}

export async function emptyTrash(): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const results = await Promise.all(TRASH_KINDS.map((kind) => supabase.from(TRASH_TABLE[kind]).delete().not("deleted_at", "is", null)));
  const failed = results.find((result) => result.error);
  if (failed?.error) return { error: friendlyError(failed.error, "svuotare il cestino") };
  await sweepOrphanImages(supabase);
  redirect(adminHref("cestino", {}, "deleted"));
}
