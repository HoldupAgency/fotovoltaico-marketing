import { BASE_URL, LANGUAGE_TAG, SITE_NAME, absoluteUrl, metaText } from "@/lib/metadata";
import type { Locale } from "@/lib/locales";
import { AGENCY_URL } from "@/lib/solar/i18n";

/**
 * JSON-LD schema.org del sito. Ogni factory restituisce un oggetto semplice da passare a `StructuredData`.
 * Gli URL sono sempre assoluti (BASE_URL) e i testi passano da metaText: arrivano anche da /admin.
 * Le entità si collegano per @id: Organization e WebSite stanno nel layout, le pagine le richiamano.
 */

export type SchemaObject = Record<string, unknown>;

export const ORG_ID = `${BASE_URL}/#organization`;
export const WEBSITE_ID = `${BASE_URL}/#website`;
const LOGO_URL = `${BASE_URL}/img/brand/fvm-icona-app-512.png`;

const DESCRIPTION: Record<Locale, string> = {
  it: "Fotovoltaico Marketing è il marketing per le aziende del fotovoltaico e dell'energia: campagne Meta e Google, video verticali e appointment setting per installatori, distributori e produttori.",
  en: "Fotovoltaico Marketing is marketing for solar and energy companies: Meta and Google ads, vertical videos and appointment setting for installers, distributors and manufacturers.",
};

/** Organization del brand, pubblicata una volta dal layout della lingua. */
export function organizationSchema(locale: Locale): SchemaObject {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: BASE_URL,
    logo: { "@type": "ImageObject", "@id": `${BASE_URL}/#logo`, url: LOGO_URL, width: 512, height: 512, caption: SITE_NAME },
    image: { "@id": `${BASE_URL}/#logo` },
    description: DESCRIPTION[locale],
    areaServed: { "@type": "Country", name: "Italy" },
    knowsAbout: [
      "Marketing fotovoltaico",
      "Lead generation fotovoltaico",
      "Meta Ads",
      "Google Ads",
      "Video marketing",
      "Appointment setting",
      "Energie rinnovabili",
      "Solar marketing",
    ],
    parentOrganization: { "@type": "Organization", name: "Holdup Agency", url: AGENCY_URL },
  };
}

/** WebSite: nome del sito in SERP e lingua. */
export function websiteSchema(locale: Locale): SchemaObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: BASE_URL,
    name: SITE_NAME,
    alternateName: ["FV Marketing", "fotovoltaicomarketing.it"],
    inLanguage: LANGUAGE_TAG[locale],
    publisher: { "@id": ORG_ID },
  };
}

export interface Crumb {
  name: string;
  /** Path assoluto o relativo al sito, es. "/it/clienti" */
  url: string;
}

export function breadcrumbSchema(items: Crumb[]): SchemaObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: metaText(item.name, 110),
      item: absoluteUrl(item.url),
    })),
  };
}

interface PageBase {
  url: string;
  name: string;
  description: string;
  locale: Locale;
  dateModified?: string;
}

const pageBase = (type: string, page: PageBase): SchemaObject => ({
  "@context": "https://schema.org",
  "@type": type,
  "@id": `${absoluteUrl(page.url)}#webpage`,
  url: absoluteUrl(page.url),
  name: metaText(page.name, 110),
  description: metaText(page.description),
  inLanguage: LANGUAGE_TAG[page.locale],
  isPartOf: { "@id": WEBSITE_ID },
  publisher: { "@id": ORG_ID },
  ...(page.dateModified && { dateModified: page.dateModified }),
});

/** Home: WebPage che parla dell'Organization. */
export function homePageSchema(page: PageBase): SchemaObject {
  return { ...pageBase("WebPage", page), about: { "@id": ORG_ID } };
}

export interface ListEntry {
  name: string;
  url: string;
  image?: string | null;
}

/** Pagine elenco (clienti, lavori, video, case study) con l'elenco in ordine. */
export function collectionPageSchema(page: PageBase & { items?: ListEntry[] }): SchemaObject {
  const items = page.items ?? [];
  return {
    ...pageBase("CollectionPage", page),
    ...(items.length > 0 && {
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: metaText(item.name, 110),
          url: absoluteUrl(item.url),
          ...(item.image && { image: absoluteUrl(item.image) }),
        })),
      },
    }),
  };
}

/** Pagina di un cliente: WebPage che parla del brand cliente. */
export function clientPageSchema(
  page: PageBase & { client: { name: string; website?: string; logo?: string | null; sector?: string } },
): SchemaObject {
  const { client } = page;
  return {
    ...pageBase("WebPage", page),
    about: {
      "@type": "Organization",
      name: client.name,
      ...(client.website && /^https?:\/\//.test(client.website) && { url: client.website, sameAs: [client.website] }),
      ...(client.logo && { logo: absoluteUrl(client.logo) }),
      ...(client.sector && { description: metaText(client.sector) }),
    },
  };
}

/** Case study: Article scritto e pubblicato dal brand, sul cliente. */
export function caseStudySchema(
  page: PageBase & { headline: string; datePublished?: string; clientName: string; image?: string | null; keywords?: string[] },
): SchemaObject {
  const url = absoluteUrl(page.url);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: metaText(page.headline, 110),
    description: metaText(page.description),
    inLanguage: LANGUAGE_TAG[page.locale],
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    about: { "@type": "Organization", name: page.clientName },
    isPartOf: { "@id": WEBSITE_ID },
    ...(page.image && { image: absoluteUrl(page.image) }),
    ...(page.datePublished && { datePublished: page.datePublished }),
    ...((page.dateModified ?? page.datePublished) && { dateModified: page.dateModified ?? page.datePublished }),
    ...(page.keywords?.length && { keywords: page.keywords.join(", ") }),
  };
}
