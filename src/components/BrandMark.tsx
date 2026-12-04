type Props = {
  size?: "sm" | "lg" | "hero";
  className?: string;
};

export function BrandMark({ size = "sm", className = "" }: Props) {
  const dims =
    size === "hero" ? "h-16 w-16 md:h-20 md:w-20" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const text =
    size === "hero"
      ? "text-4xl md:text-6xl tracking-tight"
      : size === "lg"
        ? "text-2xl tracking-tight"
        : "text-lg tracking-tight";

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Brand slot — replace with Lincoln's logo from media/logo-concepts when chosen */}
      <span
        aria-hidden
        className={`${dims} relative shrink-0 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg-soft)]`}
        data-brand-slot="logo"
      >
        <svg viewBox="0 0 64 64" className="h-full w-full p-1.5 text-[var(--accent)]">
          <rect x="8" y="12" width="48" height="6" rx="1" fill="currentColor" opacity="0.35" />
          <rect x="8" y="24" width="48" height="6" rx="1" fill="currentColor" opacity="0.55" />
          <rect x="8" y="36" width="48" height="6" rx="1" fill="currentColor" opacity="0.75" />
          <rect x="8" y="48" width="48" height="6" rx="1" fill="currentColor" />
          <circle cx="22" cy="27" r="3.2" fill="var(--bg)" />
          <circle cx="34" cy="39" r="3.2" fill="var(--bg)" />
          <circle cx="46" cy="27" r="3.2" fill="var(--bg)" />
        </svg>
      </span>
      <span className={`font-[family-name:var(--font-display)] font-bold text-[var(--fg)] ${text}`}>
        Fretfind
      </span>
    </div>
  );
}
