"use client";

import { useConsent } from "@/context/ConsentContext";
interface CookieManagerButtonProps {
  managerAria: string;
}

export default function CookieManagerButton({ managerAria }: CookieManagerButtonProps) {
  const { showManagerButton, openPreferences, hydrated } = useConsent();

  if (!hydrated || !showManagerButton) return null;

  return (
    <button
      type="button"
      onClick={openPreferences}
      aria-label={managerAria}
      title={managerAria}
      className="border-foreground/15 bg-background text-foreground hover:border-accent/40 fixed right-6 bottom-6 z-[125] flex h-10 w-10 items-center justify-center rounded-full border shadow-lg transition-all duration-300 hover:shadow-xl"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-foreground" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="9" cy="9" r="1.2" fill="var(--color-accent)" />
        <circle cx="15" cy="9" r="1.2" fill="var(--color-accent)" />
        <circle cx="12" cy="12" r="1.2" fill="var(--color-accent)" />
        <circle cx="9" cy="15" r="1.2" fill="var(--color-accent)" />
        <circle cx="15" cy="15" r="1.2" fill="var(--color-accent)" />
      </svg>
    </button>
  );
}
