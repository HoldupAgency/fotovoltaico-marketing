"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useVideoModal } from "./VideoModal";
import type { SolarDict } from "@/lib/solar/i18n";

interface ShowreelProps {
  // Showreel caricato in /admin (servito da /media/video, in cache sulla CDN).
  file: string | null;
  poster: string | null;
  // Link YouTube/Vimeo/Bunny, usato se non c'è un file.
  url: string;
  t: SolarDict["showreel"];
}

/**
 * Card verticale dello showreel in hero: anteprima muta in loop, click = player.
 * L'anteprima si scarica solo quando la card è visibile, e non con "Risparmio dati" attivo: meno traffico.
 */
export default function Showreel({ file, poster, url, t }: ShowreelProps) {
  const openVideo = useVideoModal();
  const ref = useRef<HTMLVideoElement>(null);
  // Senza video né link: segnaposto come le altre sezioni, il click apre "Video in arrivo".
  const preview = file;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [preview]);

  const open = () =>
    openVideo({ title: `${t.label} Fotovoltaico Marketing`, src: file ?? undefined, url: file ? undefined : url || undefined });

  return (
    <button
      type="button"
      onClick={open}
      aria-label={t.aria}
      className="group border-background/15 s-media-placeholder relative block aspect-[9/16] w-full overflow-hidden rounded-[24px] border text-left shadow-[0_40px_120px_-30px_rgba(255,91,31,0.45)]"
    >
      {preview ? (
        <video
          ref={ref}
          src={preview}
          // Il poster passa dall'ottimizzatore di Vercel (in cache), non direttamente da Supabase.
          poster={poster ? `/_next/image?url=${encodeURIComponent(poster)}&w=640&q=75` : undefined}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      ) : (
        poster && (
          <Image src={poster} alt="" fill sizes="360px" className="object-cover" />
        )
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908]/85 via-[#0a0908]/10 to-[#0a0908]/40" />

      <span className="font-s-mono border-background/20 bg-foreground/50 text-background absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase backdrop-blur">
        <i className="s-pill-dot" aria-hidden />
        {t.badge}
      </span>

      <span className="bg-accent absolute top-1/2 left-1/2 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110">
        <svg width="22" height="22" viewBox="0 0 24 24" className="fill-foreground ml-1" aria-hidden>
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>

      <span className="absolute inset-x-0 bottom-0 p-5">
        <span className="font-s-mono text-accent block text-[10px] tracking-[0.14em] uppercase">{t.label}</span>
        <span className="text-background mt-1 block text-[15px] leading-snug font-medium">{t.caption}</span>
      </span>
    </button>
  );
}
