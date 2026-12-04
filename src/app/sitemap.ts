import type { MetadataRoute } from "next";
import { locales, localeConfig } from "@/lib/locales";
import { BASE_URL } from "@/lib/metadata";
import { getSolarContent } from "@/lib/solar/content";
import { latestDate } from "@/lib/solar/dates";
import { solarHref, type SolarSection } from "@/lib/solar/i18n";

/**
 * Sitemap con tutte le pagine pubbliche per lingua, comprese quelle di dettaglio (clienti, case study) lette da
 * Supabase. Usa gli stessi contenuti in cache delle pagine (tag "solar"): quando il marketing pubblica, nasconde
 * o cancella qualcosa in /admin la sitemap si aggiorna insieme alle pagine. Ogni voce ha gli alternate hreflang
 * e lastmod dall'updated_at delle righe che la compongono.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, clients, works, videos, caseStudies } = await getSolarContent();

  const entry = (section: SolarSection | undefined, slug: string | undefined, lastModified: string | undefined, priority: number) =>
    locales.map((locale) => ({
      url: `${BASE_URL}${solarHref(locale, section, slug)}`,
      ...(lastModified && { lastModified }),
      changeFrequency: "weekly" as const,
      priority,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [localeConfig[l].hreflang, `${BASE_URL}${solarHref(l, section, slug)}`])),
          "x-default": `${BASE_URL}${solarHref("it", section, slug)}`,
        },
      },
    }));

  const all = [settings.updatedAt, ...clients.map((c) => c.updatedAt), ...works.map((w) => w.updatedAt), ...videos.map((v) => v.updatedAt), ...caseStudies.map((c) => c.updatedAt)];

  return [
    ...entry(undefined, undefined, latestDate(all), 1),
    ...entry("solarClients", undefined, latestDate(clients.map((c) => c.updatedAt)), 0.8),
    ...entry("solarWorks", undefined, latestDate(works.map((w) => w.updatedAt)), 0.8),
    ...entry("solarVideos", undefined, latestDate(videos.map((v) => v.updatedAt)), 0.7),
    ...entry("solarCases", undefined, latestDate(caseStudies.map((c) => c.updatedAt)), 0.8),
    ...caseStudies.flatMap((cs) => entry("solarCases", cs.slug, cs.updatedAt, 0.7)),
    ...clients.flatMap((client) => {
      const related = [client.updatedAt, ...works.filter((w) => w.client.slug === client.slug).map((w) => w.updatedAt), ...videos.filter((v) => v.client.slug === client.slug).map((v) => v.updatedAt)];
      return entry("solarClients", client.slug, latestDate(related), 0.6);
    }),
  ];
}
