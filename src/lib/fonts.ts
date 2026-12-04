import localFont from "next/font/local";
import { Instrument_Serif, Figtree, Inter_Tight } from "next/font/google";

/**
 * Font stack del sito, condiviso dai root layout (`[locale]`, `(standalone)`, global-not-found).
 * Tutti con `display: "swap"`: testo leggibile subito con il fallback, il webfont subentra quando carica.
 */
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter-tight",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-figtree",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

// WOFF2 is ~30% smaller than WOFF on the wire and decompresses faster via
// Brotli, cutting the time fonts block first-paint.
const satoshi = localFont({
  src: "../assets/fonts/Satoshi-Medium.woff2",
  variable: "--font-satoshi",
  display: "swap",
});

export const fontVariables = `${satoshi.variable} ${instrumentSerif.variable} ${figtree.variable} ${interTight.variable}`;
