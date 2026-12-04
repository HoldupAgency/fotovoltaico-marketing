import CaseForm from "@/components/admin/forms/CaseForm";
import DangerZone from "@/components/admin/panels/DangerZone";
import EmptyList from "@/components/admin/panels/EmptyList";
import StagedGrid from "@/components/admin/StagedGrid";
import { SectionHeader } from "@/components/admin/ui/AdminShell";
import Drawer from "@/components/admin/ui/Drawer";
import { AddTile, CaseTile } from "@/components/admin/ui/tiles";
import { trashRow } from "@/lib/admin/actions/solar-actions";
import type { AdminSupabase } from "@/lib/admin/auth";
import { type AdminTarget, adminHref } from "@/lib/admin/links";
import { CATEGORY_LABEL, HOME_LIMITS } from "@/lib/solar/labels";
import { byId, clientsInfo, homeLabels, loadCases, loadVideos } from "./data";
import NeedClient from "./NeedClient";

export default async function CasesSection({ supabase, target }: { supabase: AdminSupabase; target: AdminTarget }) {
  const [cases, clients] = await Promise.all([loadCases(supabase), clientsInfo(supabase)]);
  const clientById = byId(clients);
  const home = homeLabels(cases, clientById, HOME_LIMITS.cases);
  const editing = target.edit && target.edit !== "new" ? cases.find((cs) => cs.id === target.edit) : undefined;
  const add = adminHref("case-study", { edit: "new" });
  const open = target.edit === "new" || Boolean(editing);
  const videos = open ? await loadVideos(supabase) : [];

  return (
    <>
      <SectionHeader
        eyebrow="Case study"
        title="Risultati in numeri."
        description="Pochi casi, impilati come sulla pagina Case study. Il primo visibile compare anche in home. Ognuno segue la stessa struttura: situazione iniziale, cosa abbiamo fatto, risultati."
      />

      {cases.length ? (
        <StagedGrid
          list="cases"
          layout="list"
          className="space-y-4"
          items={cases.map((cs) => {
            const client = clientById.get(cs.client_id);
            return {
              id: cs.id,
              title: cs.title,
              published: cs.is_published,
              editHref: adminHref("case-study", { edit: cs.id }),
              content: (
                <CaseTile
                  base={{ title: cs.title, hiddenByClient: !client?.is_published }}
                  clientName={client?.name ?? ""}
                  highlight={cs.highlight_value}
                  highlightLabel={cs.highlight_label_it}
                  subtitle={cs.subtitle_it}
                  actions={Array.isArray(cs.actions) ? cs.actions.length : 0}
                  home={home.get(cs.id) ?? null}
                />
              ),
            };
          })}
          trailing={<AddTile href={add} label="Nuovo case study" className="min-h-[140px]" />}
        />
      ) : (
        <div className="space-y-4">
          <EmptyList>Ancora nessun case study.</EmptyList>
          <AddTile href={add} label="Nuovo case study" className="min-h-[140px]" />
        </div>
      )}

      {open && (
        <Drawer eyebrow={editing ? "Case study" : "Nuovo case study"} title={editing?.title ?? "Aggiungi un case study"} closeHref={adminHref("case-study")}>
          {clients.length ? (
            <CaseForm
              cs={editing}
              clients={clients}
              videos={videos.map((video) => ({
                id: video.id,
                clientId: video.client_id,
                label: `${clientById.get(video.client_id)?.name ?? ""} · ${video.title_it || CATEGORY_LABEL[video.category].label}`,
              }))}
              cancelHref={adminHref("case-study")}
            />
          ) : (
            <NeedClient />
          )}
          {editing && (
            <DangerZone
              title="Sposta nel cestino"
              description="Sparisce dal sito. Puoi ripristinarlo dal cestino per 30 giorni."
              confirm={`Spostare “${editing.title}” nel cestino? Potrai ripristinarlo per 30 giorni.`}
              id={editing.id}
              kind="case"
              action={trashRow}
            />
          )}
        </Drawer>
      )}
    </>
  );
}
