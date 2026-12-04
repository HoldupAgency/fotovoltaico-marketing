import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "404 — Pagina non trovata | Fotovoltaico Marketing" },
  robots: { index: false, follow: false },
};

/**
 * Default 404 handler. Rendered whenever `notFound()` bubbles up without a
 * closer `not-found.tsx`. Marked `noindex` so Google never ranks errored URLs.
 */
export default function NotFound() {
  return (
    <main className="bg-foreground text-background flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-satoshi text-background/50 mb-4 text-[14px] tracking-widest uppercase">
        Error 404
      </p>
      <h1 className="font-instrument-serif-italic text-[48px] leading-tight md:text-[72px]">
        Page not found
      </h1>
      <p className="font-inter-tight text-background/70 mt-4 max-w-lg text-[16px] md:text-[18px]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/it"
        className="font-satoshi bg-background text-foreground mt-10 inline-flex items-center rounded-full px-6 py-3 text-[14px] transition-opacity hover:opacity-90"
      >
        Torna alla home
      </Link>
    </main>
  );
}
