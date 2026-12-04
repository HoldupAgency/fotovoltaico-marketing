"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  COOKIE_CONSENT_CHANGED_EVENT,
  getEffectiveConsent,
  readStoredConsent,
  writeConsent,
  type EffectiveConsent,
  type StoredMarketingConsent,
} from "@/lib/consent-storage";

interface ConsentContextValue {
  /** Stato dopo lettura localStorage + TTL rifiuto. */
  effective: EffectiveConsent;
  /** true se consenso marketing accettato (script analytics). */
  marketingAccepted: boolean;
  /** Mostra il banner bottom (prima scelta o dopo scadenza rifiuto). */
  showBanner: boolean;
  /** Pulsante cookie floating (dopo una scelta valida accettata o rifiutata in TTL). */
  showManagerButton: boolean;
  /** Modal preferenze aperta. */
  preferencesOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  rejectAll: () => void;
  saveMarketingPreference: (enabled: boolean) => void;
  /** true dopo mount client (evita mismatch SSR). */
  hydrated: boolean;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

function computeValue(effective: EffectiveConsent): Pick<
  ConsentContextValue,
  "effective" | "marketingAccepted" | "showBanner" | "showManagerButton"
> {
  return {
    effective,
    marketingAccepted: effective === "accepted",
    showBanner: effective === "pending",
    showManagerButton: effective === "accepted" || effective === "rejected",
  };
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [effective, setEffective] = useState<EffectiveConsent>("pending");
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const refreshFromStorage = useCallback(() => {
    setEffective(getEffectiveConsent(readStoredConsent()));
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      refreshFromStorage();
      setHydrated(true);
    });
    return () => cancelAnimationFrame(id);
  }, [refreshFromStorage]);

  useEffect(() => {
    const onChange = () => refreshFromStorage();
    window.addEventListener("storage", onChange);
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, onChange);
    };
  }, [refreshFromStorage]);

  const acceptAll = useCallback(() => {
    writeConsent("accepted");
    setEffective("accepted");
    setPreferencesOpen(false);
  }, []);

  const rejectAll = useCallback(() => {
    writeConsent("rejected");
    setEffective("rejected");
    setPreferencesOpen(false);
  }, []);

  const saveMarketingPreference = useCallback((enabled: boolean) => {
    const next: StoredMarketingConsent = enabled ? "accepted" : "rejected";
    writeConsent(next);
    setEffective(getEffectiveConsent(readStoredConsent()));
    setPreferencesOpen(false);
  }, []);

  const openPreferences = useCallback(() => {
    setPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false);
  }, []);

  const base = computeValue(effective);

  const value = useMemo<ConsentContextValue>(
    () => ({
      ...base,
      preferencesOpen,
      openPreferences,
      closePreferences,
      acceptAll,
      rejectAll,
      saveMarketingPreference,
      hydrated,
    }),
    [
      base,
      preferencesOpen,
      openPreferences,
      closePreferences,
      acceptAll,
      rejectAll,
      saveMarketingPreference,
      hydrated,
    ],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error("useConsent must be used within ConsentProvider");
  }
  return ctx;
}
