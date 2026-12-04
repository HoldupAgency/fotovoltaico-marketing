/** Data più recente (ISO) tra quelle valide: lastmod della sitemap e dateModified del JSON-LD. */
export function latestDate(dates: (string | null | undefined)[]): string | undefined {
  let latest: number | undefined;
  for (const date of dates) {
    const time = date ? Date.parse(date) : NaN;
    if (!Number.isNaN(time) && (latest === undefined || time > latest)) latest = time;
  }
  return latest === undefined ? undefined : new Date(latest).toISOString();
}
