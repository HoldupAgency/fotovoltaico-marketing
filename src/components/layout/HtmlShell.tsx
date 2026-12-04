import type { ReactNode } from "react";
import { ConsentProvider } from "@/context/ConsentContext";
import ConsentAwareScripts from "@/components/providers/ConsentAwareScripts";
import CookieConsentRoot from "@/components/ui/CookieConsentRoot";
import { fontVariables } from "@/lib/fonts";

/**
 * <html>/<body> condivisi dai root layout del sito: `[locale]/layout.tsx` (lang dalla URL)
 * e `(standalone)/layout.tsx` (pagine fuori lingua, sempre "it").
 */
export default function HtmlShell({ lang, children }: { lang: string; children: ReactNode }) {
  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <body className="font-satoshi antialiased">
        <ConsentProvider>
          <ConsentAwareScripts />
          <CookieConsentRoot />
          {children}
        </ConsentProvider>
      </body>
    </html>
  );
}
