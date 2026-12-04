"use client";

import Image from "next/image";
import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/admin/buttonClass";
import { FIELD_LABEL, Hint } from "@/components/admin/fields";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { compressImage, ImageError } from "@/lib/admin/compress-image";
import { SOLAR_BUCKET } from "@/lib/supabase/env";
import type { ImageFolder } from "@/lib/supabase/storage";

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

interface ImageFieldProps {
  label: string;
  // Submits <name>_path (the file in the solar bucket). The server builds the public URL.
  name: string;
  folder: ImageFolder;
  // "contain" for logos: the whole mark stays visible on a transparent background.
  fit?: "cover" | "contain";
  defaultUrl?: string | null;
  defaultPath?: string | null;
  required?: boolean;
  aspect?: string;
  // Told about every new or removed photo (public URL, "" when removed), e.g. to reset a crop.
  onUrlChange?: (url: string) => void;
  // Replaces the default hint under the buttons (e.g. "PNG trasparente" for logos).
  hint?: string;
}

// Pick a file or drop it on the box: it is compressed, then uploaded straight from the browser to Supabase Storage
// (the admin session is allowed by the bucket policies), so the form only carries the file path.
export default function ImageField({ label, name, folder, fit = "cover", defaultUrl, defaultPath, required, aspect = "aspect-square", onUrlChange, hint }: ImageFieldProps) {
  const [url, setUrl] = useState(defaultPath ? (defaultUrl ?? "") : "");
  const [path, setPath] = useState(defaultPath ?? "");
  const [status, setStatus] = useState<"idle" | "compressing" | "uploading" | "error">("idle");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pathInput = useRef<HTMLInputElement>(null);
  const firstPath = useRef(path);

  // Programmatic value changes fire no event: tell the form, so its unsaved-changes check sees the new photo.
  useEffect(() => {
    if (path !== firstPath.current) pathInput.current?.form?.dispatchEvent(new Event("change", { bubbles: true }));
  }, [path]);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setStatus("compressing");
    let blob: Blob;
    try {
      blob = await compressImage(file);
    } catch (problem) {
      console.error(problem);
      setStatus("error");
      setError(problem instanceof ImageError ? problem.message : `Impossibile elaborare “${file.name}”. Prova con un’altra foto.`);
      return;
    }

    setStatus("uploading");
    const key = `${folder}/${crypto.randomUUID()}.${EXTENSIONS[blob.type] ?? "jpg"}`;
    const supabase = createBrowserSupabase();
    const { error: uploadError } = await supabase.storage.from(SOLAR_BUCKET).upload(key, blob, { cacheControl: "31536000", contentType: blob.type });
    if (uploadError) {
      setStatus("error");
      setError(uploadError.message);
      return;
    }
    // Uploads replaced before saving stay in the bucket until the server sweep (lib/admin/images.ts) removes them.
    const publicUrl = supabase.storage.from(SOLAR_BUCKET).getPublicUrl(key).data.publicUrl;
    setUrl(publicUrl);
    setPath(key);
    onUrlChange?.(publicUrl);
    setStatus("idle");
  };

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    void upload(file);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void upload(event.dataTransfer.files[0]);
  };

  const uploading = status === "compressing" || status === "uploading";

  return (
    <fieldset className="block">
      <legend className={FIELD_LABEL}>
        {label}
        {required && " *"}
      </legend>
      <input ref={pathInput} type="hidden" name={`${name}_path`} value={path} />
      <input ref={input} type="file" accept="image/*,.heic,.heif" onChange={onPick} className="hidden" />

      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-start">
        <div
          role="button"
          tabIndex={0}
          aria-label={url ? `Sostituisci ${label.toLowerCase()}` : `Carica ${label.toLowerCase()}`}
          onClick={() => !uploading && input.current?.click()}
          onKeyDown={(event) => {
            if ((event.key === "Enter" || event.key === " ") && !uploading) {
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
          className={`relative w-40 shrink-0 cursor-pointer overflow-hidden border border-dashed transition-colors ${aspect} ${
            dragging ? "border-accent bg-accent/10" : "border-background/25 bg-background/5 hover:border-background/60"
          }`}
        >
          {url && <Image src={url} alt="" fill sizes="160px" className={`${fit === "contain" ? "object-contain p-3" : "object-cover"} ${uploading ? "opacity-30" : ""}`} unoptimized />}
          {(!url || uploading || dragging) && (
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-3 text-center text-[10px] tracking-wider text-background/60 uppercase">
              {status === "compressing" ? "Compressione…" : uploading ? "Caricamento…" : dragging ? "Rilascia per caricare" : (
                <>
                  <span>Trascina una foto</span>
                  <span className="text-background/40">o clicca per sceglierla</span>
                </>
              )}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => input.current?.click()} disabled={uploading} className={buttonClass("secondary", "sm")}>
              {url ? "Sostituisci foto" : "Scegli foto"}
            </button>
            {url && !required && (
              <button
                type="button"
                onClick={() => {
                  setUrl("");
                  setPath("");
                  onUrlChange?.("");
                }}
                className={buttonClass("ghost", "sm")}
              >
                Rimuovi
              </button>
            )}
          </div>
          {status === "error" && <p className="text-[11px] text-accent">{error}</p>}
          <Hint>{hint ?? "Va bene qualsiasi foto: viene ridimensionata e compressa in automatico. Trascinala nel riquadro o cliccalo."}</Hint>
        </div>
      </div>
    </fieldset>
  );
}
