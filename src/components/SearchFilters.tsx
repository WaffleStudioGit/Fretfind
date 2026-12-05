import Link from "next/link";
import type { InstrumentFilter } from "@/lib/instruments";

const FILTERS: { id: InstrumentFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "guitar", label: "Guitar" },
  { id: "chords", label: "Chords" },
  { id: "demo", label: "Sample" },
];

const DIFFS = [
  { id: "", label: "Any ★" },
  { id: "1", label: "★ 1" },
  { id: "2", label: "★ 2" },
  { id: "3", label: "★ 3+" },
];

type Props = {
  query: string;
  active: InstrumentFilter;
  difficulty?: string;
};

export function SearchFilters({ query, active, difficulty = "" }: Props) {
  return (
    <div className="mb-3 space-y-2">
      <div className="flex flex-wrap gap-2 text-xs" role="group" aria-label="Instrument filters">
        {FILTERS.map((chip) => {
          const params = new URLSearchParams();
          if (query) params.set("q", query);
          if (chip.id !== "all") params.set("instrument", chip.id);
          if (difficulty) params.set("difficulty", difficulty);
          const href = params.toString() ? `/search/?${params}` : "/search/";
          const selected = active === chip.id;
          return (
            <Link
              key={chip.id}
              href={href}
              className={`rounded border px-2.5 py-1 uppercase tracking-wide transition ${
                selected
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--control-fg)]"
                  : "border-[var(--border)] text-[var(--fg-dim)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
              }`}
              aria-current={selected ? "page" : undefined}
            >
              {chip.label}
            </Link>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2 text-xs" role="group" aria-label="Difficulty filters">
        {DIFFS.map((chip) => {
          const params = new URLSearchParams();
          if (query) params.set("q", query);
          if (active !== "all") params.set("instrument", active);
          if (chip.id) params.set("difficulty", chip.id);
          const href = params.toString() ? `/search/?${params}` : "/search/";
          const selected = (difficulty || "") === chip.id;
          return (
            <Link
              key={chip.id || "any"}
              href={href}
              className={`rounded border px-2.5 py-1 tracking-wide transition ${
                selected
                  ? "border-[var(--aqua)] bg-[var(--aqua)] text-[var(--control-fg)]"
                  : "border-[var(--border)] text-[var(--fg-dim)] hover:border-[var(--aqua)] hover:text-[var(--fg)]"
              }`}
              aria-current={selected ? "page" : undefined}
            >
              {chip.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
