import Link from "next/link";
import type { SearchResult } from "@/lib/types";

type Props = {
  results: SearchResult[];
};

export function ResultsList({ results }: Props) {
  if (results.length === 0) {
    return (
      <p className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-8 text-center text-[var(--fg-dim)]">
        No guitar or bass tabs found. Try another artist, song, or filter.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-[var(--border)]">
      <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_80px_90px_100px] gap-3 border-b border-[var(--border)] bg-[var(--bg-soft)] px-4 py-2 text-xs uppercase tracking-wide text-[var(--fg-dim)] md:grid">
        <span>Song</span>
        <span>Artist</span>
        <span>Type</span>
        <span>Source</span>
        <span className="text-right">Diff</span>
      </div>
      <ul className="divide-y divide-[var(--border)] bg-[var(--bg-raised)]">
        {results.map((item) => (
          <li key={`${item.source}-${item.id}`}>
            <Link
              href={`/tab/${encodeURIComponent(item.id)}`}
              className="grid grid-cols-1 gap-1 px-4 py-3 transition hover:bg-[var(--bg-soft)] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_80px_90px_100px] md:items-center md:gap-3"
            >
              <span className="truncate font-medium text-[var(--fg)]">
                {item.title}
                {item.sample && (
                  <span className="ml-2 text-xs font-normal text-[var(--yellow)]">
                    sample
                  </span>
                )}
              </span>
              <span className="truncate text-[var(--fg-dim)]">{item.artist}</span>
              <span className="text-xs uppercase text-[var(--aqua)]">
                {item.tabTypes.join(" · ") || "guitar"}
              </span>
              <span className="text-xs text-[var(--fg-dim)]">{item.source}</span>
              <span className="text-left text-xs text-[var(--fg-dim)] md:text-right">
                {item.difficulty != null ? `★ ${item.difficulty}` : "—"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
