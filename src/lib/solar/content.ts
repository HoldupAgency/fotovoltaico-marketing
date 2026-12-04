import type { SupabaseClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Localized } from "@/lib/solar/i18n";
import type {
  CaseStudyRow,
  ClientRef,
  ClientRow,
  SettingsRow,
  SolarCaseStudy,
  SolarClient,
  SolarContent,
  SolarSettings,
  SolarStat,
  SolarVideo,
  SolarWork,
  Trashable,
  VideoRow,
  WorkRow,
} from "@/lib/solar/types";

export * from "@/lib/solar/types";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { imageUrl, videoUrl } from "@/lib/supabase/storage";

/**
 * Contenuti di Holdup Solar, letti da Supabase e gestiti da /admin.
 *
 * Salvare in /admin chiama updateTag(SOLAR_TAG) (lib/admin/publish.ts): le pagine mostrano la modifica alla
 * richiesta successiva. Il refresh orario di cacheLife("content") è solo una rete di sicurezza per le modifiche
 * fatte fuori dall'admin; il trigger revalidate del DB copre anche quelle (app/api/revalidate).
 */
export const SOLAR_TAG = "solar";

/* ---------------------------------------------------------------- Conversione */

const L = (it: string, en: string): Localized => ({ it, en });

// jsonb dal database: si tengono solo le voci ben formate.
function localizedList(value: unknown): Localized[] {
  return (Array.isArray(value) ? value : [])
    .filter((entry): entry is { it: string; en?: string } => typeof entry?.it === "string" && entry.it !== "")
    .map((entry) => L(entry.it, typeof entry.en === "string" ? entry.en : ""));
}

function results(value: unknown) {
  return (Array.isArray(value) ? value : [])
    .filter((entry): entry is { value: string; it: string; en?: string } => typeof entry?.value === "string" && typeof entry?.it === "string")
    .map((entry) => ({ value: entry.value, label: L(entry.it, typeof entry.en === "string" ? entry.en : "") }));
}

function stats(value: unknown): SolarStat[] {
  return (Array.isArray(value) ? value : [])
    .filter((entry): entry is { value: number; suffix?: string; it: string; en?: string } => typeof entry?.value === "number" && typeof entry?.it === "string")
    .map((entry) => ({ value: entry.value, suffix: typeof entry.suffix === "string" ? entry.suffix : "", label: L(entry.it, entry.en ?? "") }));
}

export const EMPTY_SETTINGS: SolarSettings = { stats: [], showreelUrl: "", showreelFile: null, showreelPoster: null, phone: "", email: "", updatedAt: null };

/**
 * Condiviso dalla pagina pubblica e dall'anteprima admin. L'anteprima passa anche le righe nascoste (non quelle
 * cestinate) e le marca `hidden`; la lettura pubblica riceve solo righe pubblicate (RLS).
 */
export function buildSolarContent(
  rows: { settings: SettingsRow | null; clients: ClientRow[]; works: WorkRow[]; videos: VideoRow[]; cases: CaseStudyRow[] },
): SolarContent {
  const clientById = new Map(rows.clients.map((row) => [row.id, row]));
  const ref = (id: string): ClientRef | null => {
    const row = clientById.get(id);
    return row ? { slug: row.slug, name: row.name, sector: L(row.sector_it, row.sector_en), logoUrl: imageUrl(row.logo_path) } : null;
  };
  // Nascosto se lo è la riga o il suo cliente (in anteprima arrivano entrambi).
  const hiddenWith = (row: Trashable, clientId?: string) => !row.is_published || (clientId ? !clientById.get(clientId)?.is_published : false);

  const works: SolarWork[] = rows.works.flatMap((row) => {
    const client = ref(row.client_id);
    if (!client) return [];
    return [
      {
        ...(hiddenWith(row, row.client_id) && { hidden: true }),
        id: row.id,
        title: L(row.title_it, row.title_en),
        client,
        services: localizedList(row.services),
        imageUrl: imageUrl(row.image_path),
        videoUrl: row.video_url,
        description: L(row.description_it, row.description_en),
        result: L(row.result_it, row.result_en),
        updatedAt: row.updated_at,
      },
    ];
  });

  const videos: SolarVideo[] = rows.videos.flatMap((row) => {
    const client = ref(row.client_id);
    if (!client) return [];
    return [
      {
        ...(hiddenWith(row, row.client_id) && { hidden: true }),
        id: row.id,
        title: L(row.title_it, row.title_en),
        client,
        category: row.category,
        url: row.url,
        fileUrl: videoUrl(row.video_path),
        coverUrl: imageUrl(row.cover_path) ?? imageUrl(row.poster_path),
        updatedAt: row.updated_at,
      },
    ];
  });
  const videoById = new Map(videos.map((video) => [video.id, video]));

  const caseStudies: SolarCaseStudy[] = rows.cases.flatMap((row) => {
    const client = ref(row.client_id);
    if (!client) return [];
    const quote = row.quote_it ? { text: L(row.quote_it, row.quote_en), author: row.quote_author } : null;
    return [
      {
        ...(hiddenWith(row, row.client_id) && { hidden: true }),
        id: row.id,
        slug: row.slug,
        client,
        title: row.title,
        sector: L(row.sector_it, row.sector_en),
        subtitle: L(row.subtitle_it, row.subtitle_en),
        highlight: { value: row.highlight_value, label: L(row.highlight_label_it, row.highlight_label_en) },
        situation: L(row.situation_it, row.situation_en),
        actions: localizedList(row.actions),
        results: results(row.results),
        quote,
        // Video cestinati o nascosti (assenti dalla lettura pubblica) vengono saltati.
        videos: (row.video_ids ?? []).flatMap((id) => videoById.get(id) ?? []),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
    ];
  });

  const clients: SolarClient[] = rows.clients.map((row) => ({
    ...(!row.is_published && { hidden: true }),
    id: row.id,
    slug: row.slug,
    name: row.name,
    sector: L(row.sector_it, row.sector_en),
    logoUrl: imageUrl(row.logo_path),
    description: L(row.description_it, row.description_en),
    website: row.website,
    worksCount: works.filter((work) => work.client.slug === row.slug).length,
    videosCount: videos.filter((video) => video.client.slug === row.slug).length,
    updatedAt: row.updated_at,
  }));

  const settings = rows.settings
    ? {
        stats: stats(rows.settings.stats),
        showreelUrl: rows.settings.showreel_url,
        showreelFile: videoUrl(rows.settings.showreel_path),
        showreelPoster: imageUrl(rows.settings.showreel_poster_path),
        phone: rows.settings.phone,
        email: rows.settings.email,
        updatedAt: rows.settings.updated_at,
      }
    : EMPTY_SETTINGS;

  return { settings, clients, works, videos, caseStudies };
}

const COLUMNS = {
  clients: "id, slug, name, sector_it, sector_en, description_it, description_en, logo_path, website, position, is_published, deleted_at, updated_at",
  works: "id, client_id, title_it, title_en, services, image_path, video_url, description_it, description_en, result_it, result_en, position, is_published, deleted_at, updated_at",
  videos: "id, client_id, title_it, title_en, category, url, cover_path, video_path, poster_path, position, is_published, deleted_at, updated_at",
  cases: "*",
} as const;

/** Legge tutte le tabelle Solar con il client dato (anon: solo pubblicati via RLS; admin: anche nascosti). */
export async function readSolarRows(supabase: SupabaseClient, { skipTrashed = false } = {}) {
  const list = (table: string, columns: string) => {
    const query = supabase.from(table).select(columns);
    return (skipTrashed ? query.is("deleted_at", null) : query).order("position");
  };
  const [settings, clients, works, videos, cases] = await Promise.all([
    supabase.from("solar_settings").select("stats, showreel_url, showreel_path, showreel_poster_path, phone, email, updated_at").maybeSingle<SettingsRow>(),
    list("solar_clients", COLUMNS.clients).overrideTypes<ClientRow[], { merge: false }>(),
    list("solar_works", COLUMNS.works).overrideTypes<WorkRow[], { merge: false }>(),
    list("solar_videos", COLUMNS.videos).overrideTypes<VideoRow[], { merge: false }>(),
    list("solar_case_studies", COLUMNS.cases).overrideTypes<CaseStudyRow[], { merge: false }>(),
  ]);
  const failed = [settings, clients, works, videos, cases].find((result) => result.error);
  if (failed?.error) throw failed.error;
  return { settings: settings.data, clients: clients.data ?? [], works: works.data ?? [], videos: videos.data ?? [], cases: cases.data ?? [] };
}

export async function getSolarContent(): Promise<SolarContent> {
  "use cache";
  cacheTag(SOLAR_TAG);

  // Solo sviluppo locale senza credenziali Supabase.
  if (!isSupabaseConfigured()) {
    cacheLife("max");
    return { settings: EMPTY_SETTINGS, clients: [], works: [], videos: [], caseStudies: [] };
  }

  try {
    const rows = await readSolarRows(createPublicClient());
    cacheLife("content");
    return buildSolarContent(rows);
  } catch (error) {
    // Mai ripiegare su dati locali: riporterebbero contenuti cancellati. Lanciare l'errore fa servire a Next
    // l'ultima versione buona e riprovare alla richiesta successiva; al build ferma il deploy.
    throw new Error("Could not load Fotovoltaico Marketing content from Supabase", { cause: error });
  }
}

/* ---------------------------------------------------------------- Selettori */

export const findClient = (content: SolarContent, slug: string) => content.clients.find((client) => client.slug === slug);
export const findCaseStudy = (content: SolarContent, slug: string) => content.caseStudies.find((cs) => cs.slug === slug);
export const worksOf = (content: SolarContent, slug: string) => content.works.filter((work) => work.client.slug === slug);
export const videosOf = (content: SolarContent, slug: string) => content.videos.filter((video) => video.client.slug === slug);
export const caseStudyOf = (content: SolarContent, slug: string) => content.caseStudies.find((cs) => cs.client.slug === slug);
