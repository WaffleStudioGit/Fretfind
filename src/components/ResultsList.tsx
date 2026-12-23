import { SongListCard } from "./SongListCard";
import type { SearchResult } from "@/lib/types";

type Props = {
  results: SearchResult[];
};

export function ResultsList({ results }: Props) {
  if (results.length === 0) {
    return (
      <p className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-8 text-center text-[var(--fg-dim)]">
        No guitar tabs found. Try another artist, song, or clear a filter (No
        capo / difficulty).
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {results.map((item) => (
        <li key={`${item.source}-${item.id}`} className="min-w-0">
          <SongListCard
            href={`/tab/?id=${encodeURIComponent(item.id)}`}
            songId={item.id}
            title={item.title}
            artist={item.artist}
            sample={item.sample}
            tabTypes={item.tabTypes}
            source={item.source}
            difficulty={item.difficulty}
            capoUsage={item.capoUsage}
          />
        </li>
      ))}
    </ul>
  );
}
