import type { ReactNode } from "react";
import HtmlShell from "@/components/layout/HtmlShell";
import "../globals.css";

/**
 * Root layout delle pagine fuori dalle lingue (/, /concessionari, /mail-preview).
 * Le pagine del sito hanno il loro root layout in `[locale]/layout.tsx`, con `lang` dalla URL.
 */
export default function StandaloneLayout({ children }: { children: ReactNode }) {
  return <HtmlShell lang="it">{children}</HtmlShell>;
}
