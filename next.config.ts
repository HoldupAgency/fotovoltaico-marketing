import type { NextConfig } from "next";

/**
 * Security headers applied site-wide.
 *
 * These are defensive defaults:
 * - HSTS forces HTTPS for one year with preload support.
 * - X-Content-Type-Options blocks MIME sniffing.
 * - Referrer-Policy sends origin only, never the full URL.
 * - X-Frame-Options blocks rendering inside iframes (clickjacking).
 * - Permissions-Policy disables sensors we never use.
 */
const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

// Solo lo Storage di questo progetto Supabase: l'ottimizzatore immagini non può fare da proxy per altri.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : null;

// File caricati da /admin: nomi univoci (uuid), quindi si possono tenere in cache per sempre.
const IMMUTABLE = [{ key: "Cache-Control", value: "public, max-age=31536000, s-maxage=31536000, immutable" }];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // Contenuti da Supabase (Holdup Solar). Freschi 5 min, rinfrescati ogni ora in background, mai scaduti:
    // se Supabase è giù durante un refresh i visitatori vedono l'ultima versione buona invece di un errore.
    // I salvataggi da /admin si vedono subito (updateTag in lib/admin/publish.ts).
    content: { stale: 300, revalidate: 3600, expire: 60 * 60 * 24 * 365 },
  },
  // Il font della OG image è letto da disco (app/og/route.tsx): va incluso nel bundle serverless.
  outputFileTracingIncludes: { "/og": ["./src/app/og/og-font.otf"] },
  experimental: {
    // Più root layout ([locale] e (standalone)): 404 unico per gli URL sconosciuti (app/global-not-found.tsx).
    globalNotFound: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  reactStrictMode: true,
  // Prevent Turbopack from bundling server-only packages
  serverExternalPackages: ["@react-email/render"],
  // Strip the `x-powered-by: Next.js` response header (small infosec/fingerprinting win).
  poweredByHeader: false,
  // Built-in response compression (default true but explicit for auditability).
  compress: true,
  images: {
    // Immagini di Holdup Solar caricate da /admin: Vercel le ottimizza e le tiene in cache, così Supabase
    // le serve una volta per formato invece che a ogni visitatore (traffico Supabase Free: 5 GB/mese).
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/solar/**" }] : [],
    qualities: [75, 90],
    // Serve modern image formats first. Next.js falls back to WebP, then the
    // original if the client can't decode AVIF.
    formats: ["image/avif", "image/webp"],
    // Caches optimised images for 1 year on the CDN / build output.
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
  async rewrites() {
    // Video caricati da /admin, serviti dal dominio del sito: la CDN di Vercel li tiene in cache (header sotto),
    // quindi il traffico verso Supabase si paga una volta per file. Le richieste Range (Safari) passano invariate.
    return supabaseUrl ? [{ source: "/media/video/:path*", destination: `${supabaseUrl}/storage/v1/object/public/solar-video/:path*` }] : [];
  },
  async redirects() {
    return [
      // Vecchi indirizzi /solar/* (prima della separazione dal sito dell'agenzia): stessa pagina alla radice.
      { source: "/:locale(it|en)/solar", destination: "/:locale", permanent: true },
      { source: "/:locale(it|en)/solar/:path*", destination: "/:locale/:path*", permanent: true },
      { source: "/solar", destination: "/it", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Apply security headers to every route. Next already caches
        // `/_next/static/*` with `immutable`, so we do not override that.
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // L'admin non va mai incorniciato: niente clickjacking su login e pannelli.
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
      {
        source: "/admin",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
      { source: "/media/:path*", headers: IMMUTABLE },
      {
        // Images served from /public (non-optimised) — cache for 30 days.
        source: "/img/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, must-revalidate" }],
      },
    ];
  },
};

export default nextConfig;
