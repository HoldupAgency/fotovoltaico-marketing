import type { Metadata } from "next";
import Link from "next/link";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — Pagina non trovata | Fotovoltaico Marketing",
  robots: { index: false, follow: false },
};

/**
 * 404 per gli URL che non corrispondono a nessuna route (il sito ha più root layout:
 * [locale] e (standalone)). I notFound() dentro le pagine usano [locale]/not-found.tsx.
 */
export default function GlobalNotFound() {
  return (
    <html lang="it" className={fontVariables}>
      <body className="font-satoshi antialiased">
        <main className="bg-foreground text-background flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <p className="font-satoshi text-background/50 mb-4 text-[14px] tracking-widest uppercase">Error 404</p>
          <h1 className="font-instrument-serif-italic text-[48px] leading-tight md:text-[72px]">Page not found</h1>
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
      </body>
    </html>
  );
}
