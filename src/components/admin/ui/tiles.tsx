import Link from "next/link";
import type { ReactNode } from "react";
import { ClientMark, MonoLabel } from "@/components/solar/ui";
import { CATEGORY_LABEL } from "@/lib/solar/labels";
import type { VideoCategory } from "@/lib/solar/types";
import { IconPlay, IconPlus } from "./icons";

/* Card dell'admin: stessa grafica delle card del sito Holdup Solar, più maniglia (in alto a sinistra, da
   SortableGrid), azioni (in alto a destra) e stato. Clic sulla card = modifica. */

// Il contenuto è pubblicato ma il suo cliente è nascosto: non compare comunque sul sito.
// (Pubblicato/nascosto del contenuto stesso lo mostra StagedGrid, anche per le modifiche non ancora salvate.)
export function StatusPill({ hiddenByClient }: { hiddenByClient?: boolean }) {
  if (!hiddenByClient) return null;
  return (
    <span className="font-s-mono border-accent/60 text-accent bg-foreground/70 rounded-full border px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase backdrop-blur">
      Cliente nascosto
    </span>
  );
}

// Posizione rispetto alla home di Solar: i primi N elementi compaiono anche lì.
export function HomeBadge({ label }: { label: string | null }) {
  if (!label) return null;
  return (
    <span className="font-s-mono border-accent/50 bg-foreground/70 text-accent rounded-full border px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase backdrop-blur">
      {label}
    </span>
  );
}

interface TileBase {
  title: string;
  hiddenByClient?: boolean;
}

// Solo grafica: maniglia, azioni e stato (anche quelli non salvati) li aggiunge StagedGrid.
function TileFrame({ base, className, children }: { base: TileBase; className: string; children: ReactNode }) {
  return (
    <div className={`group border-s-line relative h-full overflow-hidden rounded-[20px] border transition-colors hover:border-accent/50 ${className} ${base.hiddenByClient ? "opacity-60" : ""}`}>
      {children}
    </div>
  );
}

/* ---------------- Cliente: cella della griglia loghi ---------------- */

export function ClientTile({ base, name, logoUrl, sector, description, works, videos }: { base: TileBase; name: string; logoUrl: string | null; sector: string; description: string; works: number; videos: number }) {
  return (
    <TileFrame base={base} className="bg-foreground">
      <div className="flex h-full min-h-[280px] flex-col justify-between gap-6 p-6 pt-16">
        <div className="flex min-h-[72px] items-center">
          <ClientMark name={name} logo={logoUrl} className="text-background group-hover:text-accent max-h-16 max-w-[80%] text-[32px] leading-none transition-colors" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {sector && <MonoLabel className="text-accent">{sector}</MonoLabel>}

          </div>
          {description && <p className="text-background/60 line-clamp-2 text-[14px] leading-relaxed">{description}</p>}
          <MonoLabel className="text-s-muted">
            {works} {works === 1 ? "lavoro" : "lavori"} · {videos} video
          </MonoLabel>
        </div>
      </div>
    </TileFrame>
  );
}

/* ---------------- Lavoro: card 16:10 come sul sito ---------------- */

export function WorkTile({
  base,
  clientName,
  clientLogo,
  imageUrl,
  services,
  result,
  home,
}: {
  base: TileBase;
  clientName: string;
  clientLogo: string | null;
  imageUrl: string | null;
  services: string[];
  result: string;
  home: string | null;
}) {
  return (
    <TileFrame base={base} className="bg-s-surface">
      <div className="relative aspect-[16/10] overflow-hidden">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="s-media-placeholder absolute inset-0">
            <ClientMark name={clientName} logo={clientLogo} className="text-background/90 absolute bottom-5 left-5 max-h-10 text-[32px] leading-none" />
          </div>
        )}
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
          <HomeBadge label={home} />
            <StatusPill hiddenByClient={base.hiddenByClient} />
        </div>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <div>
          <MonoLabel className="text-accent">{clientName}</MonoLabel>
          <h3 className="text-background mt-1.5 text-[22px] leading-[1.1]">{base.title}</h3>
        </div>
        <div className="border-s-line flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <ul className="flex flex-wrap gap-1.5">
            {services.map((service) => (
              <li key={service} className="border-background/15 text-background/70 rounded-full border px-2.5 py-0.5 text-[12px]">
                {service}
              </li>
            ))}
          </ul>
          {result && !/^\[.*\]$/.test(result) && <span className="font-s-display text-accent text-[16px] font-semibold">{result}</span>}
        </div>
      </div>
    </TileFrame>
  );
}

/* ---------------- Video: card verticale 9:16 come sul sito ---------------- */

export function VideoTile({ base, clientName, category, coverUrl, hasUrl, home }: { base: TileBase; clientName: string; category: VideoCategory; coverUrl: string | null; hasUrl: boolean; home: string | null }) {
  return (
    <TileFrame base={base} className="bg-s-surface">
      <div className="relative aspect-[9/16]">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="s-media-placeholder absolute inset-0" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908]/90 via-transparent to-transparent" />
        <span className="bg-background/10 border-background/25 absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md">
          <IconPlay />
        </span>
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-4">
          <div className="flex flex-wrap gap-1.5">
            <span className="font-s-mono bg-foreground/60 text-background rounded-full px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase backdrop-blur">
              {CATEGORY_LABEL[category].label}
            </span>
            <HomeBadge label={home} />
            <StatusPill hiddenByClient={base.hiddenByClient} />
            {!hasUrl && <span className="font-s-mono text-background/80 rounded-full border border-dashed border-background/40 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase">Senza link</span>}
          </div>
          <MonoLabel className="text-accent">{clientName}</MonoLabel>
          <p className="text-background text-[14px] leading-snug font-medium">{base.title}</p>
        </div>
      </div>
    </TileFrame>
  );
}

/* ---------------- Case study: card larga come sul sito ---------------- */

export function CaseTile({ base, clientName, highlight, highlightLabel, subtitle, actions, home }: { base: TileBase; clientName: string; highlight: string; highlightLabel: string; subtitle: string; actions: number; home: string | null }) {
  return (
    <TileFrame base={base} className="bg-s-surface">
      <div className="relative grid gap-6 p-6 pt-16 md:grid-cols-12 md:p-8 md:pt-16">
        <div className="s-glow -bottom-1/2 -left-1/4 h-[360px] w-[360px] opacity-50" aria-hidden />
        <div className="relative md:col-span-5">
          {highlight ? (
            <>
              <p className="font-s-display text-background text-[72px] leading-[0.85] font-semibold tracking-[-0.05em] md:text-[96px]">{highlight}</p>
              <MonoLabel className="text-accent mt-3 block">{highlightLabel}</MonoLabel>
            </>
          ) : (
            <p className="text-background/40 text-[15px]">Nessun numero in evidenza</p>
          )}
        </div>
        <div className="relative flex flex-col gap-3 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <MonoLabel className="text-s-muted">{clientName}</MonoLabel>
            <HomeBadge label={home} />
            <StatusPill hiddenByClient={base.hiddenByClient} />
          </div>
          <h3 className="text-background text-[28px] leading-[1.05] md:text-[34px]">{base.title}</h3>
          {subtitle && <p className="text-background/65 line-clamp-3 text-[15px] leading-relaxed">{subtitle}</p>}
          <MonoLabel className="text-s-muted">{actions} azioni · situazione → azioni → risultati</MonoLabel>
        </div>
      </div>
    </TileFrame>
  );
}

/* ---------------- "+ Aggiungi": ultima cella della griglia ---------------- */

export function AddTile({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      scroll={false}
      className={`group border-background/20 hover:border-accent hover:bg-accent/5 flex h-full flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed p-6 text-center transition-colors ${className}`}
    >
      <span className="bg-accent text-foreground flex size-12 items-center justify-center rounded-full transition-transform group-hover:scale-110">
        <IconPlus />
      </span>
      <span className="text-background text-[15px] font-medium">{label}</span>
    </Link>
  );
}
