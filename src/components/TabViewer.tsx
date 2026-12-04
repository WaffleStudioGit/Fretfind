"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChordDiagram } from "./ChordDiagram";
import { PracticeToolbar, type FontSize } from "./PracticeToolbar";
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
        <div className="border-b border-[var(--border)] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--yellow)] sm:px-4 md:text-sm">
          {preamble.map((l) => (
            <div key={l} className="whitespace-pre">
              {l}
            </div>
          ))}
        </div>
      )}
      <pre
        className={`tab-pre px-3 py-3 font-[family-name:var(--font-mono)] tracking-wide text-[var(--fg)] sm:px-4 ${FONT_CLASS[fontSize]}`}
      >
        {staff.join("\n")}
      </pre>
      {postamble.length > 0 && (
        <p className="border-t border-[var(--border)] px-3 py-2 text-xs text-[var(--fg-dim)] sm:px-4">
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
    <section className="tab-section" id={`sec-${section.name.replace(/\W+/g, "-").toLowerCase()}`}>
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
        <div className="min-w-0 rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 sm:px-4">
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
  const [capo, setCapo] = useState(0);
  const [fontSize, setFontSize] = useState<FontSize>("md");
  const [helpOpen, setHelpOpen] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const scrollRef = useRef<number | null>(null);

  const offset = semitones + capo;
  const chords = useMemo(
    () => transposeSymbols(tab.chords, offset),
    [tab.chords, offset],
  );
  const voicings = useMemo(() => {
    if (offset === 0) return initialVoicings;
    return getChords(chords);
  }, [chords, initialVoicings, offset]);

  const sections = useMemo(() => {
    if (offset === 0) return tab.sections;
    return tab.sections.map((section) => ({
      ...section,
      lines: section.lines.map((line) => transposeSectionLine(line, offset)),
    }));
  }, [offset, tab.sections]);

  const bumpFont = useCallback((dir: 1 | -1) => {
    setFontSize((cur) => {
      const order: FontSize[] = ["sm", "md", "lg"];
      const i = order.indexOf(cur);
      return order[Math.min(order.length - 1, Math.max(0, i + dir))] ?? cur;
    });
  }, []);

  const copyChords = useCallback(async () => {
    const text = chords.join(" ");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Failed");
    }
    window.setTimeout(() => setCopyStatus(null), 1500);
  }, [chords]);

  useEffect(() => {
    if (!autoScroll) {
      if (scrollRef.current) window.clearInterval(scrollRef.current);
      scrollRef.current = null;
      return;
    }
    scrollRef.current = window.setInterval(() => {
      window.scrollBy({ top: 1, behavior: "auto" });
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= max - 2) setAutoScroll(false);
    }, 40);
    return () => {
      if (scrollRef.current) window.clearInterval(scrollRef.current);
    };
  }, [autoScroll]);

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
      } else if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        setAutoScroll((v) => !v);
      } else if (e.key === "c" || e.key === "C") {
        if (e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        copyChords();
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
  }, [bumpFont, copyChords]);

  const shiftLabel =
    offset === 0
      ? null
      : `${capo > 0 ? `capo ${capo}` : ""}${capo > 0 && semitones !== 0 ? " · " : ""}${
          semitones !== 0 ? `transpose ${semitones > 0 ? "+" : ""}${semitones}` : ""
        }`;

  return (
    <article className="tab-viewer mx-auto w-full min-w-0 max-w-6xl px-3 py-5 sm:px-4 md:py-8">
      <header className="flex min-w-0 flex-col gap-3 border-b border-[var(--border)] pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--accent)] sm:text-xs md:text-sm">
            Solo guitar
            {tab.tabTypes.includes("chords") ? " · chords" : ""}
            {tab.sample ? " · sample" : ""}
            {capo > 0 ? ` · capo ${capo}` : ""}
          </p>
          <h1 className="mt-1 break-words font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-tight text-[var(--fg)] sm:text-3xl md:text-4xl">
            {tab.title}
          </h1>
          <p className="mt-1 break-words text-sm text-[var(--fg-muted)] sm:text-base md:text-lg">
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
              Songsterr
            </a>
          )}
          <button type="button" className="tool-btn tool-btn-sm print:hidden" onClick={() => window.print()}>
            Print
          </button>
          <button
            type="button"
            className="tool-btn tool-btn-sm print:hidden"
            onClick={() => setHelpOpen(true)}
            aria-label="Keyboard shortcuts"
          >
            ?
          </button>
        </div>
      </header>

      <PracticeToolbar
        semitones={semitones}
        onSemitones={setSemitones}
        capo={capo}
        onCapo={setCapo}
        fontSize={fontSize}
        onFontSize={setFontSize}
        autoScroll={autoScroll}
        onAutoScroll={setAutoScroll}
        onCopyChords={copyChords}
        copyStatus={copyStatus}
        tuningMidi={solo?.tuning}
      />

      {voicings.length > 0 && (
        <section className="chord-strip sticky top-[2.75rem] z-30 mt-3 rounded-md border border-[var(--border)] bg-[var(--bg)]/96 px-2.5 py-2.5 backdrop-blur sm:px-3 md:top-[3.25rem]">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] uppercase tracking-wide text-[var(--fg-muted)] sm:text-xs">
            <span>
              Chords
              {shiftLabel ? ` · ${shiftLabel}` : ""}
            </span>
            <span className="normal-case tracking-normal md:hidden">swipe →</span>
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

      <div className="mt-5 grid w-full min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-6">
        <div className="min-w-0 space-y-6">
          {sections.map((section) => (
            <SectionBlock key={section.name} section={section} fontSize={fontSize} />
          ))}
          {tab.attribution && (
            <p className="text-xs text-[var(--fg-muted)]">{tab.attribution}</p>
          )}
        </div>

        <aside className="hidden h-fit min-w-0 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] p-4 lg:block print:hidden">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--fg)]">
            Solo guitar
          </h3>
          <p className="mt-2 text-sm text-[var(--fg)]">
            One combined practice part — overview, chords, and strum/riff.
          </p>
          <dl className="mt-3 space-y-2 text-xs text-[var(--fg-muted)]">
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
            {capo > 0 && (
              <div>
                <dt className="uppercase tracking-wide">Capo</dt>
                <dd className="text-[var(--fg)]">Fret {capo}</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </article>
  );
}
