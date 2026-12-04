import VideoForm from "@/components/admin/forms/VideoForm";
import DangerZone from "@/components/admin/panels/DangerZone";
import EmptyList from "@/components/admin/panels/EmptyList";
import StagedGrid from "@/components/admin/StagedGrid";
import { SectionHeader } from "@/components/admin/ui/AdminShell";
import Drawer from "@/components/admin/ui/Drawer";
import { AddTile, VideoTile } from "@/components/admin/ui/tiles";
import { trashRow } from "@/lib/admin/actions/solar-actions";
import type { AdminSupabase } from "@/lib/admin/auth";
import { type AdminTarget, adminHref } from "@/lib/admin/links";
import { CATEGORY_LABEL, HOME_LIMITS } from "@/lib/solar/labels";
import { imageUrl } from "@/lib/supabase/storage";
import { byId, clientsInfo, homeLabels, loadVideos } from "./data";
import NeedClient from "./NeedClient";

export default async function VideosSection({ supabase, target }: { supabase: AdminSupabase; target: AdminTarget }) {
  const [videos, clients] = await Promise.all([loadVideos(supabase), clientsInfo(supabase)]);
  const clientById = byId(clients);
  const home = homeLabels(videos, clientById, HOME_LIMITS.videos);
  const editing = target.edit && target.edit !== "new" ? videos.find((video) => video.id === target.edit) : undefined;
  const add = adminHref("video", { edit: "new" });
  const titleOf = (title: string, category: keyof typeof CATEGORY_LABEL, client?: string) => title || `${CATEGORY_LABEL[category].label} · ${client ?? ""}`;

  return (
    <>
      <SectionHeader
        eyebrow="Libreria video"
        title="Un angolo per ogni lead."
        description={
          <>
            I video verticali della pagina Video, nello stesso ordine; i primi otto visibili compaiono anche in home. I video stanno su YouTube, Vimeo o Bunny: qui incolli il link e
            carichi una copertina 9:16.
          </>
        }
      />

      {videos.length ? (
        <StagedGrid
          list="videos"
          className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          items={videos.map((video) => {
            const client = clientById.get(video.client_id);
            const title = titleOf(video.title_it, video.category, client?.name);
            return {
              id: video.id,
              title,
              published: video.is_published,
              editHref: adminHref("video", { edit: video.id }),
              content: (
                <VideoTile
                  base={{ title, hiddenByClient: !client?.is_published }}
                  clientName={client?.name ?? ""}
                  category={video.category}
                  coverUrl={imageUrl(video.cover_path ?? video.poster_path)}
                  hasUrl={Boolean(video.url || video.video_path)}
                  home={home.get(video.id) ?? null}
                />
              ),
            };
          })}
          trailing={<AddTile href={add} label="Nuovo video" className="aspect-[9/16]" />}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <AddTile href={add} label="Nuovo video" className="aspect-[9/16]" />
          <div className="col-span-1 md:col-span-3">
            <EmptyList>Ancora nessun video.</EmptyList>
          </div>
        </div>
      )}

      {(target.edit === "new" || editing) && (
        <Drawer
          eyebrow={editing ? "Video" : "Nuovo video"}
          title={editing ? titleOf(editing.title_it, editing.category, clientById.get(editing.client_id)?.name) : "Aggiungi un video"}
          closeHref={adminHref("video")}
        >
          {clients.length ? <VideoForm video={editing} clients={clients} clientId={target.client} cancelHref={adminHref("video")} /> : <NeedClient />}
          {editing && (
            <DangerZone
              title="Sposta nel cestino"
              description="Sparisce dal sito, anche dai case study che lo mostrano. Puoi ripristinarlo dal cestino per 30 giorni."
              confirm="Spostare questo video nel cestino? Sparisce anche dai case study che lo mostrano. Potrai ripristinarlo per 30 giorni."
              id={editing.id}
              kind="video"
              action={trashRow}
            />
          )}
        </Drawer>
      )}
    </>
  );
}
