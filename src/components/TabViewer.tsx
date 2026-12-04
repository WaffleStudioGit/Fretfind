"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChordDiagram } from "./ChordDiagram";
import { Metronome } from "./Metronome";
import { SaveTabButton } from "./SaveTabButton";
import { ShortcutsHelp } from "./ShortcutsHelp";
import { getChords } from "@/lib/chords";
import { formatTuning } from "@/lib/songsterr";
import { transposeSectionLine, transposeSymbols } from "@/lib/transpose";
import type { ChordVoicing, SheetSection, TabDetail } from "@/lib/types";

type Props = {
  tab: TabDetail;
  voicings: ChordVoicing[];
  saved?: boolean;
};

type FontSize = "sm" | "md" | "lg";

const FONT_CLASS: Record<FontSize, string> = {
  sm: "text-[12px] md:text-[13px] leading-[1.4]",
  md: "text-[13px] md:text-[14px] leading-[1.45]",
  lg: "text-[15px] md:text-[16px] leading-[1.5]",
};

function isTabStaff(lines: string[]): boolean {
  const staff = lines.filter((l) => /^[eBGDAE]\|/.test(l.trim()));
  return staff.length >= 4;
}

function TabStaff({
  section,
  fontSize,
}: {
  section: SheetSection;
  fontSize: FontSize;
}) {
  const preamble: string[] = [];
  const staff: string[] = [];
  const postamble: string[] = [];
  let seenStaff = false;

  for (const line of section.lines) {
    const trimmed = line.trim();
    const isStaff = /^[eBGDAE]\|/.test(trimmed);
    if (isStaff) {
      seenStaff = true;
      staff.push(line);
      continue;
    }
    if (!seenStaff) {
      if (trimmed) preamble.push(line);
      continue;
    }
    if (trimmed) postamble.push(line);
  }

  if (!isTabStaff(staff)) {
    return (
      <pre
        className={`tab-pre p-4 font-[family-name:var(--font-mono)] text-[var(--fg)] ${FONT_CLASS[fontSize]}`}
      >
        {section.lines.join("\n")}
      </pre>
    );
  }

  return (
    <div className="tab-sheet">
      {preamble.length > 0 && (
        <div className="border-b border-[var(--border)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--yellow)] md:text-sm">
          {preamble.map((l) => (
            <div key={l} className="whitespace-pre">
              {l}
            </div>
          ))}
        </div>
      )}
      <pre
        className={`tab-pre px-4 py-3 font-[family-name:var(--font-mono)] tracking-wide text-[var(--fg)] ${FONT_CLASS[fontSize]}`}
      >
        {staff.join("\n")}
      </pre>
      {postamble.length > 0 && (
        <p className="border-t border-[var(--border)] px-4 py-2 text-xs text-[var(--fg-dim)]">
          {postamble.join(" ")}
        </p>
      )}
    </div>
  );
}

function SectionBlock({
  section,
  fontSize,
}: {
  section: SheetSection;
  fontSize: FontSize;
}) {
  const tabby = isTabStaff(section.lines);
  return (
    <section className="tab-section">
      <div className="mb-2 flex min-w-0 items-baseline gap-3">
        <h2 className="shrink-0 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--accent)] md:text-xl">
          {section.name}
        </h2>
        <div className="h-px min-w-0 flex-1 bg-[var(--border)]" aria-hidden />
      </div>
      {tabby ? (
        <div className="min-w-0 overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-deep)] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--fg)_6%,transparent)]">
          <TabStaff section={section} fontSize={fontSize} />
        </div>
      ) : (
        <div className="min-w-0 rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-3">
          <div
            className={`space-y-1 break-words font-[family-name:var(--font-mono)] text-[var(--fg)] ${FONT_CLASS[fontSize]}`}
          >
            {section.lines.map((line, i) => (
              <p
                key={`${section.name}-${i}`}
                className={line.trim() ? "whitespace-pre-wrap break-words" : "h-2"}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function TabViewer({ tab, voicings: initialVoicings, saved = false }: Props) {
  const solo = tab.tracks[0];
  const tuning = solo ? formatTuning(solo.tuning) : "Standard (E A D G B E)";
  const [semitones, setSemitones] = useState(0);
  const [fontSize, setFontSize] = useState<FontSize>("md");
  const [helpOpen, setHelpOpen] = useState(false);

  const chords = useMemo(
    () => transposeSymbols(tab.chords, semitones),
    [tab.chords, semitones],
  );
  const voicings = useMemo(() => {
    if (semitones === 0) return initialVoicings;
    return getChords(chords);
  }, [chords, initialVoicings, semitones]);

  const sections = useMemo(() => {
    if (semitones === 0) return tab.sections;
    return tab.sections.map((section) => ({
      ...section,
      lines: section.lines.map((line) => transposeSectionLine(line, semitones)),
    }));
  }, [semitones, tab.sections]);

  const bumpFont = useCallback((dir: 1 | -1) => {
    setFontSize((cur) => {
      const order: FontSize[] = ["sm", "md", "lg"];
      const i = order.indexOf(cur);
      return order[Math.min(order.length - 1, Math.max(0, i + dir))] ?? cur;
    });
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "[") {
        e.preventDefault();
        setSemitones((v) => v - 1);
      } else if (e.key === "]") {
        e.preventDefault();
        setSemitones((v) => v + 1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        bumpFont(1);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        bumpFont(-1);
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        document.querySelector<HTMLButtonElement>("[data-metro-toggle]")?.click();
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        window.print();
      } else if (e.key === "?") {
        e.preventDefault();
        setHelpOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bumpFont]);

  return (
    <article className="tab-viewer mx-auto w-full min-w-0 max-w-6xl px-4 py-6 md:py-8">
      <header className="flex min-w-0 flex-col gap-4 border-b border-[var(--border)] pb-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)] md:text-sm">
            Solo guitar
            {tab.tabTypes.includes("chords") ? " · chords" : ""}
            {tab.sample ? " · sample" : ""}
          </p>
          <h1 className="mt-1 break-words font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)] md:text-4xl">
            {tab.title}
          </h1>
          <p className="mt-1 break-words text-base text-[var(--fg-dim)] md:text-lg">
            {tab.artist}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SaveTabButton
            songId={tab.id}
            title={tab.title}
            artist={tab.artist}
            source={tab.source}
            tabType="guitar"
            initiallySaved={saved}
          />
          {tab.songsterrUrl && (
            <a
              href={tab.songsterrUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-[var(--aqua)] underline-offset-2 hover:underline"
            >
              Open on Songsterr
            </a>
          )}
          <button type="button" className="tool-btn print:hidden" onClick={() => window.print()}>
            Print
          </button>
          <button
            type="button"
            className="tool-btn print:hidden"
            onClick={() => setHelpOpen(true)}
            aria-label="Keyboard shortcuts"
          >
            ?
          </button>
        </div>
      </header>

      <div className="tab-toolbar print:hidden mt-4 flex min-w-0 flex-col gap-3 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-[var(--fg-dim)]">Transpose</span>
          <button
            type="button"
            className="tool-btn"
            onClick={() => setSemitones((v) => v - 1)}
            aria-label="Transpose down"
          >
            −
          </button>
          <span className="min-w-[3.5rem] text-center text-sm tabular-nums text-[var(--fg)]">
            {semitones === 0 ? "0" : semitones > 0 ? `+${semitones}` : String(semitones)}
          </span>
          <button
            type="button"
            className="tool-btn"
            onClick={() => setSemitones((v) => v + 1)}
            aria-label="Transpose up"
          >
            +
          </button>
          <button type="button" className="tool-btn" onClick={() => setSemitones(0)}>
            Reset
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-[var(--fg-dim)]">Tab size</span>
          {(["sm", "md", "lg"] as FontSize[]).map((size) => (
            <button
              key={size}
              type="button"
              className={`tool-btn ${fontSize === size ? "tool-btn-active" : ""}`}
              onClick={() => setFontSize(size)}
            >
              {size.toUpperCase()}
            </button>
          ))}
        </div>
        <Metronome />
      </div>

      {voicings.length > 0 && (
        <section className="chord-strip sticky top-[3.25rem] z-30 mt-4 rounded-md border border-[var(--border)] bg-[var(--bg)]/95 px-3 py-3 backdrop-blur md:px-4">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs uppercase tracking-wide text-[var(--fg-dim)]">
            <span>Chord diagrams{semitones !== 0 ? ` · transposed ${semitones > 0 ? "+" : ""}${semitones}` : ""}</span>
            <span className="normal-case tracking-normal text-[10px] text-[var(--fg-dim)] md:hidden">
              swipe →
            </span>
          </div>
          <div className="chord-strip-inner">
            {voicings.map((chord) => (
              <ChordDiagram
                key={chord.symbol}
                symbol={chord.symbol}
                position={chord.positions[0]}
              />
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 grid w-full min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0 space-y-7">
          {sections.map((section) => (
            <SectionBlock key={section.name} section={section} fontSize={fontSize} />
          ))}
          {tab.attribution && (
            <p className="text-xs text-[var(--fg-dim)]">{tab.attribution}</p>
          )}
        </div>

        <aside className="h-fit min-w-0 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] p-4 print:hidden">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--fg)]">
            Solo guitar
          </h3>
          <p className="mt-2 text-sm text-[var(--fg)]">
            One combined practice part — overview, chords, and strum/riff for solo
            guitar.
          </p>
          <dl className="mt-3 space-y-2 text-xs text-[var(--fg-dim)]">
            <div>
              <dt className="uppercase tracking-wide">Tuning</dt>
              <dd className="text-[var(--aqua)]">{tuning}</dd>
            </div>
            {solo?.difficulty != null && (
              <div>
                <dt className="uppercase tracking-wide">Difficulty</dt>
                <dd>★ {solo.difficulty}</dd>
              </div>
            )}
            {chords.length > 0 && (
              <div>
                <dt className="uppercase tracking-wide">Chords</dt>
                <dd className="break-words text-[var(--fg)]">{chords.join(" · ")}</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </article>
  );
}
