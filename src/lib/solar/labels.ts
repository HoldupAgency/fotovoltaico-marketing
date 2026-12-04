import type { VideoCategory } from "@/lib/solar/types";

// Etichette dell'admin (italiano). Modulo semplice, non client: lo usano sia i componenti server sia i form.
export const CATEGORY_LABEL: Record<VideoCategory, { label: string; hint: string }> = {
  ads: { label: "Ads", hint: "Video per le campagne a pagamento." },
  authority: { label: "Autorità", hint: "Contenuti che costruiscono fiducia e competenza." },
  product: { label: "Prodotto", hint: "Video che mostrano il prodotto o l’impianto." },
};

// Quanti elementi di ogni elenco compaiono nella home di Solar (src/components/solar/pages/SolarPages.tsx).
export const HOME_LIMITS = { works: 3, videos: 8, cases: 1 } as const;
