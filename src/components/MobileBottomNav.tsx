"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = {
  href: string;
  label: string;
  match: (path: string) => boolean;
  icon: "home" | "search" | "chords" | "saved";
};

const ITEMS: Item[] = [
  {
    href: "/",
    label: "Home",
    match: (p) => p === "/" || p === "",
    icon: "home",
  },
  {
    href: "/search/",
    label: "Search",
    match: (p) => p.startsWith("/search") || p.startsWith("/tab"),
    icon: "search",
  },
  {
    href: "/chords/",
    label: "Chords",
    match: (p) => p.startsWith("/chords"),
    icon: "chords",
  },
  {
    href: "/saved/",
    label: "My tabs",
    match: (p) => p.startsWith("/saved"),
    icon: "saved",
  },
];

function NavIcon({ name, active }: { name: Item["icon"]; active: boolean }) {
  const stroke = active ? "var(--accent)" : "currentColor";
  const fill = active ? "color-mix(in srgb, var(--accent) 18%, transparent)" : "none";
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill,
    stroke,
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5z" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16.2 16.2 3.3 3.3" />
        </svg>
      );
    case "chords":
      return (
        <svg {...common}>
          <path d="M6 4v16M10 7v13M14 5v15M18 8v12" />
          <path d="M5 9h3M9 12h3M13 10h3M17 14h3" opacity={0.55} />
        </svg>
      );
    case "saved":
      return (
        <svg {...common}>
          <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.5L6 20V5a1 1 0 0 1 1-1z" />
        </svg>
      );
  }
}

export function MobileBottomNav() {
  const pathname = usePathname() || "/";
  const normalized = pathname.endsWith("/") && pathname.length > 1
    ? pathname.slice(0, -1)
    : pathname;

  return (
    <nav
      className="mobile-bottom-nav print:hidden md:hidden"
      aria-label="Mobile primary"
    >
      <ul className="mobile-bottom-nav-list">
        {ITEMS.map((item) => {
          const active = item.match(normalized) || item.match(pathname);
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                className={`mobile-bottom-nav-link ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <NavIcon name={item.icon} active={active} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
