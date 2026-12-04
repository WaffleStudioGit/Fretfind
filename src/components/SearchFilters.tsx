import Link from "next/link";
import type { InstrumentFilter } from "@/lib/instruments";

const FILTERS: { id: InstrumentFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "guitar", label: "Guitar" },
  { id: "bass", label: "Bass" },
  { id: "chords", label: "Chords" },
  { id: "demo", label: "Sample" },
];

type Props = {
  query: string;
  active: InstrumentFilter;
};

export function SearchFilters({ query, active }: Props) {
  return (
    <div className="mb-3 flex flex-wrap gap-2 text-xs" role="group" aria-label="Instrument filters">
      {FILTERS.map((chip) => {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (chip.id !== "all") params.set("instrument", chip.id);
        const href = params.toString() ? `/search?${params}` : "/search";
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
  );
}
