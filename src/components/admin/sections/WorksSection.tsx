import WorkForm from "@/components/admin/forms/WorkForm";
import DangerZone from "@/components/admin/panels/DangerZone";
import EmptyList from "@/components/admin/panels/EmptyList";
import StagedGrid from "@/components/admin/StagedGrid";
import { SectionHeader } from "@/components/admin/ui/AdminShell";
import Drawer from "@/components/admin/ui/Drawer";
import { AddTile, WorkTile } from "@/components/admin/ui/tiles";
import { trashRow } from "@/lib/admin/actions/solar-actions";
import type { AdminSupabase } from "@/lib/admin/auth";
import { type AdminTarget, adminHref } from "@/lib/admin/links";
import { HOME_LIMITS } from "@/lib/solar/labels";
import { imageUrl } from "@/lib/supabase/storage";
import { byId, clientsInfo, homeLabels, loadWorks, services } from "./data";
import NeedClient from "./NeedClient";

export default async function WorksSection({ supabase, target }: { supabase: AdminSupabase; target: AdminTarget }) {
  const [works, clients] = await Promise.all([loadWorks(supabase), clientsInfo(supabase)]);
  const clientById = byId(clients);
  const home = homeLabels(works, clientById, HOME_LIMITS.works, "In home · grande");
  const editing = target.edit && target.edit !== "new" ? works.find((work) => work.id === target.edit) : undefined;
  const add = adminHref("lavori", { edit: "new" });

  return (
    <>
      <SectionHeader
        eyebrow="Lavori"
        title="Cosa abbiamo fatto, per chi."
        description={
          <>
            Le card della pagina Lavori, nello stesso ordine. I primi tre visibili compaiono anche in home (il primo in grande): <b className="text-background">trascina la maniglia</b> per
            sceglierli.
          </>
        }
      />

      {works.length ? (
        <StagedGrid
          list="works"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          items={works.map((work) => {
            const client = clientById.get(work.client_id);
            return {
              id: work.id,
              title: work.title_it,
              published: work.is_published,
              editHref: adminHref("lavori", { edit: work.id }),
              content: (
                <WorkTile
                  base={{ title: work.title_it, hiddenByClient: !client?.is_published }}
                  clientName={client?.name ?? ""}
                  clientLogo={imageUrl(client?.logo_path)}
                  imageUrl={imageUrl(work.image_path)}
                  services={services(work.services)}
                  result={work.result_it}
                  home={home.get(work.id) ?? null}
                />
              ),
            };
          })}
          trailing={<AddTile href={add} label="Nuovo lavoro" className="min-h-[320px]" />}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyList>Ancora nessun lavoro.</EmptyList>
          <AddTile href={add} label="Nuovo lavoro" className="min-h-[200px]" />
        </div>
      )}

      {(target.edit === "new" || editing) && (
        <Drawer eyebrow={editing ? "Lavoro" : "Nuovo lavoro"} title={editing?.title_it ?? "Aggiungi un lavoro"} closeHref={adminHref("lavori")}>
          {clients.length ? <WorkForm work={editing} clients={clients} clientId={target.client} cancelHref={adminHref("lavori")} /> : <NeedClient />}
          {editing && (
            <DangerZone
              title="Sposta nel cestino"
              description="Sparisce dal sito. Puoi ripristinarlo dal cestino per 30 giorni."
              confirm={`Spostare “${editing.title_it}” nel cestino? Potrai ripristinarlo per 30 giorni.`}
              id={editing.id}
              kind="work"
              action={trashRow}
            />
          )}
        </Drawer>
      )}
    </>
  );
}
