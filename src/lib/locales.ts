export const locales = ["it", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "it";

export interface LocaleSlugs {
  portfolio: string;
  services: string;
  team: string;
  /** Holdup Solar (/[locale]/(solar)/...) */
  solarClients: string;
  solarWorks: string;
  solarVideos: string;
  solarCases: string;
}

export const localeConfig: Record<
  Locale,
  { label: string; hreflang: string; dateLocale: string; slugs: LocaleSlugs }
> = {
  it: { label: "Italiano", hreflang: "it", dateLocale: "it-IT", slugs: { portfolio: "i-nostri-lavori", services: "servizi", team: "team", solarClients: "clienti", solarWorks: "lavori", solarVideos: "video", solarCases: "case-study" } },
  en: { label: "English",  hreflang: "en", dateLocale: "en-US", slugs: { portfolio: "our-work",        services: "services", team: "team", solarClients: "clients", solarWorks: "work", solarVideos: "videos", solarCases: "case-studies" } },
};

export function isValidLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale);
}

export function validateLocale(value: unknown): Locale {
  if (isValidLocale(value)) return value;
  return defaultLocale;
}
