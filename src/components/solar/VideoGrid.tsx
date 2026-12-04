"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locales";
import { VIDEO_CATEGORIES, type SolarVideo, type VideoCategory } from "@/lib/solar/types";
import { tr, type SolarDict } from "@/lib/solar/i18n";
import { useVideoModal } from "./VideoModal";
import Reveal from "./Reveal";

type VideoLabels = SolarDict["videos"];

/** Titolo mostrato: se il video non ha titolo usa "Categoria · Cliente" */
function videoLabel(v: SolarVideo, locale: Locale, t: VideoLabels) {
  return tr(v.title, locale) || `${t.categories[v.category]} · ${v.client.name}`;
}

function VideoCard({ video, index, locale, t }: { video: SolarVideo; index: number; locale: Locale; t: VideoLabels }) {
  const openVideo = useVideoModal();
  const label = videoLabel(video, locale, t);

  return (
    <button
      type="button"
      onClick={() => openVideo({ title: label, url: video.url, src: video.fileUrl ?? undefined })}
      aria-label={`${t.watch}: ${label}`}
      className="group border-s-line relative block aspect-[9/16] w-full overflow-hidden rounded-[18px] border text-left"
    >
      {video.coverUrl ? (
        <Image
          src={video.coverUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
      ) : (
        <div className="s-media-placeholder absolute inset-0 transition-transform duration-700 group-hover:scale-[1.05]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908]/90 via-transparent to-[#0a0908]/30" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4">
        <span className="font-s-mono bg-foreground/60 text-background rounded-full px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase backdrop-blur">
          {t.categories[video.category]}
        </span>
        {video.hidden ? (
          <span className="font-s-mono bg-accent text-foreground rounded-full px-2 py-1 text-[9px] tracking-[0.14em] uppercase">Nascosto</span>
        ) : (
          <span className="font-s-mono text-background/50 text-[10px]">{String(index + 1).padStart(2, "0")}</span>
        )}
      </div>

      <span className="bg-background/10 border-background/25 group-hover:bg-accent group-hover:border-accent absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 group-hover:scale-110">
        <svg width="18" height="18" viewBox="0 0 24 24" className="fill-background group-hover:fill-foreground ml-0.5 transition-colors" aria-hidden>
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>

      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="font-s-mono text-accent text-[10px] tracking-[0.14em] uppercase">{video.client.name}</p>
        <p className="text-background mt-1 text-[14px] leading-snug font-medium">{label}</p>
      </div>
    </button>
  );
}

function FilterChips<T extends string>({
  label,
  allLabel,
  options,
  value,
  onChange,
  format,
}: {
  label: string;
  allLabel: string;
  options: T[];
  value: T | "all";
  onChange: (v: T | "all") => void;
  format: (v: T) => string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {(["all", ...options] as (T | "all")[]).map((o) => {
        const active = value === o;
        return (
          <button
            key={o}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o)}
            className={`rounded-full border px-4 py-2 text-[13px] transition-colors duration-200 ${
              active
                ? "bg-accent border-accent text-foreground"
                : "border-background/15 text-background/70 hover:border-background/40 hover:text-background"
            }`}
          >
            {o === "all" ? allLabel : format(o as T)}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Libreria video verticali con filtro per tipo e (opzionale) per cliente.
 */
export default function VideoGrid({
  videos,
  locale,
  t,
  limit,
  showClientFilter = false,
  showCategoryFilter = true,
}: {
  videos: SolarVideo[];
  locale: Locale;
  t: VideoLabels;
  limit?: number;
  showClientFilter?: boolean;
  showCategoryFilter?: boolean;
}) {
  const [cat, setCat] = useState<VideoCategory | "all">("all");
  const [client, setClient] = useState<string | "all">("all");

  // Clienti presenti nei video, nell'ordine in cui compaiono.
  const clientNames = useMemo(() => new Map(videos.map((v) => [v.client.slug, v.client.name])), [videos]);
  const categories = useMemo(() => VIDEO_CATEGORIES.filter((c) => videos.some((v) => v.category === c)), [videos]);

  const filtered = videos
    .filter((v) => (cat === "all" || v.category === cat) && (client === "all" || v.client.slug === client))
    .slice(0, limit);

  return (
    <div>
      {(showCategoryFilter || showClientFilter) && (
        <div className="mb-8 flex flex-col gap-4 md:mb-10">
          {showCategoryFilter && categories.length > 1 && (
            <FilterChips label={t.filterType} allLabel={t.all} options={categories} value={cat} onChange={setCat} format={(c) => t.categories[c]} />
          )}
          {showClientFilter && clientNames.size > 1 && (
            <FilterChips
              label={t.filterClient}
              allLabel={t.all}
              options={[...clientNames.keys()]}
              value={client}
              onChange={setClient}
              format={(slug) => clientNames.get(slug) ?? slug}
            />
          )}
        </div>
      )}

      {filtered.length ? (
        <Reveal key={`${cat}-${client}`} stagger className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {filtered.map((v, i) => (
            <VideoCard key={v.id} video={v} index={i} locale={locale} t={t} />
          ))}
        </Reveal>
      ) : (
        <p className="text-s-muted border-s-line rounded-[18px] border border-dashed p-10 text-center">{t.empty}</p>
      )}
    </div>
  );
}
