const KEY = "fretfind.recent.v1";
const MAX = 8;

export function listRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

export function pushRecentSearch(query: string): void {
  const q = query.trim();
  if (!q || typeof window === "undefined") return;
  const next = [q, ...listRecentSearches().filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(
    0,
    MAX,
  );
  window.localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearRecentSearches(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}
