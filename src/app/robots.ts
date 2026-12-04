import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/metadata";

/**
 * robots.txt generation.
 *
 * Strategy:
 * - Allow the full site to be crawled by default.
 * - Disallow internal API routes and development-only pages.
 * - Disallow the /admin panel.
 * - Point crawlers to the dynamic sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /media/ resta aperto: video e immagini dei lavori devono poter finire in Google Immagini/Video.
        disallow: ["/api/", "/mail-preview", "/admin"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
