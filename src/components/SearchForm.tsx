"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type Props = {
  initialQuery?: string;
  instrument?: string;
  large?: boolean;
  autoFocus?: boolean;
};

export function SearchForm({
  initialQuery = "",
  instrument = "all",
  large = false,
  autoFocus = false,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (instrument && instrument !== "all") params.set("instrument", instrument);
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  }

  return (
    <form onSubmit={onSubmit} className={`w-full ${large ? "max-w-2xl" : "max-w-xl"}`}>
      <label className="sr-only" htmlFor="fretfind-search">
        Search guitar and bass tabs
      </label>
      <div
        className="flex overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)]"
        style={{ boxShadow: "var(--shadow)" }}
      >
        <input
          id="fretfind-search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus={autoFocus}
          placeholder="Search guitar & bass songs, artists…"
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
  );
}
