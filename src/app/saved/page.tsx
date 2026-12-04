"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listSavedTabs, type SavedTab } from "@/lib/local-saves";

export default function SavedPage() {
  const [rows, setRows] = useState<SavedTab[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRows(listSavedTabs());
    setReady(true);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        My tabs
      </h1>
      <p className="mt-1 text-sm text-[var(--fg-dim)]">
        Saved in this browser (localStorage). Cursor identity / Postgres are not
        available on static FTP hosting.
      </p>

      {!ready ? (
        <p className="mt-8 text-[var(--fg-dim)]">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-8 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-8 text-center text-[var(--fg-dim)]">
          No saved tabs yet.{" "}
          <Link href="/search/" className="text-[var(--accent)] hover:underline">
            Search and save one
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-[var(--border)] overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg-raised)]">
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
    </div>
  );
}
