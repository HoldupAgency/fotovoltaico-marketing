import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Condiviso dalle Server Actions dell'admin (Holdup Solar).

export interface ActionState {
  error?: string;
  savedAt?: number;
}

export type AdminTable = "solar_clients" | "solar_works" | "solar_videos" | "solar_case_studies";

// An update or delete that matched no row: the item was deleted in another tab, or the session lost its rights.
export const GONE = "Questo elemento non esiste più. Ricarica la pagina e riprova.";

// Postgres and Supabase errors as sentences the admin can act on. The original goes to the server log.
// `action` completes "Impossibile …", e.g. "salvare", "eliminare il prodotto".
export function friendlyError(error: unknown, action = "salvare"): string {
  console.error(error);
  const { code, message, status } = (error ?? {}) as { code?: string; message?: string; status?: number };
  if (code === "23505") return "Esiste già un elemento con gli stessi dati.";
  if (code === "23503") return GONE;
  if (code === "22001") return "Uno dei testi è troppo lungo. Accorcialo e riprova.";
  if (code === "42501" || code === "PGRST301" || status === 401 || status === 403) return "La sessione è scaduta. Accedi di nuovo e riprova.";
  if (/fetch failed|network|timeout|ECONN/i.test(message ?? "")) return "Il database non è raggiungibile. Controlla la connessione e riprova tra un minuto.";
  return `Impossibile ${action}. Riprova; se continua a non funzionare, ricarica la pagina.`;
}

export function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export function isLink(value: string): boolean {
  return /^https?:\/\/\S+\.\S+/i.test(value);
}

export async function nextPosition(supabase: SupabaseClient, table: AdminTable, filter?: [column: string, value: string]): Promise<number> {
  let query = supabase.from(table).select("position").order("position", { ascending: false }).limit(1);
  if (filter) query = query.eq(filter[0], filter[1]);
  const { data } = await query;
  return (data?.[0]?.position ?? -1) + 1;
}

// Saves a whole list order in one database statement (reorder_rows), so a list is never left half reordered.
export async function saveOrder(supabase: SupabaseClient, table: AdminTable, ids: string[]): Promise<string | null> {
  if (ids.length === 0) return null;
  const { error } = await supabase.rpc("reorder_rows", { target: table, ids });
  return error ? friendlyError(error, "cambiare l’ordine") : null;
}

// Moves a row one step up or down (the ↑ ↓ buttons). Returns an error message, or null when the order was saved.
export async function move(supabase: SupabaseClient, table: AdminTable, rows: { id: string; position: number }[], id: string, direction: string): Promise<string | null> {
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0) return GONE;
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= rows.length) return null;
  const ids = rows.map((row) => row.id);
  [ids[index], ids[target]] = [ids[target], ids[index]];
  return saveOrder(supabase, table, ids);
}

// Testi in due lingue: <name>_it e <name>_en. L'inglese è facoltativo (vuoto = il sito mostra l'italiano).
export function localized(formData: FormData, key: string): { it: string; en: string } {
  return { it: text(formData, `${key}_it`), en: text(formData, `${key}_en`) };
}

// Elenchi in due lingue scritti una voce per riga (es. servizi, azioni): la riga N in inglese traduce la riga N in italiano.
export function localizedLines(formData: FormData, key: string): { it: string; en: string }[] {
  const lines = (value: string) => value.split(/\r?\n/).map((line) => line.trim());
  const it = lines(text(formData, `${key}_it`));
  const en = lines(text(formData, `${key}_en`));
  return it.flatMap((line, index) => (line ? [{ it: line, en: en[index] ?? "" }] : []));
}

export { slugify, SLUG_PATTERN } from "@/lib/admin/slug";

// Stessi link ammessi dal database (public.is_video_url): YouTube, Vimeo, Bunny Stream.
export function isVideoUrl(value: string): boolean {
  return value === "" || /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be|vimeo\.com|player\.vimeo\.com|iframe\.mediadelivery\.net|player\.mediadelivery\.net)\/\S+$/.test(value);
}
