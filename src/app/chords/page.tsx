"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { ChordDiagram } from "@/components/ChordDiagram";
import { chordDbStats, searchChords } from "@/lib/chords";

export default function ChordsPage() {
  const [query, setQuery] = useState("");
  const [applied, setApplied] = useState("");
  const chords = useMemo(() => searchChords(applied, 48), [applied]);
  const stats = chordDbStats();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setApplied(query.trim());
  }

  return (
    <div className="shell py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Guitar chord library
      </h1>
      <p className="shell-prose mt-1 text-sm text-[var(--fg-dim)]">
        {stats.voicings.toLocaleString()} chord qualities ·{" "}
        {stats.positions.toLocaleString()} fingerings from open chords-db.
        Fretfind is guitar only — this library covers guitar voicings for chord
        practice.
      </p>

      <form className="shell-form mt-6" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="chord-q">
          Filter chords
        </label>
        <div className="flex overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)]">
          <input
            id="chord-q"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter e.g. maj7, Am, F#"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none"
          />
          <button
            type="submit"
            className="bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--control-fg)]"
          >
            Filter
          </button>
        </div>
      </form>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10">
        {chords.map((chord) => (
          <div
            key={chord.symbol}
            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-2 py-3 text-center shadow-[var(--shadow)]"
          >
            <ChordDiagram symbol={chord.symbol} position={chord.positions[0]} />
            <div className="mt-1 text-[10px] text-[var(--fg-dim)]">
              {chord.positions.length} voicing
              {chord.positions.length === 1 ? "" : "s"}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-[var(--fg-dim)]">
        Need a song?{" "}
        <Link href="/search/" className="text-[var(--aqua)] hover:underline">
          Search tabs
        </Link>
      </p>
    </div>
  );
}
