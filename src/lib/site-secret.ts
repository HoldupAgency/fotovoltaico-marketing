import "server-only";
import { timingSafeEqual } from "node:crypto";

// Shared secret of the site's machine-to-machine routes (/api/revalidate, /api/spotify-sync):
// REVALIDATE_SECRET on the hosting provider = Vault site_revalidate_secret = GitHub secret REVALIDATE_SECRET.
export function siteSecret(): string | null {
  return process.env.REVALIDATE_SECRET || null;
}

export function hasSiteSecret(request: Request): boolean {
  const expected = siteSecret();
  const given = request.headers.get("x-revalidate-secret");
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
