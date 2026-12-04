export const HOLDUP_COOKIE_CONSENT_KEY = "holdup-cookie-consent";

export const CONSENT_STORAGE_VERSION = 1;

/** Giorni dopo cui un rifiuto marketing non blocca più il banner (re-prompt). */
export const REJECT_MARKETING_TTL_DAYS = 5;

export const COOKIE_CONSENT_CHANGED_EVENT = "cookie-consent-changed";

export type StoredMarketingConsent = "accepted" | "rejected";

export interface StoredConsentPayload {
  marketing: StoredMarketingConsent;
  date: string;
  version: number;
}

export function parseStoredConsent(raw: string | null): StoredConsentPayload | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== "object") return null;
    const o = v as Record<string, unknown>;
    if (o.marketing !== "accepted" && o.marketing !== "rejected") return null;
    if (typeof o.date !== "string") return null;
    if (typeof o.version !== "number") return null;
    return {
      marketing: o.marketing,
      date: o.date,
      version: o.version,
    };
  } catch {
    return null;
  }
}

/**
 * Stato effettivo per UI e script:
 * - `accepted` → GA4 + Meta Pixel ok
 * - `rejected` → niente marketing, ma preferenza valida (TTL non scaduto)
 * - `pending` → serve scelta (prima visita, version mismatch, rifiuto scaduto)
 */
export type EffectiveConsent = "accepted" | "rejected" | "pending";

export function getEffectiveConsent(stored: StoredConsentPayload | null): EffectiveConsent {
  if (!stored || stored.version !== CONSENT_STORAGE_VERSION) return "pending";
  if (stored.marketing === "accepted") return "accepted";
  const saved = new Date(stored.date);
  if (Number.isNaN(saved.getTime())) return "pending";
  const days = (Date.now() - saved.getTime()) / (1000 * 3600 * 24);
  if (days > REJECT_MARKETING_TTL_DAYS) return "pending";
  return "rejected";
}

export function writeConsent(marketing: StoredMarketingConsent): void {
  if (typeof window === "undefined") return;
  const payload: StoredConsentPayload = {
    marketing,
    date: new Date().toISOString(),
    version: CONSENT_STORAGE_VERSION,
  };
  window.localStorage.setItem(HOLDUP_COOKIE_CONSENT_KEY, JSON.stringify(payload));
  window.dispatchEvent(new Event(COOKIE_CONSENT_CHANGED_EVENT));
}

export function readStoredConsent(): StoredConsentPayload | null {
  if (typeof window === "undefined") return null;
  return parseStoredConsent(window.localStorage.getItem(HOLDUP_COOKIE_CONSENT_KEY));
}
