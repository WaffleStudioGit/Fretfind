"use client";

import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { useAuth } from "./AuthProvider";

type Props = {
  viewerName?: string | null;
  compact?: boolean;
};

export function SiteNav({ viewerName }: Props) {
  const { ready, user } = useAuth();
  const label = viewerName || (ready && user ? user.username : null);

  return (
    <header className="site-header sticky top-0 z-40 w-full max-w-full border-b border-[var(--border)] bg-[var(--bg)]/94 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-11 w-full min-w-0 max-w-6xl items-center gap-2 px-3 sm:h-12 sm:gap-3 sm:px-4">
        <nav
          className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto text-sm [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Primary"
        >
          <Link className="nav-link shrink-0" href="/search/">
            Search
          </Link>
          <Link className="nav-link shrink-0" href="/chords/">
            Chords
          </Link>
          <Link className="nav-link shrink-0" href="/saved/">
            My tabs
          </Link>
          <Link className="nav-link shrink-0" href="/account/">
            {label ? "Account" : "Sign in"}
          </Link>
          {label ? (
            <span className="ml-1 hidden shrink-0 rounded border border-[var(--border)] px-2 py-1 text-xs text-[var(--fg-muted)] md:inline">
              {label}
            </span>
          ) : null}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeSwitcher />
          <Link
            href="/"
            className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)]/80 px-2 py-1 transition hover:border-[var(--accent)] hover:bg-[var(--bg-raised)] sm:px-2.5 sm:py-1.5"
            aria-label="Fretfind home"
          >
            <BrandMark size="sm" />
          </Link>
        </div>
      </div>
    </header>
  );
}
