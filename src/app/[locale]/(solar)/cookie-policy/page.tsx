import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegalDocContent from "@/components/legal/LegalDocContent";
import { getDictionary } from "@/lib/getDictionary";
import { isValidLocale, type Locale } from "@/lib/locales";
import { generatePageMetadata } from "@/lib/metadata";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isValidLocale(raw)) return {};
  const locale = raw;
  const dict = await getDictionary(locale);
  const { cookiePolicy } = dict.cookies;
  return generatePageMetadata({
    locale,
    pathSegment: "cookie-policy",
    title: cookiePolicy.title,
    description: cookiePolicy.subtitle,
    ogTitle: cookiePolicy.title,
    ogDescription: cookiePolicy.subtitle,
    noindex: true,
  });
}

export default async function CookiePolicyPage({ params }: PageProps) {
  const { locale: raw } = await params;
  if (!isValidLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = await getDictionary(locale);
  return <LegalDocContent doc={dict.cookies.cookiePolicy} />;
}
