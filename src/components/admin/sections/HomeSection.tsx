import Link from "next/link";
import type { ReactNode } from "react";
import HomeForm from "@/components/admin/forms/HomeForm";
import UsageMeter from "@/components/admin/ui/UsageMeter";
import { readUsage } from "@/lib/admin/read-usage";
import { ClientMark, MonoLabel } from "@/components/solar/ui";
import { SectionHeader } from "@/components/admin/ui/AdminShell";
import type { AdminSupabase } from "@/lib/admin/auth";
import { type AdminSection, adminHref } from "@/lib/admin/links";
import { CATEGORY_LABEL, HOME_LIMITS } from "@/lib/solar/labels";
import type { SettingsRow } from "@/lib/solar/types";
import { imageUrl } from "@/lib/supabase/storage";
import { byId, clientsInfo, homeLabels, loadCases, loadVideos, loadWorks } from "./data";

function Block({ step, title, section, note, children }: { step: string; title: string; section: AdminSection; note: string; children: ReactNode }) {
  return (
    <section className="border-s-line border-t py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <MonoLabel className="text-accent">{step}</MonoLabel>
          <h2 className="text-background mt-1 text-[26px] leading-tight">{title}</h2>
          <p className="text-background/50 mt-1 text-[14px]">{note}</p>
        </div>
        <Link href={adminHref(section)} className="text-background hover:text-accent text-[14px] transition-colors">
          Gestisci →
        </Link>
      </div>
      {children}
    </section>
  );
}

// La home di Holdup Solar sezione per sezione: cosa si modifica qui (showreel, numeri) e cosa arriva dalle altre sezioni.
export default async function HomeSection({ supabase }: { supabase: AdminSupabase }) {
  const [{ data: settings }, clients, works, videos, cases, usage] = await Promise.all([
    supabase.from("solar_settings").select("stats, showreel_url, showreel_path, showreel_poster_path, phone, email").maybeSingle<SettingsRow>(),
    clientsInfo(supabase),
    loadWorks(supabase),
    loadVideos(supabase),
    loadCases(supabase),
    readUsage(supabase),
  ]);
  const clientById = byId(clients);
  const liveClients = clients.filter((client) => client.is_published);
  const homeWorks = works.filter((work) => homeLabels(works, clientById, HOME_LIMITS.works).has(work.id));
  const homeVideos = videos.filter((video) => homeLabels(videos, clientById, HOME_LIMITS.videos).has(video.id));
  const homeCase = cases.find((cs) => homeLabels(cases, clientById, HOME_LIMITS.cases).has(cs.id));

  return (
    <>
      <SectionHeader
        eyebrow="Home Fotovoltaico Marketing"
        title="La pagina, sezione per sezione."
        description="Showreel e numeri si modificano qui. Loghi, lavori, video e case study arrivano dalle loro sezioni: qui vedi cosa compare in home in questo momento."
      />

      <HomeForm settings={settings} />

      <section className="mt-14">
        <div className="font-s-mono text-s-muted mb-4 flex items-center gap-3 text-[11px] tracking-[0.16em] uppercase">
          <span className="s-bar" aria-hidden />
          Consumi
        </div>
        <UsageMeter usage={usage} />
      </section>

      <div className="mt-14">
        <Block step="01 · Barra loghi" title="I brand che seguiamo" section="clienti" note={`${liveClients.length} brand online, nell’ordine della sezione Clienti.`}>
          <div className="border-s-line flex flex-wrap items-center gap-x-10 gap-y-4 rounded-[20px] border px-6 py-6">
            {liveClients.length ? (
              liveClients.map((client) => (
                <ClientMark key={client.id} name={client.name} logo={imageUrl(client.logo_path)} className="text-background/70 max-h-8 text-[22px]" />
              ))
            ) : (
              <p className="text-background/40 text-[14px]">Nessun cliente online.</p>
            )}
          </div>
        </Block>

        <Block step="02 · Lavori" title="Cosa abbiamo fatto, per chi" section="lavori" note="I primi tre lavori visibili; il primo è la card grande.">
          <div className="grid gap-3 md:grid-cols-12">
            {homeWorks.map((work, index) => (
              <Link
                key={work.id}
                href={adminHref("lavori", { edit: work.id })}
                className={`border-s-line bg-s-surface hover:border-accent/50 group relative overflow-hidden rounded-[20px] border transition-colors ${index === 0 ? "md:col-span-6 md:row-span-2" : "md:col-span-6"}`}
              >
                <div className={`relative ${index === 0 ? "aspect-[16/10] md:aspect-auto md:h-full md:min-h-[260px]" : "aspect-[16/6]"}`}>
                  {work.image_path ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl(work.image_path)!} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="s-media-placeholder absolute inset-0" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908]/90 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <MonoLabel className="text-accent">{clientById.get(work.client_id)?.name}</MonoLabel>
                    <p className="font-s-display text-background group-hover:text-accent mt-1 text-[20px] leading-tight font-semibold">{work.title_it}</p>
                  </div>
                </div>
              </Link>
            ))}
            {!homeWorks.length && <p className="text-background/40 text-[14px]">Nessun lavoro online.</p>}
          </div>
        </Block>

        <Block step="03 · Video" title="Un angolo per ogni lead" section="video" note="I primi otto video visibili.">
          <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
            {homeVideos.map((video) => (
              <Link
                key={video.id}
                href={adminHref("video", { edit: video.id })}
                className="border-s-line hover:border-accent/60 relative aspect-[9/16] overflow-hidden rounded-xl border transition-colors"
                title={video.title_it || CATEGORY_LABEL[video.category].label}
              >
                {video.cover_path || video.poster_path ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl(video.cover_path ?? video.poster_path)!} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="s-media-placeholder absolute inset-0" />
                )}
                <span className="font-s-mono text-background absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0908] to-transparent p-2 text-[9px] tracking-[0.1em] uppercase">
                  {CATEGORY_LABEL[video.category].label}
                </span>
              </Link>
            ))}
            {!homeVideos.length && <p className="text-background/40 col-span-full text-[14px]">Nessun video online.</p>}
          </div>
        </Block>

        <Block step="04 · Case study" title="Un sistema, in numeri" section="case-study" note="Il primo case study visibile.">
          {homeCase ? (
            <Link
              href={adminHref("case-study", { edit: homeCase.id })}
              className="border-s-line bg-s-surface hover:border-accent/50 flex flex-wrap items-end justify-between gap-6 rounded-[20px] border p-6 transition-colors"
            >
              <div>
                <MonoLabel className="text-s-muted">{clientById.get(homeCase.client_id)?.name}</MonoLabel>
                <p className="font-s-display text-background mt-1 text-[26px] font-semibold">{homeCase.title}</p>
              </div>
              {homeCase.highlight_value && <p className="font-s-display text-accent text-[56px] leading-none font-semibold tracking-[-0.04em]">{homeCase.highlight_value}</p>}
            </Link>
          ) : (
            <p className="text-background/40 text-[14px]">Nessun case study online.</p>
          )}
        </Block>
      </div>
    </>
  );
}
