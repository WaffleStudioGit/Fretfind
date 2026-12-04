"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ResultsList } from "@/components/ResultsList";
import { SearchFilters } from "@/components/SearchFilters";
import { SearchForm } from "@/components/SearchForm";
import { pushRecentSearch } from "@/lib/recent-searches";
import { searchTabs } from "@/lib/songsterr";
import type { InstrumentFilter } from "@/lib/instruments";
import type { SearchResult } from "@/lib/types";

function SearchInner() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const instrument = searchParams.get("instrument") ?? "all";

  const [results, setResults] = useState<SearchResult[]>([]);
  const [mode, setMode] = useState<"live" | "demo">("demo");
  const [notice, setNotice] = useState<string>("Loading…");
  const [filter, setFilter] = useState<InstrumentFilter>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    if (q.trim()) pushRecentSearch(q);
    searchTabs(q, instrument).then((payload) => {
      if (cancelled) return;
      setResults(payload.results);
      setMode(payload.mode);
      setNotice(payload.notice ?? "Results");
      setFilter(payload.filter);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [q, instrument]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Search guitar
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-dim)]">
            {loading ? "Loading…" : notice}
            {!loading && (mode === "live" ? " · live API" : " · demo catalog")}
          </p>
        </div>
        <SearchForm initialQuery={q} instrument={filter} showRecent />
      </div>

      <SearchFilters query={q} active={filter} />

      {loading ? (
        <p className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-8 text-center text-[var(--fg-dim)]">
          Searching…
        </p>
      ) : (
        <ResultsList results={results} />
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8 text-[var(--fg-dim)]">
          Loading search…
        </div>
      }
    >
      <SearchInner />
    </Suspense>
  );
}
