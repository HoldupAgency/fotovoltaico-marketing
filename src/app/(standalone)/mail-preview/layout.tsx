import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mail Preview — Dev Only",
  robots: { index: false, follow: false },
};

export default function MailPreviewLayout({ children }: { children: ReactNode }) {
  // Le email mostrano l'anno corrente (new Date()): anteprima solo in streaming, mai prerenderizzata.
  return <Suspense fallback={null}>{children}</Suspense>;
}
