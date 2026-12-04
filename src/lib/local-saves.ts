export type SavedTab = {
  songId: string;
  title: string;
  artist: string;
  source: string;
  tabType: string;
  createdAt: string;
};

const KEY = "fretfind.saved.v1";

function readAll(): SavedTab[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedTab[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(rows: SavedTab[]) {
  window.localStorage.setItem(KEY, JSON.stringify(rows));
}

export function listSavedTabs(): SavedTab[] {
  return readAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function isSaved(songId: string): boolean {
  return readAll().some((row) => row.songId === songId);
}

export function saveTab(input: Omit<SavedTab, "createdAt">): void {
  const rows = readAll().filter((row) => row.songId !== input.songId);
  rows.unshift({ ...input, createdAt: new Date().toISOString() });
  writeAll(rows);
}

export function removeSavedTab(songId: string): void {
  writeAll(readAll().filter((row) => row.songId !== songId));
}
