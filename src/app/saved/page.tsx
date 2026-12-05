"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { deleteSave, listSaves, type SavedTab } from "@/lib/saves";
import { SetlistPanel } from "@/components/practice/SetlistPanel";
import {
  clearRecentSearches,
  listRecentSearches,
} from "@/lib/recent-searches";
import { pullPracticeCloud } from "@/lib/practice-store";

export default function SavedPage() {
  const { ready: authReady, user } = useAuth();
  const loggedIn = Boolean(user);
  const [rows, setRows] = useState<SavedTab[]>([]);
  const [mode, setMode] = useState<"cloud" | "local">("local");
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    async function load() {
      if (loggedIn) await pullPracticeCloud(true);
      const result = await listSaves(loggedIn);
      if (cancelled) return;
      setRows(result.rows);
      setMode(result.mode);
      setRecent(listRecentSearches());
      setReady(true);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [authReady, loggedIn]);

  async function remove(songId: string) {
    await deleteSave(songId, loggedIn);
    setRows((prev) => prev.filter((row) => row.songId !== songId));
  }

  return (
    <div className="shell py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        My tabs
      </h1>
      <p className="mt-1 text-sm text-[var(--fg-dim)]">
        {mode === "cloud"
          ? "Favorites sync to your account (MySQL). A local cache stays in this browser too."
          : "Saved tabs and recent searches stay in this browser (localStorage). Sign in after MySQL is configured to sync across devices."}{" "}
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

          <SetlistPanel songIds={rows.map((r) => r.songId)} />

          <section className="mt-10">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              Saved favorites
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
                  <li
                    key={row.songId}
                    className="flex flex-col gap-3 rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-3"
                  >
                    <Link
                      href={`/tab/?id=${encodeURIComponent(row.songId)}`}
                      className="min-w-0 flex-1 hover:opacity-90"
                    >
                      <span className="font-medium text-[var(--fg)]">{row.title}</span>
                      <span className="mt-0.5 block text-sm text-[var(--fg-dim)]">
                        {row.artist}
                      </span>
                      <span className="mt-1 block text-xs uppercase tracking-wide text-[var(--aqua)]">
                        {row.tabType} · {row.source}
                      </span>
                    </Link>
                    <button
                      type="button"
                      className="tool-btn shrink-0 self-start"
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
    </div>
  );
}
