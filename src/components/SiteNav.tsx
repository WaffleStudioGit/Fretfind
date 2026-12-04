import Link from "next/link";
import { BrandMark } from "./BrandMark";

type Props = {
  viewerName?: string | null;
  compact?: boolean;
};

export function SiteNav({ viewerName, compact = false }: Props) {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="shrink-0" aria-label="Fretfind home">
          <BrandMark size={compact ? "sm" : "sm"} />
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-1 text-sm md:gap-2">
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
            {viewerName ? viewerName : "Signed out"}
          </span>
        </nav>
      </div>
    </header>
  );
}
