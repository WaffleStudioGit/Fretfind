import {
  isSaved as localIsSaved,
  listSavedTabs as localList,
  removeSavedTab as localRemove,
  saveTab as localSave,
  type SavedTab,
} from "./local-saves";

export type { SavedTab };

async function cloudList(): Promise<SavedTab[] | null> {
  try {
    const res = await fetch("/api/saved.php", {
      credentials: "include",
      headers: { accept: "application/json" },
    });
    if (res.status === 401 || res.status === 503) return null;
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; results?: SavedTab[] };
    return Array.isArray(data.results) ? data.results : [];
  } catch {
    return null;
  }
}

export async function listSaves(loggedIn: boolean): Promise<{
  rows: SavedTab[];
  mode: "cloud" | "local";
}> {
  if (loggedIn) {
    const cloud = await cloudList();
    if (cloud) return { rows: cloud, mode: "cloud" };
  }
  return { rows: localList(), mode: "local" };
}

export async function checkSaved(songId: string, loggedIn: boolean): Promise<boolean> {
  if (!loggedIn) return localIsSaved(songId);
  const cloud = await cloudList();
  if (!cloud) return localIsSaved(songId);
  return cloud.some((row) => row.songId === songId);
}

export async function addSave(
  input: Omit<SavedTab, "createdAt">,
  loggedIn: boolean,
): Promise<"cloud" | "local"> {
  // Always keep a local cache copy for offline browsing.
  localSave(input);
  if (!loggedIn) return "local";
  try {
    const res = await fetch("/api/saved.php", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(input),
    });
    if (res.ok) return "cloud";
  } catch {
    /* fall through */
  }
  return "local";
}

export async function deleteSave(songId: string, loggedIn: boolean): Promise<"cloud" | "local"> {
  localRemove(songId);
  if (!loggedIn) return "local";
  try {
    const res = await fetch(`/api/saved.php?songId=${encodeURIComponent(songId)}`, {
      method: "DELETE",
      credentials: "include",
      headers: { accept: "application/json" },
    });
    if (res.ok) return "cloud";
  } catch {
    /* fall through */
  }
  return "local";
}

/** Push localStorage favorites to the cloud after first login. */
export async function migrateLocalSavesToCloud(): Promise<number> {
  const tabs = localList();
  if (tabs.length === 0) return 0;
  try {
    const res = await fetch("/api/saved.php", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ tabs }),
    });
    if (!res.ok) return 0;
    const data = (await res.json()) as { migrated?: number };
    return data.migrated ?? tabs.length;
  } catch {
    return 0;
  }
}
