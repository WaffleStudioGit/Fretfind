import Image from "next/image";

type Props = {
  size?: "sm" | "lg" | "hero";
  className?: string;
};

const SIZES = {
  sm: { height: 28, className: "h-7 w-auto" },
  lg: { height: 40, className: "h-10 w-auto" },
  hero: { height: 72, className: "h-14 w-auto md:h-[4.5rem]" },
} as const;

export function BrandMark({ size = "sm", className = "" }: Props) {
  const dims = SIZES[size];

  return (
    <span
      className={`inline-flex items-center ${className}`}
      data-brand-slot="logo"
    >
      <Image
        src="/brand/fretfind-logo.png"
        alt="Fretfind"
        width={789}
        height={231}
        priority={size === "hero" || size === "sm"}
        className={`${dims.className} object-contain object-left`}
      />
    </span>
  );
}
