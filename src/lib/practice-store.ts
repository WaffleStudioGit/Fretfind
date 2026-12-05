/** Local practice meta: notes, setlists, follows, custom tabs. Cloud sync optional. */

const NOTES_KEY = "fretfind.practiceNotes.v1";
const SETLISTS_KEY = "fretfind.setlists.v1";
const FOLLOWS_KEY = "fretfind.follows.v1";
const CUSTOM_TABS_KEY = "fretfind.customTabs.v1";

export type PracticeNote = {
  songId: string;
  text: string;
  updatedAt: string;
};

export type Setlist = {
  id: string;
  name: string;
  songIds: string[];
  updatedAt: string;
};

export type FollowedArtist = {
  artist: string;
  createdAt: string;
};

export type CustomTab = {
  id: string;
  title: string;
  artist: string;
  body: string;
  updatedAt: string;
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function getNote(songId: string): string {
  const all = readJson<Record<string, PracticeNote>>(NOTES_KEY, {});
  return all[songId]?.text ?? "";
}

export function setNote(songId: string, text: string) {
  const all = readJson<Record<string, PracticeNote>>(NOTES_KEY, {});
  all[songId] = { songId, text, updatedAt: new Date().toISOString() };
  writeJson(NOTES_KEY, all);
}

export function listSetlists(): Setlist[] {
  return readJson<Setlist[]>(SETLISTS_KEY, []);
}

export function saveSetlists(lists: Setlist[]) {
  writeJson(SETLISTS_KEY, lists);
}

export function upsertSetlist(input: { id?: string; name: string; songIds: string[] }): Setlist {
  const lists = listSetlists();
  const now = new Date().toISOString();
  if (input.id) {
    const next = lists.map((l) =>
      l.id === input.id ? { ...l, name: input.name, songIds: input.songIds, updatedAt: now } : l,
    );
    writeJson(SETLISTS_KEY, next);
    return next.find((l) => l.id === input.id)!;
  }
  const created: Setlist = {
    id: `sl-${Date.now().toString(36)}`,
    name: input.name,
    songIds: input.songIds,
    updatedAt: now,
  };
  writeJson(SETLISTS_KEY, [created, ...lists]);
  return created;
}

export function listFollows(): FollowedArtist[] {
  return readJson<FollowedArtist[]>(FOLLOWS_KEY, []);
}

export function toggleFollow(artist: string): boolean {
  const name = artist.trim();
  if (!name) return false;
  const all = listFollows();
  const exists = all.some((f) => f.artist.toLowerCase() === name.toLowerCase());
  if (exists) {
    writeJson(
      FOLLOWS_KEY,
      all.filter((f) => f.artist.toLowerCase() !== name.toLowerCase()),
    );
    return false;
  }
  writeJson(FOLLOWS_KEY, [{ artist: name, createdAt: new Date().toISOString() }, ...all]);
  return true;
}

export function isFollowing(artist: string): boolean {
  return listFollows().some((f) => f.artist.toLowerCase() === artist.trim().toLowerCase());
}

export function listCustomTabs(): CustomTab[] {
  return readJson<CustomTab[]>(CUSTOM_TABS_KEY, []);
}

export function saveCustomTab(tab: Omit<CustomTab, "updatedAt"> & { updatedAt?: string }): CustomTab {
  const all = listCustomTabs();
  const saved: CustomTab = { ...tab, updatedAt: new Date().toISOString() };
  const idx = all.findIndex((t) => t.id === saved.id);
  if (idx >= 0) all[idx] = saved;
  else all.unshift(saved);
  writeJson(CUSTOM_TABS_KEY, all);
  return saved;
}

export function getCustomTab(id: string): CustomTab | null {
  return listCustomTabs().find((t) => t.id === id) ?? null;
}

/** Push local practice blob to PHP when logged in (best-effort). */
export async function syncPracticeCloud(loggedIn: boolean) {
  if (!loggedIn) return;
  try {
    await fetch("/api/practice.php", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        notes: readJson(NOTES_KEY, {}),
        setlists: listSetlists(),
        follows: listFollows(),
      }),
    });
  } catch {
    /* offline / no MySQL */
  }
}

export async function pullPracticeCloud(loggedIn: boolean) {
  if (!loggedIn) return;
  try {
    const res = await fetch("/api/practice.php", {
      credentials: "include",
      headers: { accept: "application/json" },
    });
    if (!res.ok) return;
    const data = (await res.json()) as {
      ok?: boolean;
      notes?: Record<string, PracticeNote>;
      setlists?: Setlist[];
      follows?: FollowedArtist[];
    };
    if (data.notes) writeJson(NOTES_KEY, data.notes);
    if (data.setlists) writeJson(SETLISTS_KEY, data.setlists);
    if (data.follows) writeJson(FOLLOWS_KEY, data.follows);
  } catch {
    /* ignore */
  }
}
