"use client";

import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/admin/buttonClass";
import { FIELD_LABEL, Hint } from "@/components/admin/fields";
import { checkSpace } from "@/lib/admin/actions/usage-actions";
import { compressVideo, VideoError } from "@/lib/admin/compress-video";
import { uploadWithProgress, UploadError } from "@/lib/admin/upload";
import { SOLAR_BUCKET, SOLAR_VIDEO_BUCKET } from "@/lib/supabase/env";
import { imageUrl, videoStorageUrl, type VideoFolder } from "@/lib/supabase/storage";

interface VideoUploadFieldProps {
  label: string;
  // Invia <name>_path (il video nel bucket "solar-video") e <name>_poster_path (il fotogramma, bucket "solar").
  name: string;
  folder: VideoFolder;
  defaultPath?: string | null;
  defaultPosterPath?: string | null;
  aspect?: string;
  hint?: string;
  onChange?: (hasVideo: boolean) => void;
}

type Phase = { step: "idle" } | { step: "compress" | "upload"; progress: number } | { step: "error"; message: string };

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Scegli o trascina un video: viene compresso nel browser (MP4 720p, sotto i 45 MB), poi caricato con il suo
// fotogramma di copertina. Il form riceve solo i percorsi.
export default function VideoUploadField({ label, name, folder, defaultPath, defaultPosterPath, aspect = "aspect-[9/16]", hint, onChange }: VideoUploadFieldProps) {
  const [path, setPath] = useState(defaultPath ?? "");
  const [posterPath, setPosterPath] = useState(defaultPosterPath ?? "");
  const [phase, setPhase] = useState<Phase>({ step: "idle" });
  const [info, setInfo] = useState("");
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pathInput = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);
  const firstPath = useRef(path);

  // I cambi di valore via codice non generano eventi: si avvisa il form (controllo "modifiche non salvate").
  useEffect(() => {
    if (path !== firstPath.current) pathInput.current?.form?.dispatchEvent(new Event("change", { bubbles: true }));
  }, [path]);

  const busy = phase.step === "compress" || phase.step === "upload";

  const process = async (file: File | undefined) => {
    if (!file || busy) return;
    const controller = new AbortController();
    abort.current = controller;
    setInfo("");
    try {
      // Stima prudente: il video compresso pesa al massimo ~45 MB.
      const space = await checkSpace(Math.min(file.size, 45 * 1024 * 1024));
      if (space) throw new UploadError(space);

      setPhase({ step: "compress", progress: 0 });
      const result = await compressVideo(file, (progress) => setPhase({ step: "compress", progress }), controller.signal);

      setPhase({ step: "upload", progress: 0 });
      const id = crypto.randomUUID();
      const videoKey = `${folder}/${id}.mp4`;
      const posterKey = `posters/${id}.jpg`;
      await uploadWithProgress(SOLAR_VIDEO_BUCKET, videoKey, result.video, (progress) => setPhase({ step: "upload", progress: progress * 0.95 }), controller.signal);
      await uploadWithProgress(SOLAR_BUCKET, posterKey, result.poster, () => {}, controller.signal);

      // I caricamenti sostituiti prima del salvataggio restano nel bucket finché la pulizia automatica non li toglie.
      setPath(videoKey);
      setPosterPath(posterKey);
      onChange?.(true);
      setInfo(`${mb(file.size)} → ${mb(result.video.size)} · ${Math.round(result.duration)} s · ${result.width}×${result.height}`);
      setPhase({ step: "idle" });
    } catch (error) {
      console.error(error);
      const message = error instanceof VideoError || error instanceof UploadError ? error.message : "Qualcosa è andato storto. Riprova; se continua, ricarica la pagina.";
      setPhase({ step: "error", message });
    } finally {
      abort.current = null;
    }
  };

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    void process(file);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void process(event.dataTransfer.files[0]);
  };

  const percent = busy ? Math.round(phase.progress * 100) : 0;

  return (
    <fieldset className="block">
      <legend className={FIELD_LABEL}>{label}</legend>
      <input ref={pathInput} type="hidden" name={`${name}_path`} value={path} />
      <input type="hidden" name={`${name}_poster_path`} value={posterPath} />
      <input ref={input} type="file" accept="video/*,.mov,.mp4,.m4v" onChange={onPick} className="hidden" />

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          role="button"
          tabIndex={0}
          aria-label={path ? "Sostituisci il video" : "Carica un video"}
          onClick={() => !busy && input.current?.click()}
          onKeyDown={(event) => {
            if ((event.key === "Enter" || event.key === " ") && !busy) {
              event.preventDefault();
              input.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`relative w-40 shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-dashed transition-colors ${aspect} ${
            dragging ? "border-accent bg-accent/10" : "border-background/25 bg-background/5 hover:border-background/60"
          }`}
        >
          {path && !busy && (
            <video
              key={path}
              src={videoStorageUrl(path)}
              poster={imageUrl(posterPath) ?? undefined}
              muted
              playsInline
              loop
              preload="metadata"
              onMouseEnter={(event) => void event.currentTarget.play().catch(() => {})}
              onMouseLeave={(event) => event.currentTarget.pause()}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {(!path || busy || dragging) && (
            <span className="text-background/70 absolute inset-0 flex flex-col items-center justify-center gap-2 px-3 text-center text-[12px]">
              {busy ? (
                <>
                  <span className="font-s-display text-background text-[28px] font-semibold">{percent}%</span>
                  <span>{phase.step === "compress" ? "Compressione…" : "Caricamento…"}</span>
                </>
              ) : dragging ? (
                "Rilascia per caricare"
              ) : (
                <>
                  <span>Trascina un video</span>
                  <span className="text-background/40">o clicca per sceglierlo</span>
                </>
              )}
            </span>
          )}
          {busy && <span className="bg-accent absolute bottom-0 left-0 h-1 transition-[width]" style={{ width: `${percent}%` }} />}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            {busy ? (
              <button type="button" onClick={() => abort.current?.abort()} className={buttonClass("danger", "sm")}>
                Annulla
              </button>
            ) : (
              <button type="button" onClick={() => input.current?.click()} className={buttonClass("secondary", "sm")}>
                {path ? "Sostituisci video" : "Scegli video"}
              </button>
            )}
            {path && !busy && (
              <button
                type="button"
                onClick={() => {
                  setPath("");
                  setPosterPath("");
                  setInfo("");
                  onChange?.(false);
                }}
                className={buttonClass("ghost", "sm")}
              >
                Rimuovi
              </button>
            )}
          </div>
          {phase.step === "error" && (
            <p role="alert" className="text-accent text-[14px]">
              {phase.message}
            </p>
          )}
          {info && <p className="font-s-mono text-s-muted text-[11px] tracking-[0.1em] uppercase">{info}</p>}
          <Hint>
            {hint ??
              "Qualsiasi video dal telefono o dal computer (MP4, MOV), fino a 5 minuti: viene compresso qui nel browser in MP4 720p sotto i 45 MB, con la copertina presa da un fotogramma. Tieni aperta la pagina finché non finisce."}
          </Hint>
        </div>
      </div>
    </fieldset>
  );
}
