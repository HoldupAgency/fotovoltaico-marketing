import { revalidateTag } from "next/cache";
import { after, type NextRequest } from "next/server";
import { rebuild } from "@/lib/admin/publish";
import { SOLAR_TAG } from "@/lib/solar/content";
import { hasSiteSecret } from "@/lib/site-secret";

// Chiamato da un trigger Supabase (migrazione 20261120130000_revalidate_webhook.sql) quando cambia una tabella
// Solar, così anche le modifiche fatte fuori da /admin (Table Editor, SQL, migrazioni) si vedono subito.
const TABLES = new Set(["solar_clients", "solar_works", "solar_videos", "solar_case_studies", "solar_settings"]);

export async function POST(request: NextRequest) {
  if (!hasSiteSecret(request)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { table?: unknown } | null;
  if (typeof body?.table !== "string" || !TABLES.has(body.table)) return Response.json({ error: "unknown table" }, { status: 400 });

  // Come publish() nell'admin: scarta le pagine in cache, poi le ricostruisce dopo l'invio della risposta.
  revalidateTag(SOLAR_TAG, { expire: 0 });
  const origin = request.nextUrl.origin;
  if (process.env.NODE_ENV === "production") after(() => rebuild(origin));
  return Response.json({ revalidated: SOLAR_TAG });
}
