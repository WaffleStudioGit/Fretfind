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
    <>
      {/* Fixed (not sticky): iOS rubber-band must not drag chrome under Dynamic Island */}
      <header className="site-header z-40 w-full max-w-full border-b border-[var(--border)] print:hidden">
        <div className="site-header-inner shell flex h-11 w-full min-w-0 items-center gap-2 sm:h-12 sm:gap-3">
          <Link
            href="/"
            className="brand-home shrink-0 leading-none transition opacity-95 hover:opacity-100 md:order-last"
            aria-label="FretFind home"
          >
            <BrandMark size="sm" withWordmark showMark={false} />
          </Link>
          <nav
            className="hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto text-sm md:flex [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
            <Link className="nav-link shrink-0" href="/tools/">
              Tools
            </Link>
            <Link className="nav-link shrink-0" href="/editor/">
              Editor
            </Link>
            <Link className="nav-link shrink-0" href="/account/">
              {label ? "Account" : "Sign in"}
            </Link>
            {label ? (
              <span className="ml-1 hidden shrink-0 rounded border border-[var(--border)] px-2 py-1 text-xs text-[var(--fg-muted)] lg:inline">
                {label}
              </span>
            ) : null}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 md:ml-0">
            <Link
              className="nav-link shrink-0 text-xs md:hidden"
              href="/account/"
            >
              {label ? "Account" : "Sign in"}
            </Link>
            <ThemeSwitcher />
          </div>
        </div>
      </header>
      <div className="site-header-offset" aria-hidden="true" />
    </>
  );
}
