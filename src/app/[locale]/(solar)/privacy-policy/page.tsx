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
  const { privacyPolicy } = dict.cookies;
  return generatePageMetadata({
    locale,
    pathSegment: "privacy-policy",
    title: privacyPolicy.title,
    description: privacyPolicy.subtitle,
    ogTitle: privacyPolicy.title,
    ogDescription: privacyPolicy.subtitle,
    noindex: true,
  });
}

export default async function PrivacyPolicyPage({ params }: PageProps) {
  const { locale: raw } = await params;
  if (!isValidLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = await getDictionary(locale);
  return <LegalDocContent doc={dict.cookies.privacyPolicy} />;
}
