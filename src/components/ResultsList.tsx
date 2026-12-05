import Link from "next/link";
import type { SearchResult } from "@/lib/types";

type Props = {
  results: SearchResult[];
};

export function ResultsList({ results }: Props) {
  if (results.length === 0) {
    return (
      <p className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-8 text-center text-[var(--fg-dim)]">
        No guitar tabs found. Try another artist, song, or filter.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {results.map((item) => (
        <li key={`${item.source}-${item.id}`} className="min-w-0">
          <Link
            href={`/tab/?id=${encodeURIComponent(item.id)}`}
            className="flex h-full flex-col rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 py-3.5 shadow-[var(--shadow)] transition hover:border-[var(--accent)]"
          >
            <span className="font-medium text-[var(--fg)]">
              {item.title}
              {item.sample && (
                <span className="ml-2 text-xs font-normal text-[var(--yellow)]">
                  sample
                </span>
              )}
            </span>
            <span className="mt-1 text-sm text-[var(--fg-dim)]">{item.artist}</span>
            <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fg-muted)]">
              <span className="uppercase tracking-wide text-[var(--aqua)]">
                {item.tabTypes.join(" · ") || "guitar"}
              </span>
              <span>{item.source}</span>
              <span>{item.difficulty != null ? `★ ${item.difficulty}` : "—"}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
