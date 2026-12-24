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
  sm: {
    width: 96,
    height: 28,
    className: "brand-wordmark-img h-7 w-auto",
    dark: "/brand/fretfind-logo-header.png",
    light: "/brand/fretfind-logo-light-header.png",
  },
  lg: {
    width: 137,
    height: 40,
    className: "brand-wordmark-img h-10 w-auto",
    dark: "/brand/fretfind-logo.png",
    light: "/brand/fretfind-logo-light.png",
  },
  hero: {
    width: 232,
    height: 68,
    className: "brand-wordmark-img h-12 w-auto md:h-[4.25rem]",
    dark: "/brand/fretfind-logo.png",
    light: "/brand/fretfind-logo-light.png",
  },
} as const;

export function BrandMark({
  size = "sm",
  className = "",
  withWordmark,
  showMark,
}: Props) {
  const mark = MARK[size];
  const word = WORD[size];
  const showWord = withWordmark ?? size !== "sm";
  const showFf = showMark ?? size !== "sm";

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
          className={`${mark.className} brand-mark-img shrink-0 object-contain ${size === "sm" ? "" : "rounded-md"}`}
        />
      ) : null}
      {showWord ? (
        <>
          <Image
            src={word.dark}
            alt="FretFind"
            width={word.width}
            height={word.height}
            priority={size === "hero" || size === "sm"}
            className={`${word.className} brand-wordmark-on-dark object-contain object-left`}
          />
          <Image
            src={word.light}
            alt="FretFind"
            width={word.width}
            height={word.height}
            priority={size === "hero" || size === "sm"}
            className={`${word.className} brand-wordmark-on-light object-contain object-left`}
          />
        </>
      ) : null}
    </span>
  );
}
