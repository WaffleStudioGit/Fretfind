import Image from "next/image";

type Props = {
  size?: "sm" | "lg" | "hero";
  className?: string;
  /** Show cream/orange wordmark beside the FF mark (hero/home). */
  withWordmark?: boolean;
};

const MARK = {
  sm: { px: 28, className: "h-7 w-7" },
  lg: { px: 44, className: "h-11 w-11" },
  hero: { px: 72, className: "h-14 w-14 md:h-[4.5rem] md:w-[4.5rem]" },
} as const;

const WORD = {
  sm: { height: 28, className: "h-7 w-auto" },
  lg: { height: 40, className: "h-10 w-auto" },
  hero: { height: 72, className: "h-12 w-auto md:h-[4.25rem]" },
} as const;

export function BrandMark({ size = "sm", className = "", withWordmark }: Props) {
  const mark = MARK[size];
  const word = WORD[size];
  const showWord = withWordmark ?? size !== "sm";

  return (
    <span
      className={`inline-flex items-center gap-2.5 ${className}`}
      data-brand-slot="logo"
    >
      <Image
        src={size === "sm" ? "/brand/fretfind-ff-bare.png" : "/brand/fretfind-ff-mark.png"}
        alt={showWord ? "" : "Fretfind"}
        width={mark.px}
        height={mark.px}
        priority={size === "hero" || size === "sm"}
        className={`${mark.className} shrink-0 object-contain ${size === "sm" ? "" : "rounded-md"}`}
      />
      {showWord ? (
        <Image
          src="/brand/fretfind-logo.png"
          alt="Fretfind"
          width={789}
          height={231}
          priority={size === "hero"}
          className={`${word.className} object-contain object-left`}
        />
      ) : null}
    </span>
  );
}
