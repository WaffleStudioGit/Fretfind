"use client";

type Props = {
  /** When true, collapse by default (intermediate/advanced). */
  collapsed?: boolean;
  className?: string;
};

const EXAMPLE = `e|--0-----3-----|
B|----1-----0---|
G|------0-------|
D|--------------|
A|--------------|
E|--------------|`;

export function HowToReadTabs({ collapsed = false, className = "" }: Props) {
  return (
    <details
      className={`rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-4 ${className}`}
      open={!collapsed}
    >
      <summary className="cursor-pointer font-[family-name:var(--font-display)] text-lg font-semibold">
        How to read guitar tabs
      </summary>
      <div className="mt-3 max-w-2xl space-y-3 text-sm text-[var(--fg-muted)]">
        <p>
          Tablature (tabs) shows <strong className="text-[var(--fg)]">where</strong> to put your
          fingers on a guitar — six lines for six strings. The top line is the thin high{" "}
          <strong className="text-[var(--fg)]">e</strong> string; the bottom is the thick low{" "}
          <strong className="text-[var(--fg)]">E</strong>.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Numbers are <strong className="text-[var(--fg)]">frets</strong> (0 = open string).
          </li>
          <li>
            Read left → right in time. Stacked numbers = notes played together (a chord).
          </li>
          <li>
            <code className="text-[var(--fg)]">|</code> marks bars.{" "}
            <code className="text-[var(--fg)]">-</code> is empty time on that string.
          </li>
          <li>
            Common marks: <code className="text-[var(--fg)]">h</code> hammer-on,{" "}
            <code className="text-[var(--fg)]">p</code> pull-off,{" "}
            <code className="text-[var(--fg)]">/</code> slide up,{" "}
            <code className="text-[var(--fg)]">b</code> bend,{" "}
            <code className="text-[var(--fg)]">x</code> mute.
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--bg-raised)] p-3 font-mono text-xs leading-relaxed text-[var(--fg)]">
          {EXAMPLE}
        </pre>
        <p className="text-xs text-[var(--fg-dim)]">
          Tip: open the tuner on this page, pick a string, and match the reference tone before you
          practice a tab.
        </p>
      </div>
    </details>
  );
}
