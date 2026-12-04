"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listSavedTabs, type SavedTab } from "@/lib/local-saves";
import {
  clearRecentSearches,
  listRecentSearches,
} from "@/lib/recent-searches";

export default function SavedPage() {
  const [rows, setRows] = useState<SavedTab[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRows(listSavedTabs());
    setRecent(listRecentSearches());
    setReady(true);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        My tabs
      </h1>
      <p className="mt-1 text-sm text-[var(--fg-dim)]">
        Saved tabs and recent searches stay in this browser (localStorage).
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
              <ul className="mt-4 divide-y divide-[var(--border)] overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg-raised)]">
                {rows.map((row) => (
                  <li key={row.songId}>
                    <Link
                      href={`/tab/?id=${encodeURIComponent(row.songId)}`}
                      className="flex flex-col gap-1 px-4 py-3 hover:bg-[var(--bg-soft)] md:flex-row md:items-center md:justify-between"
                    >
                      <span>
                        <span className="font-medium text-[var(--fg)]">{row.title}</span>
                        <span className="mt-0.5 block text-sm text-[var(--fg-dim)]">
                          {row.artist}
                        </span>
                      </span>
                      <span className="text-xs uppercase tracking-wide text-[var(--aqua)]">
                        {row.tabType} · {row.source}
                      </span>
                    </Link>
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
