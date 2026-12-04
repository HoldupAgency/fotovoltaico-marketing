// Comprime nel browser i video scelti nell'admin, prima dell'upload: MP4 H.264 + AAC, lato lungo max 1280 px
// (720p: nitido su telefono e desktop per video verticali e showreel), bitrate calcolato per stare sotto il limite.
// Usa WebCodecs (accelerazione hardware) tramite mediabunny: niente server, niente ffmpeg da scaricare.
// Solo browser.

import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  CanvasSink,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
  canEncodeVideo,
} from "mediabunny";

// Il bucket "solar-video" accetta 45 MB per file: si punta a 40 per avere margine.
export const MAX_VIDEO_BYTES = 45 * 1024 * 1024;
const TARGET_BYTES = 40 * 1024 * 1024;
// File scelti oltre questa dimensione non vengono nemmeno aperti (memoria del browser).
export const MAX_INPUT_BYTES = 2 * 1024 * 1024 * 1024;
// Oltre questa durata la qualità a 40 MB diventerebbe scarsa: meglio un link YouTube/Vimeo.
export const MAX_DURATION_S = 5 * 60;

const MAX_SIDE = 1280;
const MAX_VIDEO_BITRATE = 2_500_000;
const MIN_VIDEO_BITRATE = 700_000;
const AUDIO_BITRATE = 128_000;

export class VideoError extends Error {}

export interface CompressedVideo {
  video: Blob;
  poster: Blob;
  duration: number;
  width: number;
  height: number;
}

export function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/") || /\.(mp4|mov|m4v|webm|mkv)$/i.test(file.name);
}

const mb = (bytes: number) => `${Math.round(bytes / 1024 / 1024)} MB`;

async function posterFrom(input: Input, duration: number): Promise<Blob> {
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new VideoError("Il file non contiene una traccia video.");
  const sink = new CanvasSink(track, { width: 720, fit: "contain" });
  // Un fotogramma poco dopo l'inizio: il primo è spesso nero o una dissolvenza.
  const frame = (await sink.getCanvas(Math.min(1, duration / 3))) ?? (await sink.getCanvas(0));
  if (!frame) throw new VideoError("Impossibile leggere un fotogramma per la copertina.");
  const canvas = frame.canvas;
  const blob =
    canvas instanceof HTMLCanvasElement
      ? await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82))
      : await canvas.convertToBlob({ type: "image/jpeg", quality: 0.82 });
  if (!blob) throw new VideoError("Impossibile creare la copertina del video.");
  return blob;
}

export async function compressVideo(file: File, onProgress: (progress: number) => void, signal?: AbortSignal): Promise<CompressedVideo> {
  if (!isVideoFile(file)) throw new VideoError(`“${file.name}” non è un video.`);
  if (file.size > MAX_INPUT_BYTES) throw new VideoError(`“${file.name}” pesa ${mb(file.size)}: il massimo è 2 GB. Accorcialo o esportalo più leggero.`);
  if (typeof VideoEncoder === "undefined" || !(await canEncodeVideo("avc"))) {
    throw new VideoError("Questo browser non riesce a comprimere video. Usa Chrome, Edge o Safari aggiornati.");
  }

  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  let duration: number;
  let track;
  try {
    duration = await input.computeDuration();
    track = await input.getPrimaryVideoTrack();
  } catch (error) {
    throw new VideoError(`Impossibile aprire “${file.name}”. Esportalo come MP4 o MOV e riprova.`, { cause: error });
  }
  if (!track) throw new VideoError(`“${file.name}” non contiene video.`);
  if (duration > MAX_DURATION_S) {
    throw new VideoError(`Il video dura ${Math.round(duration / 60)} minuti: il massimo è 5. Per video lunghi usa un link YouTube o Vimeo.`);
  }

  // Bitrate per stare sotto TARGET_BYTES, senza superare la qualità utile per il web.
  const budget = (TARGET_BYTES * 8) / Math.max(duration, 1) - AUDIO_BITRATE;
  const videoBitrate = Math.min(MAX_VIDEO_BITRATE, budget);
  if (videoBitrate < MIN_VIDEO_BITRATE) throw new VideoError("Il video è troppo lungo per restare leggero. Accorcialo o usa un link YouTube/Vimeo.");

  const landscape = track.displayWidth >= track.displayHeight;
  const size = Math.max(track.displayWidth, track.displayHeight) > MAX_SIDE ? (landscape ? { width: MAX_SIDE } : { height: MAX_SIDE }) : {};

  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const conversion = await Conversion.init({
    input,
    output,
    tracks: "primary",
    video: { ...size, codec: "avc", quality: new Quality({ bitrate: Math.round(videoBitrate) }), forceTranscode: true },
    audio: { codec: "aac", quality: new Quality({ bitrate: AUDIO_BITRATE }) },
    showWarnings: false,
  });
  if (!conversion.isValid) throw new VideoError("Questo formato video non si può convertire nel browser. Esportalo come MP4 (H.264) e riprova.");

  conversion.onProgress = (progress) => onProgress(Math.min(0.99, progress));
  signal?.addEventListener("abort", () => void conversion.cancel(), { once: true });
  try {
    await conversion.execute();
  } catch (error) {
    if (signal?.aborted) throw new VideoError("Caricamento annullato.");
    throw new VideoError("La compressione si è interrotta. Riprova; se succede ancora, esporta il video come MP4 e riprova.", { cause: error });
  }
  if (!target.buffer) throw new VideoError("La compressione non ha prodotto un file. Riprova.");
  const video = new Blob([target.buffer], { type: "video/mp4" });
  if (video.size > MAX_VIDEO_BYTES) throw new VideoError(`Anche compresso pesa ${mb(video.size)} (massimo 45 MB). Accorcia il video e riprova.`);

  // Il poster si legge dal file compresso (già 720p).
  const posterInput = new Input({ source: new BlobSource(video), formats: ALL_FORMATS });
  const poster = await posterFrom(posterInput, duration);
  const outTrack = await posterInput.getPrimaryVideoTrack();
  onProgress(1);
  return { video, poster, duration, width: outTrack?.displayWidth ?? 0, height: outTrack?.displayHeight ?? 0 };
}
