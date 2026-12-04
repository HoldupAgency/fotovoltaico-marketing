import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locales, isValidLocale } from "@/lib/locales";
import { getDictionary } from "@/lib/getDictionary";
import { BASE_URL, OG_LOCALE, SITE_NAME, buildAlternates } from "@/lib/metadata";
import { BookingProvider } from "@/context/BookingContext";
import { HeaderThemeProvider } from "@/context/HeaderThemeContext";
import BookingModal from "@/components/ui/BookingModal";
import StructuredData from "@/components/seo/StructuredData";
import HtmlShell from "@/components/layout/HtmlShell";
import { organizationSchema, websiteSchema } from "@/lib/schemas";
import "../globals.css";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};

  // Valori di base per ogni pagina della lingua; le pagine li sovrascrivono con generatePageMetadata.
  return {
    metadataBase: new URL(BASE_URL),
    applicationName: SITE_NAME,
    title: { template: `%s | ${SITE_NAME}`, default: SITE_NAME },
    alternates: buildAlternates(locale),
    openGraph: { siteName: SITE_NAME, locale: OG_LOCALE[locale], type: "website" },
    formatDetection: { telephone: false, email: false, address: false },
    // Search Console: verifica via meta tag se impostata (in alternativa al record DNS).
    ...(process.env.GOOGLE_SITE_VERIFICATION && { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }),
  };
}

/**
 * Root layout del sito: `<html lang>` viene dal segmento [locale] (prerenderizzato per it/en),
 * così niente headers() e le pagine restano statiche con Cache Components.
 * Le pagine fuori lingua usano (standalone)/layout.tsx; gli URL sconosciuti global-not-found.tsx.
 */
export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return (
    <HtmlShell lang={locale}>
      <HeaderThemeProvider>
        <BookingProvider locale={locale}>
          <StructuredData id="schema-site" data={[organizationSchema(locale), websiteSchema(locale)]} />
          {/* Header/footer: (solar)/layout.tsx */}
          {children}
          {/* Il calendario legge la data di oggi: va in streaming, fuori dal prerender */}
          <Suspense fallback={null}>
            <BookingModal dict={dict} />
          </Suspense>
        </BookingProvider>
      </HeaderThemeProvider>
    </HtmlShell>
  );
}
