"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { deleteSave, listSaves, SaveAuthError, type SavedTab } from "@/lib/saves";
import { SetlistPanel } from "@/components/practice/SetlistPanel";
import { SongCardArt } from "@/components/SongCardArt";
import {
  clearRecentSearches,
  listRecentSearches,
} from "@/lib/recent-searches";
import { pullPracticeCloud } from "@/lib/practice-store";

export default function SavedPage() {
  const { ready: authReady, user, dbAvailable } = useAuth();
  const loggedIn = Boolean(user);
  const [rows, setRows] = useState<SavedTab[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    async function load() {
      setRecent(listRecentSearches());
      setError(null);
      if (!loggedIn) {
        if (!cancelled) {
          setRows([]);
          setReady(true);
        }
        return;
      }
      try {
        await pullPracticeCloud(true);
        const result = await listSaves(true);
        if (cancelled) return;
        setRows(result);
      } catch (err) {
        if (cancelled) return;
        setRows([]);
        setError(
          err instanceof SaveAuthError
            ? "Sign in to see your cloud favorites."
            : "Could not load cloud favorites.",
        );
      } finally {
        if (!cancelled) setReady(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [authReady, loggedIn]);

  async function remove(songId: string) {
    await deleteSave(songId, true);
    setRows((prev) => prev.filter((row) => row.songId !== songId));
  }

  return (
    <div className="shell py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        My tabs
      </h1>
      <p className="mt-1 text-sm text-[var(--fg-dim)]">
        {loggedIn
          ? "Favorites sync to your FretFind account (MySQL). Recent searches stay on this device."
          : "Saved favorites live in your account. Search and practice still work as a guest."}{" "}
        <Link href="/account/" className="text-[var(--accent)] hover:underline">
          Account
        </Link>
      </p>

      {!ready ? (
        <p className="mt-8 text-[var(--fg-dim)]">Loading…</p>
      ) : (
        <>
          {recent.length > 0 && (
            <section className="mt-8">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
                  Recent searches
                </h2>
                <button
                  type="button"
                  className="tool-btn"
                  onClick={() => {
                    clearRecentSearches();
                    setRecent([]);
                  }}
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.map((item) => (
                  <Link
                    key={item}
                    href={`/search/?q=${encodeURIComponent(item)}`}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-2 text-sm text-[var(--fg)] transition hover:border-[var(--accent)]"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {!loggedIn ? (
            <section className="mt-10 rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-5 py-8 text-center sm:px-8">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
                Sign in to save tabs
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--fg-dim)]">
                Guests can search, open practice tabs, chords, and tools. Saving favorites and
                your cloud list need a free account.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={dbAvailable ? "/account/?next=/saved/" : "/account/"}
                  className="tool-btn tool-btn-active"
                >
                  Sign in / create account
                </Link>
                <Link href="/search/" className="tool-btn">
                  Keep searching
                </Link>
              </div>
            </section>
          ) : (
            <>
              {error && <p className="mt-6 text-sm text-[var(--red)]">{error}</p>}
              <SetlistPanel songIds={rows.map((r) => r.songId)} />

              <section className="mt-10">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
                  Cloud favorites
                </h2>
                {rows.length === 0 ? (
                  <p className="mt-4 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-8 text-center text-[var(--fg-dim)]">
                    No saved tabs yet.{" "}
                    <Link href="/search/" className="text-[var(--accent)] hover:underline">
                      Search and save one
                    </Link>
                    .
                  </p>
                ) : (
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {rows.map((row) => (
                      <li key={row.songId} className="song-list-card song-list-card-saved">
                        <Link
                          href={`/tab/?id=${encodeURIComponent(row.songId)}`}
                          className="min-w-0 hover:opacity-90"
                        >
                          <SongCardArt songId={row.songId} title={row.title} />
                          <span className="song-list-card-body">
                            <span className="song-list-card-title">{row.title}</span>
                            <span className="song-list-card-artist">{row.artist}</span>
                            <span className="song-list-card-meta">
                              <span className="song-list-card-types">
                                {row.tabType} · {row.source}
                              </span>
                            </span>
                          </span>
                        </Link>
                        <button
                          type="button"
                          className="tool-btn mx-3 mb-3 shrink-0 self-start"
                          onClick={() => remove(row.songId)}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
