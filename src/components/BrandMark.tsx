import Image from "next/image";

type Props = {
  size?: "sm" | "lg" | "hero";
  className?: string;
  /** Show cream/orange concept-01 wordmark. */
  withWordmark?: boolean;
  /** Show FF mark (plated or bare). Default: on for lg/hero, off for sm. */
  showMark?: boolean;
};

const MARK = {
  sm: { px: 28, className: "h-7 w-7" },
  lg: { px: 44, className: "h-11 w-11" },
  hero: { px: 72, className: "h-14 w-14 md:h-[4.5rem] md:w-[4.5rem]" },
} as const;

const WORD = {
  lg: {
    src: "/brand/fretfind-logo.png",
    width: 789,
    height: 231,
    className: "h-10 w-auto object-contain object-left",
  },
  hero: {
    src: "/brand/fretfind-logo.png",
    width: 789,
    height: 231,
    className: "h-12 w-auto object-contain object-left md:h-[4.25rem]",
  },
} as const;

/** Crisp header wordmark — CSS text + orange swoosh (avoids soft PNG downscales). */
function HeaderWordmark() {
  return (
    <span className="brand-wordmark-text" aria-label="FretFind">
      <span className="brand-wordmark-text-label" aria-hidden="true">
        Fret
        <span className="brand-wordmark-accent">
          F
          <svg
            className="brand-wordmark-swoosh"
            viewBox="0 0 28 8"
            width="28"
            height="8"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M2 5.5 C9 7.5 16 7.2 26 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
            />
          </svg>
        </span>
        ind
      </span>
    </span>
  );
}

export function BrandMark({
  size = "sm",
  className = "",
  withWordmark,
  showMark,
}: Props) {
  const mark = MARK[size];
  const showWord = withWordmark ?? size !== "sm";
  const showFf = showMark ?? size !== "sm";
  const useTextWordmark = size === "sm" && showWord;

  return (
    <span
      className={`inline-flex items-center gap-2.5 ${className}`}
      data-brand-slot="logo"
    >
      {showFf ? (
        <Image
          src={size === "sm" ? "/brand/fretfind-ff-bare.png" : "/brand/fretfind-ff-mark.png"}
          alt={showWord ? "" : "FretFind"}
          width={mark.px}
          height={mark.px}
          priority={size === "hero" || size === "sm"}
          className={`${mark.className} shrink-0 object-contain ${size === "sm" ? "" : "rounded-md"}`}
        />
      ) : null}
      {useTextWordmark ? <HeaderWordmark /> : null}
      {!useTextWordmark && showWord && size !== "sm" ? (
        <Image
          src={WORD[size].src}
          alt="FretFind"
          width={WORD[size].width}
          height={WORD[size].height}
          priority={size === "hero"}
          className={WORD[size].className}
        />
      ) : null}
    </span>
  );
}
