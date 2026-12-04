import { permanentRedirect } from "next/navigation";
import { defaultLocale } from "@/lib/locales";

/**
 * The root path "/" permanently redirects to the default locale (308).
 * Using permanentRedirect lets Google transfer ranking signals immediately.
 * Locale-prefixed URLs are never automatically redirected between each other.
 */
export default function RootPage() {
  permanentRedirect(`/${defaultLocale}`);
}
