import type { Metadata } from "next";
import type { ReactNode } from "react";
import { solarFontVariables } from "@/lib/solar/fonts";
import "../globals.css";
import "../[locale]/(solar)/solar.css";

export const metadata: Metadata = {
  title: "Admin · Fotovoltaico Marketing",
  robots: { index: false, follow: false },
};

/**
 * Root layout dell'admin, con lo stesso tema di Holdup Solar (token e componenti di `.solar`).
 * Niente header, footer, cookie banner o tracciamento del sito: i soli cookie sono quelli tecnici della sessione.
 */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it" className={solarFontVariables}>
      <body className="antialiased">
        <div className="solar">{children}</div>
      </body>
    </html>
  );
}
