import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { solarFontVariables } from "@/lib/solar/fonts";
import { isValidLocale } from "@/lib/locales";
import { getDictionary } from "@/lib/getDictionary";
import { getSolarDict, solarHref, solarNav } from "@/lib/solar/i18n";
import SolarHeader from "@/components/solar/SolarHeader";
import Footer from "@/components/layout/Footer";
import { VideoModalProvider } from "@/components/solar/VideoModal";
import PreviewBanner from "@/components/solar/PreviewBanner";
import "./solar.css";

export const viewport = { themeColor: "#0A0908" };

interface SolarLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

/**
 * Fotovoltaico Marketing: header/footer propri al posto di quelli del sito.
 * BookingProvider/BookingModal arrivano da [locale]/layout.tsx.
 */
export default async function SolarLayout({ children, params }: SolarLayoutProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const [dict, d] = [await getDictionary(locale), getSolarDict(locale)];

  // Footer del sito principale (stessa struttura e componenti), con headline e
  // colonna pagine di Solar. Colori arancio/nero dai token di solar.css.
  const footerDict = {
    ...dict,
    footer: {
      ...dict.footer,
      headline: d.footer.title,
      pages: {
        ...dict.footer.pages,
        links: [{ label: d.nav.home, href: solarHref(locale) }, ...solarNav(locale, d.nav)],
      },
    },
  };

  return (
    <div id="top" className={`solar ${solarFontVariables}`}>
      <VideoModalProvider labels={{ close: d.videos.close, comingSoon: d.videos.comingSoon }}>
        <div className="s-grain" aria-hidden />
        <SolarHeader locale={locale} t={d.nav} />
        <main>{children}</main>
        {/* Anteprima admin: legge Draft Mode a ogni richiesta, quindi fuori dal prerender */}
        <Suspense fallback={null}>
          <PreviewBanner />
        </Suspense>
        <div className="border-s-line border-t">
          <Footer locale={locale} dict={footerDict} />
        </div>
      </VideoModalProvider>
    </div>
  );
}
