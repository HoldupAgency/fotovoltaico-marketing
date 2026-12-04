import type { Metadata } from "next";
import { locales, localeConfig, type Locale } from "@/lib/locales";

/** Nome del brand: title template, og:site_name, JSON-LD. */
export const SITE_NAME = "Fotovoltaico Marketing";

/** Origine canonica senza slash finale. In produzione arriva da NEXT_PUBLIC_SITE_URL. */
export const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://fotovoltaicomarketing.it").replace(/\/+$/, "");

/** og:locale vuole il formato lingua_PAESE. */
export const OG_LOCALE: Record<Locale, string> = { it: "it_IT", en: "en_US" };

/** BCP 47 per inLanguage del JSON-LD. */
export const LANGUAGE_TAG: Record<Locale, string> = { it: "it-IT", en: "en-US" };

export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/**
 * Testo pulito per meta description e og: toglie il markup dei titoli ({accento}, [\n]), comprime gli spazi
 * e tronca a fine parola. Serve soprattutto per i testi scritti dal marketing in /admin, che possono essere
 * vuoti, lunghi o andare a capo.
 */
export function metaText(value: string | null | undefined, max = 158): string {
  const text = (value ?? "")
    .replace(/\[\\n\]/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.–—-]+$/, "")}…`;
}

/** Prima stringa non vuota dopo la pulizia: per i campi dinamici con fallback. */
export function firstText(...values: (string | null | undefined)[]): string {
  for (const value of values) {
    const text = metaText(value);
    if (text) return text;
  }
  return "";
}

export interface MetadataParams {
  locale: Locale;
  /** Path dopo il segmento della lingua, es. "" per la home, "clienti/ecoflow" */
  pathSegment?: string;
  title: string;
  description: string;
  /** Titolo intero senza il template "| Fotovoltaico Marketing" (home) */
  absoluteTitle?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  /** Immagine og esplicita; altrimenti la card generata da /og */
  ogImage?: string;
  /** Riga sopra il titolo nella card /og (es. "Case study") */
  ogEyebrow?: string;
  ogType?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  /** `noindex, follow`: pagine legali, che non servono in SERP ma i cui link vanno seguiti. */
  noindex?: boolean;
}

/**
 * Canonical e alternate hreflang. Ogni lingua ha il suo slug tradotto (`localeSlugs`), es.
 * { it: "clienti", en: "clients" }; x-default punta all'italiano.
 */
export function buildAlternates(
  locale: Locale,
  pathSegment?: string,
  localeSlugs?: Partial<Record<Locale, string>>,
): { canonical: string; languages: Record<string, string> } {
  const url = (loc: Locale, slug: string) => (slug ? `${BASE_URL}/${loc}/${slug}` : `${BASE_URL}/${loc}`);
  const languages: Record<string, string> = {};
  for (const loc of locales) languages[localeConfig[loc].hreflang] = url(loc, localeSlugs?.[loc] ?? pathSegment ?? "");
  languages["x-default"] = url("it", localeSlugs?.it ?? pathSegment ?? "");
  return { canonical: url(locale, pathSegment ?? ""), languages };
}

/** Card og generata da /og (1200×630) con titolo, sottotitolo ed eyebrow. */
export function ogImageUrl(title: string, subtitle?: string, eyebrow?: string): string {
  const params = new URLSearchParams({ title: metaText(title, 110) });
  if (subtitle) params.set("subtitle", metaText(subtitle, 190));
  if (eyebrow) params.set("eyebrow", metaText(eyebrow, 50));
  return `${BASE_URL}/og?${params.toString()}`;
}

export function generatePageMetadata(params: MetadataParams, localeSlugs?: Partial<Record<Locale, string>>): Metadata {
  const { locale, pathSegment, absoluteTitle, ogEyebrow, ogType = "website", noindex } = params;
  const title = metaText(params.title, 90);
  const description = metaText(params.description);
  const ogTitle = metaText(params.ogTitle ?? params.title, 90);
  const ogDescription = metaText(params.ogDescription ?? params.description, 200);
  const { canonical, languages } = buildAlternates(locale, pathSegment, localeSlugs);
  const image = params.ogImage ? absoluteUrl(params.ogImage) : ogImageUrl(ogTitle, ogDescription, ogEyebrow);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      type: ogType,
      ...(ogType === "article" && {
        ...(params.publishedTime && { publishedTime: params.publishedTime }),
        ...(params.modifiedTime && { modifiedTime: params.modifiedTime }),
      }),
      images: [{ url: image, width: 1200, height: 630, alt: ogTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [image],
    },
    robots: noindex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
        },
  };
}
