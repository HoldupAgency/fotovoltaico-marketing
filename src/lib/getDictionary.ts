import type { Locale } from "@/lib/locales";

/** Sezioni pagine legali (cookie / privacy) — contenuto da locales. */
export type CookiesLegalSubsection = {
  title: string;
  badge?: string;
  subtitle?: string;
  paragraphs?: string[];
  bullets?: string[];
  links?: Array<{ label: string; href: string }>;
};

export type CookiesLegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  subsections?: CookiesLegalSubsection[];
};

export type CookiesLegalPage = {
  title: string;
  subtitle: string;
  lastUpdate: string;
  sidebarTitle: string;
  sections: CookiesLegalSection[];
};

export interface Dictionary {
  meta: {
    siteName: string;
  };
  nav: {
    home: string;
    about: string;
    ourWork: string;
    cta: string;
  };
  footer: {
    headline: string;
    cta: string;
    aboutUs: {
      title: string;
      links: Array<{ label: string; href: string }>;
    };
    pages: {
      title: string;
      links: Array<{ label: string; href: string }>;
    };
    social: {
      title: string;
      links: Array<{ label: string; href: string }>;
    };
    legal: {
      links: Array<{ label: string; href: string }>;
    };
    copyright: string;
  };
  booking: {
    headline: string;
    headlineAccent: string;
    title: string;
    stepType: string;
    stepDate: string;
    stepSlot: string;
    stepForm: string;
    stepConfirm: string;
    duration: string;
    noSlots: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    name: string;
    email: string;
    message: string;
    confirm: string;
    submit: string;
    back: string;
    close: string;
    confirmed: string;
    meetLink: string;
    dateLabel: string;
    timeLabel: string;
    contactEmail: string;
    contactLabel: string;
    loading: string;
    slotTaken: string;
    error: string;
  };
  cookies: {
    banner: {
      title: string;
      description: string;
      acceptAll: string;
      reject: string;
      manage: string;
      privacyText: string;
      cookiePolicyLabel: string;
    };
    modal: {
      title: string;
      closeAria: string;
      introTitle: string;
      introText: string;
      introLinkLabel: string;
      functionalTitle: string;
      functionalStatus: string;
      functionalDescription: string;
      marketingTitle: string;
      marketingDescription: string;
      rejectAll: string;
      savePreferences: string;
    };
    managerAria: string;
    cookiePolicy: CookiesLegalPage;
    privacyPolicy: CookiesLegalPage;
  };
}

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  it: () => import("../../locales/it.json").then((mod) => mod.default as Dictionary),
  en: () => import("../../locales/en.json").then((mod) => mod.default as Dictionary),
};

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
