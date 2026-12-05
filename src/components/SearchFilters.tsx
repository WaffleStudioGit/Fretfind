"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { InstrumentFilter } from "@/lib/instruments";
import type {
  CapoFilter,
  DifficultyFilter,
  SortFilter,
} from "@/lib/filters";
import { capoLabel } from "@/lib/filters";

const FILTERS: { id: InstrumentFilter; label: string }[] = [
  { id: "all", label: "All guitar" },
  { id: "guitar", label: "Tabs" },
  { id: "chords", label: "Chords" },
  { id: "demo", label: "Samples" },
];

const DIFFS: { id: DifficultyFilter; label: string }[] = [
  { id: "", label: "Any ★" },
  { id: "1", label: "★ Easy" },
  { id: "2", label: "★ Mid" },
  { id: "3", label: "★ Hard" },
];

const CAPOS: { id: CapoFilter; label: string }[] = [
  { id: "", label: "Any capo" },
  { id: "none", label: "No capo" },
  { id: "optional", label: "Capo optional" },
  { id: "required", label: "Capo required" },
];

const SORTS: { id: SortFilter; label: string }[] = [
  { id: "", label: "Best match" },
  { id: "easy", label: "Easy first" },
  { id: "hard", label: "Hard first" },
  { id: "title", label: "A–Z" },
];

type Props = {
  query: string;
  active: InstrumentFilter;
  difficulty?: string;
  capo?: string;
  sort?: string;
  resultCount?: number;
};

function buildHref(opts: {
  query: string;
  instrument: InstrumentFilter;
  difficulty: DifficultyFilter;
  capo: CapoFilter;
  sort: SortFilter;
}): string {
  const params = new URLSearchParams();
  if (opts.query) params.set("q", opts.query);
  if (opts.instrument !== "all") params.set("instrument", opts.instrument);
  if (opts.difficulty) params.set("difficulty", opts.difficulty);
  if (opts.capo) params.set("capo", opts.capo);
  if (opts.sort) params.set("sort", opts.sort);
  const qs = params.toString();
  return qs ? `/search/?${qs}` : "/search/";
}

function chipClass(selected: boolean, tone: "accent" | "aqua" | "yellow" | "muted") {
  const tones = {
    accent: {
      on: "border-[var(--accent)] bg-[var(--accent)] text-[var(--control-fg)]",
      off: "border-[var(--border)] text-[var(--fg-dim)] hover:border-[var(--accent)] hover:text-[var(--fg)]",
    },
    aqua: {
      on: "border-[var(--aqua)] bg-[var(--aqua)] text-[var(--control-fg)]",
      off: "border-[var(--border)] text-[var(--fg-dim)] hover:border-[var(--aqua)] hover:text-[var(--fg)]",
    },
    yellow: {
      on: "border-[var(--yellow)] bg-[var(--yellow)] text-[var(--control-fg)]",
      off: "border-[var(--border)] text-[var(--fg-dim)] hover:border-[var(--yellow)] hover:text-[var(--fg)]",
    },
    muted: {
      on: "border-[var(--border-strong)] bg-[var(--bg-raised)] text-[var(--fg)]",
      off: "border-[var(--border)] text-[var(--fg-dim)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]",
    },
  };
  return `search-filter-chip ${selected ? tones[tone].on : tones[tone].off}`;
}

export function SearchFilters({
  query,
  active,
  difficulty = "",
  capo = "",
  sort = "",
  resultCount,
}: Props) {
  const diff = (difficulty || "") as DifficultyFilter;
  const capoF = (capo || "") as CapoFilter;
  const sortF = (sort || "") as SortFilter;

  const activeBits: string[] = [];
  if (active !== "all") {
    activeBits.push(FILTERS.find((f) => f.id === active)?.label ?? active);
  }
  if (capoF) activeBits.push(capoLabel(capoF));
  if (diff) activeBits.push(DIFFS.find((d) => d.id === diff)?.label ?? diff);
  if (sortF) activeBits.push(SORTS.find((s) => s.id === sortF)?.label ?? sortF);

  const clearHref = query ? `/search/?q=${encodeURIComponent(query)}` : "/search/";
  const hasExtras = Boolean(capoF || diff || sortF || active !== "all");

  return (
    <div className="search-filters mb-4">
      <div className="search-filters-sticky">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--fg-dim)]">
            Practice filters
            {typeof resultCount === "number" && (
              <span className="ml-2 normal-case tracking-normal text-[var(--fg-muted)]">
                · {resultCount} result{resultCount === 1 ? "" : "s"}
              </span>
            )}
          </p>
          {hasExtras && (
            <Link
              href={clearHref}
              className="text-xs text-[var(--aqua)] hover:underline"
            >
              Clear filters
            </Link>
          )}
        </div>

        {activeBits.length > 0 && (
          <p className="search-filters-summary mb-2 text-sm text-[var(--fg-muted)] md:hidden">
            Active: {activeBits.join(" · ")}
          </p>
        )}

        <div className="space-y-2.5">
          <FilterRow label="Type" ariaLabel="Instrument filters">
            {FILTERS.map((chip) => {
              const href = buildHref({
                query,
                instrument: chip.id,
                difficulty: diff,
                capo: capoF,
                sort: sortF,
              });
              const selected = active === chip.id;
              return (
                <Link
                  key={chip.id}
                  href={href}
                  className={chipClass(selected, "accent")}
                  aria-current={selected ? "page" : undefined}
                >
                  {chip.label}
                </Link>
              );
            })}
          </FilterRow>

          <FilterRow label="Capo" ariaLabel="Capo filters">
            {CAPOS.map((chip) => {
              const href = buildHref({
                query,
                instrument: active,
                difficulty: diff,
                capo: chip.id,
                sort: sortF,
              });
              const selected = capoF === chip.id;
              return (
                <Link
                  key={chip.id || "capo-any"}
                  href={href}
                  className={chipClass(selected, "yellow")}
                  aria-current={selected ? "page" : undefined}
                >
                  {chip.label}
                </Link>
              );
            })}
          </FilterRow>

          <FilterRow label="Level" ariaLabel="Difficulty filters">
            {DIFFS.map((chip) => {
              const href = buildHref({
                query,
                instrument: active,
                difficulty: chip.id,
                capo: capoF,
                sort: sortF,
              });
              const selected = diff === chip.id;
              return (
                <Link
                  key={chip.id || "diff-any"}
                  href={href}
                  className={chipClass(selected, "aqua")}
                  aria-current={selected ? "page" : undefined}
                >
                  {chip.label}
                </Link>
              );
            })}
          </FilterRow>

          <FilterRow label="Sort" ariaLabel="Sort order">
            {SORTS.map((chip) => {
              const href = buildHref({
                query,
                instrument: active,
                difficulty: diff,
                capo: capoF,
                sort: chip.id,
              });
              const selected = sortF === chip.id;
              return (
                <Link
                  key={chip.id || "sort-match"}
                  href={href}
                  className={chipClass(selected, "muted")}
                  aria-current={selected ? "page" : undefined}
                >
                  {chip.label}
                </Link>
              );
            })}
          </FilterRow>
        </div>
      </div>
    </div>
  );
}

function FilterRow({
  label,
  ariaLabel,
  children,
}: {
  label: string;
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="search-filter-row">
      <span className="search-filter-row-label">{label}</span>
      <div className="search-filter-chips" role="group" aria-label={ariaLabel}>
        {children}
      </div>
    </div>
  );
}
