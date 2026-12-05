"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  listFollows,
  listSetlists,
  syncPracticeCloud,
  upsertSetlist,
  type Setlist,
} from "@/lib/practice-store";
import { useAuth } from "@/components/AuthProvider";

type Props = {
  songIds: string[];
};

export function SetlistPanel({ songIds }: Props) {
  const { user } = useAuth();
  const [lists, setLists] = useState<Setlist[]>([]);
  const [name, setName] = useState("");
  const [follows, setFollows] = useState<string[]>([]);

  useEffect(() => {
    setLists(listSetlists());
    setFollows(listFollows().map((f) => f.artist));
  }, []);

  function refresh() {
    setLists(listSetlists());
    setFollows(listFollows().map((f) => f.artist));
  }

  function create() {
    const n = name.trim() || "Practice set";
    upsertSetlist({ name: n, songIds: songIds.slice(0, 40) });
    setName("");
    refresh();
    syncPracticeCloud(Boolean(user));
  }

  function addCurrent(list: Setlist) {
    const merged = Array.from(new Set([...list.songIds, ...songIds])).slice(0, 80);
    upsertSetlist({ id: list.id, name: list.name, songIds: merged });
    refresh();
    syncPracticeCloud(Boolean(user));
  }

  return (
    <section className="mt-10 space-y-6">
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">Setlists</h2>
        <p className="mt-1 text-sm text-[var(--fg-dim)]">
          Folders for practice runs. Stored locally; sync when signed in with MySQL.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            className="min-w-[12rem] flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-3 py-2 text-sm"
            placeholder="New setlist name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="button" className="tool-btn" onClick={create} disabled={songIds.length === 0}>
            Create from favorites
          </button>
        </div>
        {lists.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--fg-muted)]">No setlists yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {lists.map((list) => (
              <li
                key={list.id}
                className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-[var(--fg)]">{list.name}</p>
                    <p className="text-xs text-[var(--fg-muted)]">{list.songIds.length} songs</p>
                  </div>
                  <button type="button" className="tool-btn tool-btn-sm" onClick={() => addCurrent(list)}>
                    Add favorites
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {list.songIds.slice(0, 12).map((id) => (
                    <Link
                      key={id}
                      href={`/tab/?id=${encodeURIComponent(id)}`}
                      className="rounded border border-[var(--border)] px-2 py-1 text-xs text-[var(--aqua)] hover:border-[var(--accent)]"
                    >
                      {id}
                    </Link>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {follows.length > 0 && (
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
            Followed artists
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {follows.map((artist) => (
              <Link
                key={artist}
                href={`/search/?q=${encodeURIComponent(artist)}`}
                className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-2 text-sm hover:border-[var(--accent)]"
              >
                {artist}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
