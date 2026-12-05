"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { listRecentSearches, pushRecentSearch } from "@/lib/recent-searches";

type Props = {
  initialQuery?: string;
  instrument?: string;
  difficulty?: string;
  capo?: string;
  sort?: string;
  large?: boolean;
  /** Drop max-width so the field can fill its parent (ultrawide / full shell). */
  fluid?: boolean;
  autoFocus?: boolean;
  showRecent?: boolean;
};

export function SearchForm({
  initialQuery = "",
  instrument = "all",
  difficulty = "",
  capo = "",
  sort = "",
  large = false,
  fluid = false,
  autoFocus = false,
  showRecent = false,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (showRecent) setRecent(listRecentSearches());
  }, [showRecent]);

  function withFilters(qRaw: string) {
    const q = qRaw.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (instrument && instrument !== "all") params.set("instrument", instrument);
    if (difficulty) params.set("difficulty", difficulty);
    if (capo) params.set("capo", capo);
    if (sort) params.set("sort", sort);
    return params.toString();
  }

  function go(qRaw: string) {
    const q = qRaw.trim();
    if (q) pushRecentSearch(q);
    const qs = withFilters(q);
    router.push(qs ? `/search/?${qs}` : "/search/");
    if (showRecent) setRecent(listRecentSearches());
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    go(query);
  }

  const widthClass = fluid ? "w-full max-w-none" : large ? "w-full max-w-2xl" : "w-full max-w-xl";

  return (
    <div className={widthClass}>
      <form onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="fretfind-search">
          Search guitar tabs
        </label>
        <div
          className="flex overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)]"
        >
          <input
            id="fretfind-search"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus={autoFocus}
            placeholder="Search guitar songs, artists…"
            className={`min-w-0 flex-1 bg-transparent px-4 text-[var(--fg)] outline-none placeholder:text-[var(--fg-dim)] ${
              large ? "py-4 text-base md:text-lg" : "py-3 text-sm"
            }`}
          />
          <button
            type="submit"
            className={`shrink-0 bg-[var(--accent)] px-5 font-semibold text-[var(--control-fg)] transition hover:bg-[var(--accent-hot)] ${
              large ? "text-base" : "text-sm"
            }`}
          >
            Search
          </button>
        </div>
      </form>
      {showRecent && recent.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--fg-dim)]">Recent:</span>
          {recent.map((item) => {
            const params = new URLSearchParams();
            params.set("q", item);
            if (instrument && instrument !== "all") params.set("instrument", instrument);
            if (difficulty) params.set("difficulty", difficulty);
            if (capo) params.set("capo", capo);
            if (sort) params.set("sort", sort);
            return (
              <Link
                key={item}
                href={`/search/?${params.toString()}`}
                className="rounded border border-[var(--border)] bg-[var(--bg-soft)] px-2 py-1 text-[var(--fg)] transition hover:border-[var(--accent)]"
                onClick={() => pushRecentSearch(item)}
              >
                {item}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
