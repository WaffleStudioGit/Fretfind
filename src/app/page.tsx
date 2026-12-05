import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { SearchForm } from "@/components/SearchForm";
import { listDemoResults } from "@/lib/demo-tabs";

export default function HomePage() {
  const featured = listDemoResults();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="fretboard-bg" aria-hidden />
        <div className="shell relative flex min-h-[52vh] flex-col justify-center gap-8 py-14 md:py-20">
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-end">
            <div className="min-w-0">
              <div className="hero-glow">
                <BrandMark size="hero" withWordmark />
              </div>
              <p className="hero-sub mt-5 max-w-2xl text-base text-[var(--fg-dim)] md:text-lg">
                Guitar tabs &amp; chords — readable practice tabs with real fret
                numbers, chord diagrams, and a saved list for songs you are learning.
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-3 text-sm text-[var(--fg-dim)] lg:justify-end">
              <Link className="text-[var(--accent)] hover:underline" href="/search/?q=metallica">
                Try “metallica”
              </Link>
              <span aria-hidden>·</span>
              <Link className="hover:underline" href="/chords/">
                Browse chord library
              </Link>
              <span aria-hidden>·</span>
              <Link className="hover:underline" href="/saved/">
                My tabs
              </Link>
            </div>
          </div>
          <div className="hero-search min-w-0 w-full">
            <SearchForm large fluid autoFocus showRecent />
          </div>
        </div>
      </section>

      <section className="shell py-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)]">
              Practice sheets
            </h2>
            <p className="text-sm text-[var(--fg-dim)]">
              Original Fretfind samples — always available offline from the demo catalog.
            </p>
          </div>
          <Link href="/search/" className="shrink-0 text-sm text-[var(--aqua)] hover:underline">
            See all search
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {featured.map((item) => (
            <li key={item.id} className="min-w-0">
              <Link
                href={`/tab/?id=${encodeURIComponent(item.id)}`}
                className="block h-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 py-4 shadow-[var(--shadow)] transition hover:border-[var(--accent)]"
              >
                <div className="font-medium text-[var(--fg)]">{item.title}</div>
                <div className="mt-1 text-sm text-[var(--fg-dim)]">{item.artist}</div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
