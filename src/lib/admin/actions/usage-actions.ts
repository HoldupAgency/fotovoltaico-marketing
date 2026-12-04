"use server";

import { requireAdmin } from "@/lib/admin/auth";
import { readUsage } from "@/lib/admin/read-usage";
import { BLOCK_AT, formatBytes, PLAN } from "@/lib/admin/usage";

// Controllo prima di un upload: se il file farebbe superare lo spazio del piano, si ferma con un messaggio chiaro
// invece di fallire a metà. Restituisce null se c'è spazio, altrimenti il messaggio.
export async function checkSpace(bytes: number): Promise<string | null> {
  const { supabase } = await requireAdmin();
  const usage = await readUsage(supabase);
  if (!usage) return null;
  const after = usage.storageBytes + Math.max(0, bytes);
  if (after > PLAN.storageBytes * BLOCK_AT) {
    return `Spazio quasi esaurito: ${formatBytes(usage.storageBytes)} usati su ${formatBytes(PLAN.storageBytes)}. Elimina video o foto non più usati (e svuota il cestino) prima di caricarne altri.`;
  }
  return null;
}
