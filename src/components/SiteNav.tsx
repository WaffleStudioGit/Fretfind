import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { ThemeSwitcher } from "./ThemeSwitcher";

type Props = {
  viewerName?: string | null;
  compact?: boolean;
};

export function SiteNav({ viewerName }: Props) {
  return (
    <header className="sticky top-0 z-40 w-full max-w-full border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex w-full min-w-0 max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <nav className="flex min-w-0 flex-wrap items-center gap-1 text-sm md:gap-2">
          <Link className="nav-link" href="/search">
            Search
          </Link>
          <Link className="nav-link" href="/chords">
            Chords
          </Link>
          <Link className="nav-link" href="/saved">
            My tabs
          </Link>
          <span className="ml-1 hidden rounded border border-[var(--border)] px-2 py-1 text-xs text-[var(--fg-dim)] sm:inline">
            {viewerName ? viewerName : "Local saves"}
          </span>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeSwitcher />
          <Link
            href="/"
            className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)]/80 px-2.5 py-1.5 transition hover:border-[var(--accent)] hover:bg-[var(--bg-raised)]"
            aria-label="Fretfind home"
          >
            <BrandMark size="sm" />
          </Link>
        </div>
      </div>
    </header>
  );
}
