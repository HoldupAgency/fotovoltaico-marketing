import { SOLAR_BUCKET, SOLAR_VIDEO_BUCKET, SUPABASE_URL } from "./env";

export const IMAGE_FOLDERS = ["logos", "works", "covers", "posters"] as const;
export type ImageFolder = (typeof IMAGE_FOLDERS)[number];
export const VIDEO_FOLDERS = ["showreel", "reels"] as const;
export type VideoFolder = (typeof VIDEO_FOLDERS)[number];

const IMAGE_PATH = /^(logos|works|covers|posters)\/[A-Za-z0-9-]+\.(jpg|png|webp)$/;
const VIDEO_PATH = /^(showreel|reels)\/[A-Za-z0-9-]+\.mp4$/;

// Si accettano solo file caricati dall'uploader dell'admin: un percorso nel bucket, mai un URL libero.
// Lo stesso controllo è nel database (public.is_image_path / is_video_path) e nelle policy di upload.
export function isImagePath(path: string, folder?: ImageFolder): boolean {
  return IMAGE_PATH.test(path) && (!folder || path.startsWith(`${folder}/`));
}

export function isVideoPath(path: string, folder?: VideoFolder): boolean {
  return VIDEO_PATH.test(path) && (!folder || path.startsWith(`${folder}/`));
}

export function imageUrl(path: string | null | undefined): string | null {
  return path ? `${SUPABASE_URL}/storage/v1/object/public/${SOLAR_BUCKET}/${path}` : null;
}

/**
 * Video caricati: serviti da /media/video/… (rewrite in next.config.ts verso Supabase) così la CDN di Vercel li
 * tiene in cache e il traffico verso Supabase (5 GB/mese nel piano Free) si paga una volta per file, non per visita.
 */
export function videoUrl(path: string | null | undefined): string | null {
  return path ? `/media/video/${path}` : null;
}

export function videoStorageUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/${SOLAR_VIDEO_BUCKET}/${path}`;
}
