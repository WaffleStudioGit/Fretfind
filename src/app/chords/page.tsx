import { ChordDiagram } from "@/components/ChordDiagram";
import { chordDbStats, searchChords } from "@/lib/chords";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function ChordsPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const chords = searchChords(q, 48);
  const stats = chordDbStats();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Guitar chord library
      </h1>
      <p className="mt-1 text-sm text-[var(--fg-dim)]">
        {stats.voicings.toLocaleString()} chord qualities ·{" "}
        {stats.positions.toLocaleString()} fingerings from open chords-db.
        Fretfind is guitar &amp; bass only — this library covers guitar voicings
        for chord practice.
      </p>

      <form className="mt-6 max-w-md">
        <label className="sr-only" htmlFor="chord-q">
          Filter chords
        </label>
        <div className="flex overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)]">
          <input
            id="chord-q"
            name="q"
            defaultValue={q}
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

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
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
        <Link href="/search" className="text-[var(--aqua)] hover:underline">
          Search tabs
        </Link>
      </p>
    </div>
  );
}
