import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { SearchForm } from "@/components/SearchForm";
import { listDemoResults } from "@/lib/demo-tabs";

export default function HomePage() {
  const featured = listDemoResults().slice(0, 4);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="fretboard-bg" aria-hidden />
        <div className="relative mx-auto flex min-h-[72vh] max-w-6xl flex-col justify-center px-4 py-16 md:py-24">
          <div className="hero-glow max-w-xl">
            <BrandMark size="hero" />
          </div>
          <p className="hero-sub mt-5 max-w-xl text-base text-[var(--fg-dim)] md:text-lg">
            Guitar tabs &amp; chords — readable practice tabs with real fret
            numbers, chord diagrams, and a saved list for songs you are learning.
          </p>
          <div className="hero-search mt-8">
            <SearchForm large autoFocus showRecent />
          </div>
          <div className="mt-5 flex flex-wrap gap-3 text-sm text-[var(--fg-dim)]">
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
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)]">
              Practice sheets
            </h2>
            <p className="text-sm text-[var(--fg-dim)]">
              Original Fretfind samples — always available offline from the demo catalog.
            </p>
          </div>
          <Link href="/search/" className="text-sm text-[var(--aqua)] hover:underline">
            See all search
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {featured.map((item) => (
            <li key={item.id}>
              <Link
                href={`/tab/?id=${encodeURIComponent(item.id)}`}
                className="block rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 py-4 shadow-[var(--shadow)] transition hover:border-[var(--accent)]"
              >
                <div className="font-medium text-[var(--fg)]">{item.title}</div>
                <div className="text-sm text-[var(--fg-dim)]">{item.artist}</div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
