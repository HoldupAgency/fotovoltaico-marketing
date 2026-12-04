import Link from "next/link";
import ClientForm from "@/components/admin/forms/ClientForm";
import DangerZone from "@/components/admin/panels/DangerZone";
import EmptyList from "@/components/admin/panels/EmptyList";
import StagedGrid from "@/components/admin/StagedGrid";
import { SectionHeader } from "@/components/admin/ui/AdminShell";
import Drawer from "@/components/admin/ui/Drawer";
import { AddTile, ClientTile } from "@/components/admin/ui/tiles";
import { trashRow } from "@/lib/admin/actions/solar-actions";
import type { AdminSupabase } from "@/lib/admin/auth";
import { type AdminTarget, adminHref } from "@/lib/admin/links";
import { CATEGORY_LABEL } from "@/lib/solar/labels";
import type { ClientRow, VideoCategory } from "@/lib/solar/types";
import { imageUrl } from "@/lib/supabase/storage";
import { loadClients } from "./data";

const GRID = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export default async function ClientsSection({ supabase, target }: { supabase: AdminSupabase; target: AdminTarget }) {
  const [clients, works, videos] = await Promise.all([
    loadClients(supabase),
    supabase.from("solar_works").select("client_id").is("deleted_at", null),
    supabase.from("solar_videos").select("client_id").is("deleted_at", null),
  ]);
  const count = (rows: { client_id: string }[] | null, id: string) => (rows ?? []).filter((row) => row.client_id === id).length;
  const editing = target.edit && target.edit !== "new" ? clients.find((client) => client.id === target.edit) : undefined;

  return (
    <>
      <SectionHeader
        eyebrow="Clienti"
        title="I brand che seguiamo."
        description={
          <>
            La griglia della pagina Clienti e la barra loghi della home, nello stesso ordine. <b className="text-background">Trascina la maniglia</b> per spostare un brand; nasconderlo
            nasconde anche i suoi lavori, video e case study.
          </>
        }
      />

      {clients.length ? (
        <StagedGrid
          list="clients"
          className={GRID}
          items={clients.map((client) => ({
            id: client.id,
            title: client.name,
            published: client.is_published,
            editHref: adminHref("clienti", { edit: client.id }),
            content: (
              <ClientTile
                base={{ title: client.name }}
                name={client.name}
                logoUrl={imageUrl(client.logo_path)}
                sector={client.sector_it}
                description={client.description_it}
                works={count(works.data, client.id)}
                videos={count(videos.data, client.id)}
              />
            ),
          }))}
          trailing={<AddTile href={adminHref("clienti", { edit: "new" })} label="Nuovo cliente" className="min-h-[280px]" />}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <EmptyList>Ancora nessun cliente.</EmptyList>
          <AddTile href={adminHref("clienti", { edit: "new" })} label="Nuovo cliente" className="min-h-[200px]" />
        </div>
      )}

      {target.edit === "new" && (
        <Drawer eyebrow="Nuovo cliente" title="Aggiungi un brand" closeHref={adminHref("clienti")}>
          <ClientForm cancelHref={adminHref("clienti")} />
        </Drawer>
      )}
      {editing && <ClientDrawer supabase={supabase} client={editing} />}
    </>
  );
}

async function ClientDrawer({ supabase, client }: { supabase: AdminSupabase; client: ClientRow }) {
  const [works, videos, cases] = await Promise.all([
    supabase.from("solar_works").select("id, title_it, is_published").eq("client_id", client.id).is("deleted_at", null).order("position"),
    supabase.from("solar_videos").select("id, title_it, category, is_published").eq("client_id", client.id).is("deleted_at", null).order("position"),
    supabase.from("solar_case_studies").select("id, title, is_published").eq("client_id", client.id).is("deleted_at", null).order("position"),
  ]);

  return (
    <Drawer eyebrow="Cliente" title={client.name} closeHref={adminHref("clienti")}>
      <ClientForm client={client} cancelHref={adminHref("clienti")} />

      <section className="mt-10 grid gap-3 sm:grid-cols-3">
        <Linked
          title="Lavori"
          addHref={adminHref("lavori", { edit: "new", client: client.id })}
          items={(works.data ?? []).map((w) => ({ label: w.title_it, href: adminHref("lavori", { edit: w.id }), published: w.is_published }))}
        />
        <Linked
          title="Video"
          addHref={adminHref("video", { edit: "new", client: client.id })}
          items={(videos.data ?? []).map((v) => ({
            label: v.title_it || CATEGORY_LABEL[v.category as VideoCategory].label,
            href: adminHref("video", { edit: v.id }),
            published: v.is_published,
          }))}
        />
        <Linked title="Case study" items={(cases.data ?? []).map((c) => ({ label: c.title, href: adminHref("case-study", { edit: c.id }), published: c.is_published }))} />
      </section>

      <DangerZone
        title="Sposta nel cestino"
        description="Il cliente sparisce dal sito insieme ai suoi lavori, video e case study. Puoi ripristinarlo dal cestino per 30 giorni."
        confirm={`Spostare “${client.name}” nel cestino? Spariscono dal sito anche i suoi lavori, video e case study. Potrai ripristinarlo per 30 giorni.`}
        id={client.id}
        kind="client"
        action={trashRow}
      />
    </Drawer>
  );
}

function Linked({ title, items, addHref }: { title: string; items: { label: string; href: string; published: boolean }[]; addHref?: string }) {
  return (
    <div className="border-s-line rounded-[20px] border p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-s-mono text-s-muted text-[11px] tracking-[0.14em] uppercase">
          {title} · {items.length}
        </h3>
        {addHref && (
          <Link href={addHref} className="text-accent text-[13px] hover:underline">
            + Aggiungi
          </Link>
        )}
      </div>
      {items.length ? (
        <ul className="mt-3 space-y-1.5">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:text-accent flex items-center justify-between gap-2 text-[14px]">
                <span className="truncate">{item.label}</span>
                {!item.published && <span className="font-s-mono text-accent shrink-0 text-[10px] uppercase">Nascosto</span>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-background/40 mt-3 text-[14px]">Nessuno.</p>
      )}
    </div>
  );
}
