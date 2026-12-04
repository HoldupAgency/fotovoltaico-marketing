"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { toEmbedUrl } from "@/lib/solar/videoEmbed";

interface VideoPayload {
  title: string;
  /** Link YouTube / Vimeo / Bunny */
  url?: string;
  /** File locale (es. placeholder showreel) */
  src?: string;
  /** Formato del player: verticale (9:16) o orizzontale (16:9) */
  vertical?: boolean;
}

const VideoModalContext = createContext<(v: VideoPayload) => void>(() => {});

export function useVideoModal() {
  return useContext(VideoModalContext);
}

export function VideoModalProvider({ children, labels }: { children: ReactNode; labels: { close: string; comingSoon: string } }) {
  const [video, setVideo] = useState<VideoPayload | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((v: VideoPayload) => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setVideo(v);
  }, []);

  const close = useCallback(() => {
    const box = boxRef.current;
    const back = backRef.current;
    if (!box || !back || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVideo(null);
      return;
    }
    gsap.to(box, { y: 30, opacity: 0, scale: 0.97, duration: 0.3, ease: "power2.in" });
    gsap.to(back, { opacity: 0, duration: 0.3, onComplete: () => setVideo(null) });
  }, []);

  useEffect(() => {
    if (!video) {
      lastFocus.current?.focus?.();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(backRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 });
      gsap.fromTo(
        boxRef.current,
        { y: 40, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "expo.out" },
      );
    }

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [video, close]);

  // Un video caricato (src) ha la precedenza sul link esterno.
  const embed = !video?.src && video?.url ? toEmbedUrl(video.url) : null;
  const vertical = video?.vertical ?? true;

  return (
    <VideoModalContext.Provider value={open}>
      {children}
      {video && (
        <div role="dialog" aria-modal="true" aria-label={video.title} className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div ref={backRef} onClick={close} className="absolute inset-0 bg-[#0a0908]/85 backdrop-blur-md" />
          <div
            ref={boxRef}
            className={`relative w-full overflow-hidden rounded-[22px] border border-s-line bg-s-surface ${
              vertical ? "aspect-[9/16] max-h-[86svh] max-w-[min(420px,calc(86svh*9/16))]" : "aspect-video max-w-[1100px]"
            }`}
          >
            {embed ? (
              <iframe
                src={embed}
                title={video.title}
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            ) : video.src ? (
              <video src={video.src} autoPlay controls playsInline className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="s-media-placeholder absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
                <span className="font-s-mono text-accent text-[11px] tracking-[0.16em] uppercase">{labels.comingSoon}</span>
                <p className="text-background/80 max-w-[260px] text-[15px]">{video.title}</p>
              </div>
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={labels.close}
              className="bg-foreground/70 text-background hover:bg-accent absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </VideoModalContext.Provider>
  );
}
