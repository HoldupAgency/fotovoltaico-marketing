import { after } from "next/server";
import type { ReactNode } from "react";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminShell from "@/components/admin/ui/AdminShell";
import { type AdminSupabase, requireAdmin } from "@/lib/admin/auth";
import { type AdminSection, type AdminTarget, parseNotice, parseTarget } from "@/lib/admin/links";
import { countTrash, purgeExpiredTrash } from "@/lib/admin/trash";
import { readUsage } from "@/lib/admin/read-usage";
import { PLAN, usageLevel } from "@/lib/admin/usage";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export type SectionBody = (props: { supabase: AdminSupabase; target: AdminTarget }) => Promise<ReactNode>;

async function Content({ section, body: Body, searchParams }: { section: AdminSection; body: SectionBody; searchParams: SearchParams }) {
  const { supabase, email } = await requireAdmin();
  // Gli elementi nel cestino da più di 30 giorni vengono cancellati dopo l'invio della pagina.
  after(() => purgeExpiredTrash(supabase));
  const params = await searchParams;
  const [trashCount, usage, body] = await Promise.all([countTrash(supabase), readUsage(supabase), Body({ supabase, target: parseTarget(params) })]);
  const storage = usage ? usageLevel(usage.storageBytes, PLAN.storageBytes) : "ok";

  return (
    <AdminShell email={email} section={section} trashCount={trashCount} notice={parseNotice(params)} storage={storage}>
      {/* Chiave = URL: dopo un salvataggio l'editor riparte pulito, senza errori vecchi o foto a metà. */}
      <div key={new URLSearchParams(params as Record<string, string>).toString()}>{body}</div>
    </AdminShell>
  );
}

// Ogni pagina admin: sessione e dati in streaming dietro il proprio Suspense (le pagine admin non si prerenderizzano).
export function adminPage(section: AdminSection, body: SectionBody) {
  return function AdminSectionPage({ searchParams }: { searchParams: SearchParams }) {
    return (
      <AdminSuspense>
        <Content section={section} body={body} searchParams={searchParams} />
      </AdminSuspense>
    );
  };
}
