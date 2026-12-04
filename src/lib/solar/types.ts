import type { Localized } from "@/lib/solar/i18n";

// Tipi di Holdup Solar, senza dipendenze server: li usano anche i componenti client (VideoGrid, form admin).

/* ---------------------------------------------------------------- Righe del database */

export type VideoCategory = "ads" | "authority" | "product";
export const VIDEO_CATEGORIES: readonly VideoCategory[] = ["ads", "authority", "product"];

export interface Trashable {
  id: string;
  position: number;
  is_published: boolean;
  deleted_at: string | null;
  updated_at: string;
}

export interface ClientRow extends Trashable {
  slug: string;
  name: string;
  sector_it: string;
  sector_en: string;
  description_it: string;
  description_en: string;
  logo_path: string | null;
  website: string;
}

export interface WorkRow extends Trashable {
  client_id: string;
  title_it: string;
  title_en: string;
  services: unknown;
  image_path: string | null;
  video_url: string;
  description_it: string;
  description_en: string;
  result_it: string;
  result_en: string;
}

export interface VideoRow extends Trashable {
  client_id: string;
  title_it: string;
  title_en: string;
  category: VideoCategory;
  url: string;
  cover_path: string | null;
  // Video caricato (ha la precedenza su url) e il suo fotogramma di copertina.
  video_path: string | null;
  poster_path: string | null;
}

export interface CaseStudyRow extends Trashable {
  slug: string;
  client_id: string;
  title: string;
  sector_it: string;
  sector_en: string;
  subtitle_it: string;
  subtitle_en: string;
  highlight_value: string;
  highlight_label_it: string;
  highlight_label_en: string;
  situation_it: string;
  situation_en: string;
  actions: unknown;
  results: unknown;
  quote_it: string;
  quote_en: string;
  quote_author: string;
  video_ids: string[];
  created_at: string;
}

export interface SettingsRow {
  stats: unknown;
  showreel_url: string;
  showreel_path: string | null;
  showreel_poster_path: string | null;
  phone: string;
  email: string;
  updated_at: string;
}

/* ---------------------------------------------------------------- Modello usato dalle pagine */

export interface ClientRef {
  slug: string;
  name: string;
  sector: Localized;
  logoUrl: string | null;
}

export interface SolarClient extends ClientRef {
  id: string;
  description: Localized;
  website: string;
  worksCount: number;
  videosCount: number;
  /** Ultima modifica (ISO): lastmod della sitemap e dateModified del JSON-LD */
  updatedAt: string;
  /** Solo in anteprima admin: non visibile ai visitatori */
  hidden?: boolean;
}

export interface SolarWork {
  id: string;
  title: Localized;
  client: ClientRef;
  services: Localized[];
  imageUrl: string | null;
  videoUrl: string;
  description: Localized;
  result: Localized;
  updatedAt: string;
  hidden?: boolean;
}

export interface SolarVideo {
  id: string;
  title: Localized;
  client: ClientRef;
  category: VideoCategory;
  url: string;
  // Video caricato (servito da /media/video/…); se presente si usa al posto di url.
  fileUrl: string | null;
  coverUrl: string | null;
  updatedAt: string;
  hidden?: boolean;
}

export interface SolarCaseStudy {
  id: string;
  slug: string;
  client: ClientRef;
  title: string;
  sector: Localized;
  subtitle: Localized;
  highlight: { value: string; label: Localized };
  situation: Localized;
  actions: Localized[];
  results: { value: string; label: Localized }[];
  quote: { text: Localized; author: string } | null;
  videos: SolarVideo[];
  createdAt: string;
  updatedAt: string;
  hidden?: boolean;
}

export interface SolarStat {
  value: number;
  suffix: string;
  label: Localized;
}

export interface SolarSettings {
  stats: SolarStat[];
  showreelUrl: string;
  // Showreel caricato in /admin (ha la precedenza sul link) e il suo poster.
  showreelFile: string | null;
  showreelPoster: string | null;
  phone: string;
  email: string;
  updatedAt: string | null;
}

export interface SolarContent {
  settings: SolarSettings;
  clients: SolarClient[];
  works: SolarWork[];
  videos: SolarVideo[];
  caseStudies: SolarCaseStudy[];
}

