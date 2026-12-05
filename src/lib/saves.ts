export type SavedTab = {
  songId: string;
  title: string;
  artist: string;
  source: string;
  tabType: string;
  createdAt: string;
};

/** Legacy local favorites key — cleared after optional one-shot migrate. */
const LEGACY_KEY = "fretfind.saved.v1";

export class SaveAuthError extends Error {
  constructor(message = "Sign in required to save tabs.") {
    super(message);
    this.name = "SaveAuthError";
  }
}

export class SaveCloudError extends Error {
  constructor(message = "Could not reach cloud saves.") {
    super(message);
    this.name = "SaveCloudError";
  }
}

function readLegacyLocal(): SavedTab[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedTab[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function clearLegacyLocal(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LEGACY_KEY);
}

async function cloudList(): Promise<SavedTab[]> {
  const res = await fetch("/api/saved.php", {
    credentials: "include",
    headers: { accept: "application/json" },
  });
  if (res.status === 401) throw new SaveAuthError();
  if (res.status === 503) throw new SaveCloudError("Cloud saves are unavailable.");
  if (!res.ok) throw new SaveCloudError();
  const data = (await res.json()) as { ok?: boolean; results?: SavedTab[] };
  return Array.isArray(data.results) ? data.results : [];
}

export async function listSaves(loggedIn: boolean): Promise<SavedTab[]> {
  if (!loggedIn) throw new SaveAuthError();
  return cloudList();
}

export async function checkSaved(songId: string, loggedIn: boolean): Promise<boolean> {
  if (!loggedIn) return false;
  try {
    const rows = await cloudList();
    return rows.some((row) => row.songId === songId);
  } catch {
    return false;
  }
}

export async function addSave(
  input: Omit<SavedTab, "createdAt">,
  loggedIn: boolean,
): Promise<void> {
  if (!loggedIn) throw new SaveAuthError();
  const res = await fetch("/api/saved.php", {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(input),
  });
  if (res.status === 401) throw new SaveAuthError();
  if (!res.ok) throw new SaveCloudError("Save failed.");
}

export async function deleteSave(songId: string, loggedIn: boolean): Promise<void> {
  if (!loggedIn) throw new SaveAuthError();
  const res = await fetch(`/api/saved.php?songId=${encodeURIComponent(songId)}`, {
    method: "DELETE",
    credentials: "include",
    headers: { accept: "application/json" },
  });
  if (res.status === 401) throw new SaveAuthError();
  if (!res.ok) throw new SaveCloudError("Remove failed.");
}

/**
 * One-shot: push any leftover browser favorites into MySQL, then clear local key.
 * New saves never write to localStorage.
 */
export async function migrateLocalSavesToCloud(): Promise<number> {
  const tabs = readLegacyLocal();
  if (tabs.length === 0) {
    clearLegacyLocal();
    return 0;
  }
  try {
    const res = await fetch("/api/saved.php", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ tabs }),
    });
    if (!res.ok) return 0;
    const data = (await res.json()) as { migrated?: number };
    clearLegacyLocal();
    return data.migrated ?? tabs.length;
  } catch {
    return 0;
  }
}
