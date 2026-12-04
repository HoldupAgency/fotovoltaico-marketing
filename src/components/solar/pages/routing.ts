import type { Metadata } from "next";
import { generatePageMetadata, type MetadataParams } from "@/lib/metadata";
import type { Locale } from "@/lib/locales";
import { solarLocaleSlugs, solarPathSegment, type SolarSection } from "@/lib/solar/i18n";

/**
 * Le pagine vivono in cartelle con slug tradotto, una per lingua:
 *   [locale]/(solar)/(it)/clienti  →  /it/clienti
 *   [locale]/(solar)/(en)/clients  →  /en/clients
 * La pagina controlla che il locale dell'URL corrisponda alla cartella
 * (stesso pattern di servizi/services in docs/ARCHITECTURE.md).
 */
export interface SolarPageProps {
  params: Promise<{ locale: string; slug?: string }>;
}

/** Metadata di una pagina: canonical e hreflang dallo slug tradotto della sezione (+ slug del dettaglio). */
export function solarMetadata(
  locale: Locale,
  opts: { section?: SolarSection; slug?: string } & Omit<MetadataParams, "locale" | "pathSegment">,
): Metadata {
  const { section, slug, ...rest } = opts;
  return generatePageMetadata(
    { ...rest, locale, pathSegment: solarPathSegment(locale, section, slug) },
    solarLocaleSlugs(section, slug),
  );
}
