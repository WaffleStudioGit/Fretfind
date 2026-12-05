"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { searchTabs } from "@/lib/songsterr";
import type { SearchResult } from "@/lib/types";

type Props = {
  artist: string;
  currentId: string;
};

export function SimilarSongs({ artist, currentId }: Props) {
  const [rows, setRows] = useState<SearchResult[]>([]);

  useEffect(() => {
    let cancelled = false;
    searchTabs(artist, "guitar").then((payload) => {
      if (cancelled) return;
      setRows(payload.results.filter((r) => r.id !== currentId).slice(0, 8));
    });
    return () => {
      cancelled = true;
    };
  }, [artist, currentId]);

  if (rows.length === 0) return null;

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-3 print:hidden">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg-muted)]">
        More from {artist}
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              href={`/tab/?id=${encodeURIComponent(row.id)}`}
              className="block rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-2 text-sm transition hover:border-[var(--accent)]"
            >
              <span className="font-medium text-[var(--fg)]">{row.title}</span>
              {row.difficulty != null && (
                <span className="mt-0.5 block text-xs text-[var(--fg-muted)]">★ {row.difficulty}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
