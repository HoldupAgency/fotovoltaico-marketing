// Limiti del piano Free di Supabase (piano attuale del progetto Holdup). Se il piano cambia, aggiornare qui.
export const PLAN = {
  name: "Free",
  storageBytes: 1024 * 1024 * 1024,
  databaseBytes: 500 * 1024 * 1024,
  // Traffico in uscita mensile: Supabase non lo espone via SQL, si controlla nella dashboard (e manda email all'80%).
  egressBytes: 5 * 1024 * 1024 * 1024,
} as const;

// Soglie degli avvisi nell'admin.
export const WARN_AT = 0.7;
export const BLOCK_AT = 0.95;

export interface Usage {
  storageBytes: number;
  imagesBytes: number;
  videosBytes: number;
  videosCount: number;
  databaseBytes: number;
}

export function usageLevel(used: number, limit: number): "ok" | "warn" | "full" {
  const ratio = used / limit;
  return ratio >= BLOCK_AT ? "full" : ratio >= WARN_AT ? "warn" : "ok";
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}
