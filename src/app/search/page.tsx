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
  const difficulty = searchParams.get("difficulty") ?? "";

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
      let rows = payload.results;
      if (difficulty === "1") rows = rows.filter((r) => (r.difficulty ?? 99) <= 1);
      else if (difficulty === "2") rows = rows.filter((r) => (r.difficulty ?? 99) === 2);
      else if (difficulty === "3") rows = rows.filter((r) => (r.difficulty ?? 0) >= 3);
      setResults(rows);
      setMode(payload.mode);
      setNotice(payload.notice ?? "Results");
      setFilter(payload.filter);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [q, instrument, difficulty]);

  return (
    <div className="shell py-8">
      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:items-end">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Search guitar
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-dim)]">
            {loading ? "Loading…" : notice}
            {!loading && (mode === "live" ? " · live API" : " · demo catalog")}
          </p>
        </div>
        <SearchForm initialQuery={q} instrument={filter} showRecent fluid />
      </div>

      <SearchFilters query={q} active={filter} difficulty={difficulty} />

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
        <div className="shell py-8 text-[var(--fg-dim)]">
          Loading search…
        </div>
      }
    >
      <SearchInner />
    </Suspense>
  );
}
