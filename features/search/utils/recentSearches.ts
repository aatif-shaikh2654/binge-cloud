export const RECENT_SEARCHES_KEY = "binge-recent-searches";
export const MAX_RECENT_SEARCHES = 5;

/** Trim, drop too-short terms, dedupe case-insensitively (first wins) and cap the list. */
export function normalizeRecentSearches(terms: unknown[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of terms) {
    if (typeof raw !== "string") continue;
    const term = raw.trim().slice(0, 100);
    if (term.length < 2 || seen.has(term.toLowerCase())) continue;
    seen.add(term.toLowerCase());
    result.push(term);
    if (result.length === MAX_RECENT_SEARCHES) break;
  }
  return result;
}
