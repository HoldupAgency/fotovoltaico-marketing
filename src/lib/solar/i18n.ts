import it from "../../../locales/solar/it.json";
import en from "../../../locales/solar/en.json";
import { localeConfig, type Locale } from "@/lib/locales";

/** Dizionario UI di Holdup Solar. `it.json` è la fonte del tipo: se manca una chiave in `en.json` il build fallisce. */
export type SolarDict = typeof it;

const dictionaries: Record<Locale, SolarDict> = { it, en };

export function getSolarDict(locale: Locale): SolarDict {
  return dictionaries[locale];
}

/** Testo localizzato nei contenuti (stessa forma che avranno i campi del CMS) */
export type Localized = Record<Locale, string>;

export function tr(value: Localized, locale: Locale): string {
  return value[locale] || value.it;
}

/** Sostituisce `{name}` nelle stringhe del dizionario */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}

/** Sito dell'agenzia, su un dominio separato: link "Holdup Agency" in header e menu. */
export const AGENCY_URL = "https://holdupagency.it";

export type SolarSection = "solarClients" | "solarWorks" | "solarVideos" | "solarCases";

/** URL localizzato: solarHref("en", "solarClients", "ecoflow") → /en/clients/ecoflow */
export function solarHref(locale: Locale, section?: SolarSection, slug?: string): string {
  let href = `/${locale}`;
  if (section) href += `/${localeConfig[locale].slugs[section]}`;
  if (slug) href += `/${slug}`;
  return href;
}

/** Path relativo al locale per generatePageMetadata (es. "clienti"; "" per la home) */
export function solarPathSegment(locale: Locale, section?: SolarSection, slug?: string): string {
  return solarHref(locale, section, slug).slice(locale.length + 2);
}

/** localeSlugs per hreflang: { it: "clienti", en: "clients" } */
export function solarLocaleSlugs(section?: SolarSection, slug?: string): Record<Locale, string> {
  return {
    it: solarPathSegment("it", section, slug),
    en: solarPathSegment("en", section, slug),
  };
}

/** Voci di navigazione della sezione (header, menu mobile, footer) */
export function solarNav(locale: Locale, t: SolarDict["nav"]) {
  return [
    { label: t.clients, href: solarHref(locale, "solarClients") },
    { label: t.works, href: solarHref(locale, "solarWorks") },
    { label: t.videos, href: solarHref(locale, "solarVideos") },
    { label: t.cases, href: solarHref(locale, "solarCases") },
  ];
}
