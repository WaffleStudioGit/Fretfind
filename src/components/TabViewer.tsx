"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChordDiagram } from "./ChordDiagram";
import { PracticeToolbar, type FontSize, type ViewMode } from "./PracticeToolbar";
import { FollowArtistButton } from "./practice/FollowArtistButton";
import { PracticeNotes } from "./practice/PracticeNotes";
import { ProgressionBuilder } from "./practice/ProgressionBuilder";
import { SimilarSongs } from "./practice/SimilarSongs";
import { SaveTabButton } from "./SaveTabButton";
import { ShortcutsHelp } from "./ShortcutsHelp";
import { TabStaff } from "./TabStaff";
import { getChords } from "@/lib/chords";
import { buildShareUrl, readPracticeParams } from "@/lib/share-url";
import { formatTuning } from "@/lib/songsterr";
import { transposeSectionLine, transposeSymbols } from "@/lib/transpose";
import type { ChordVoicing, SheetSection, TabDetail } from "@/lib/types";

type Props = {
  tab: TabDetail;
  voicings: ChordVoicing[];
  saved?: boolean;
};

const FONT_CLASS: Record<FontSize, string> = {
  sm: "text-[12px] md:text-[13px] leading-[1.5]",
  md: "text-[13px] md:text-[15px] leading-[1.55]",
  lg: "text-[15px] md:text-[17px] leading-[1.6]",
};

function isTabStaff(lines: string[]): boolean {
  return lines.filter((l) => /^[eBGDAE]\|/.test(l.trim())).length >= 4;
}

function sectionMatchesView(name: string, mode: ViewMode): boolean {
  if (mode === "all") return true;
  const n = name.toLowerCase();
  const finger = /finger|melody|solo|arpeggio|pick/.test(n);
  const strum = /strum|chord|verse|chorus|bridge|overview|rhythm/.test(n);
  if (mode === "fingerstyle") return finger || (!strum && isLikelyFingerName(n));
  // strum: prefer lyric/chord sections; keep overview; hide pure fingerstyle patterns
  if (finger && !strum) return false;
  return true;
}

function isLikelyFingerName(n: string) {
  return n.includes("tab") || n.includes("pattern");
}

function SectionBlock({
  section,
  fontSize,
}: {
  section: SheetSection;
  fontSize: FontSize;
}) {
  const tabby = isTabStaff(section.lines);
  const isOverview = section.name.toLowerCase() === "overview";

  return (
    <section
      className={`tab-section ${isOverview ? "tab-section-overview" : ""}`}
      id={`sec-${section.name.replace(/\W+/g, "-").toLowerCase()}`}
    >
      <div className="mb-2.5 flex min-w-0 items-baseline gap-3">
        <h2
          className={`shrink-0 font-[family-name:var(--font-display)] font-semibold md:text-xl ${
            isOverview
              ? "text-base uppercase tracking-[0.12em] text-[var(--fg-muted)]"
              : "text-lg text-[var(--accent)]"
          }`}
        >
          {section.name}
        </h2>
        <div className="h-px min-w-0 flex-1 bg-[var(--border)]" aria-hidden />
      </div>
      {tabby ? (
        <div className="tab-sheet-frame min-w-0 overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-deep)] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--fg)_7%,transparent)]">
          <TabStaff section={section} fontSize={fontSize} />
        </div>
      ) : (
        <div
          className={`min-w-0 rounded-lg border px-3.5 py-3.5 sm:px-4 ${
            isOverview
              ? "border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg-raised)_88%,var(--accent))] shadow-[var(--shadow-soft)]"
              : "border-[var(--border)] bg-[var(--bg-raised)]"
          }`}
        >
          <div
            className={`space-y-1.5 break-words font-[family-name:var(--font-mono)] text-[var(--fg)] ${FONT_CLASS[fontSize]}`}
          >
            {section.lines.map((line, i) => {
              const empty = !line.trim();
              const isLabel = /^(Solo guitar|Tuning|Difficulty|Key chords)/i.test(line);
              return (
                <p
                  key={`${section.name}-${i}`}
                  className={
                    empty
                      ? "h-2"
                      : isLabel
                        ? "font-semibold text-[var(--fg)]"
                        : "whitespace-pre-wrap break-words text-[var(--fg-muted)]"
                  }
                >
                  {line}
                </p>
              );
            })}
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
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [bpm, setBpm] = useState(100);
  const [metroRunning, setMetroRunning] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [lefty, setLefty] = useState(false);
  const [stage, setStage] = useState(false);
  const [loopSection, setLoopSection] = useState<string | null>(null);
  const scrollRef = useRef<number | null>(null);
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current || typeof window === "undefined") return;
    hydrated.current = true;
    const params = readPracticeParams(new URLSearchParams(window.location.search));
    if (params.capo != null) setCapo(params.capo);
    if (params.transpose != null) setSemitones(params.transpose);
    if (params.bpm != null) setBpm(params.bpm);
    if (params.view) setViewMode(params.view);
    if (params.lefty) setLefty(true);
    if (params.stage) setStage(true);
    if (params.loop) setLoopSection(params.loop);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("stage-mode", stage);
    return () => document.documentElement.classList.remove("stage-mode");
  }, [stage]);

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
    let next = tab.sections;
    if (offset !== 0) {
      next = next.map((section) => ({
        ...section,
        lines: section.lines.map((line) => transposeSectionLine(line, offset)),
      }));
    }
    if (loopSection) {
      const looped = next.filter((s) => s.name === loopSection);
      if (looped.length) next = looped;
    }
    return next.filter((s) => sectionMatchesView(s.name, viewMode));
  }, [offset, tab.sections, viewMode, loopSection]);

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

  const shareUrl = useCallback(async () => {
    const path = buildShareUrl(window.location.pathname + window.location.search, {
      capo,
      transpose: semitones,
      bpm,
      view: viewMode === "fingerstyle" || viewMode === "strum" ? viewMode : undefined,
      lefty,
      stage,
      loop: loopSection || undefined,
    });
    const full = `${window.location.origin}${path}`;
    window.history.replaceState(null, "", path);
    try {
      await navigator.clipboard.writeText(full);
      setShareStatus("Link copied");
    } catch {
      setShareStatus("Updated URL");
    }
    window.setTimeout(() => setShareStatus(null), 1600);
  }, [capo, semitones, bpm, viewMode, lefty, stage, loopSection]);

  const exportPdf = useCallback(() => {
    window.print();
  }, []);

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
        setMetroRunning((v) => !v);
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
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        setStage((v) => !v);
      } else if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        setLefty((v) => !v);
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
    <article className={`tab-viewer shell w-full min-w-0 py-5 md:py-8 ${stage ? "is-stage" : ""}`}>
      <header className="tab-hero flex min-w-0 flex-col gap-3 border-b border-[var(--border)] pb-5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)] sm:text-xs">
            Solo guitar
            {tab.tabTypes.includes("chords") ? " · chords" : ""}
            {tab.sample ? " · sample" : ""}
            {capo > 0 ? ` · capo ${capo}` : ""}
          </p>
          <h1 className="mt-1.5 break-words font-[family-name:var(--font-display)] text-[1.85rem] font-bold leading-[1.15] text-[var(--fg)] sm:text-3xl md:text-4xl">
            {tab.title}
          </h1>
          <p className="mt-1.5 break-words text-sm text-[var(--fg-muted)] sm:text-base md:text-lg">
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
          <FollowArtistButton artist={tab.artist} />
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
        bpm={bpm}
        onBpm={setBpm}
        metroRunning={metroRunning}
        onMetroRunning={setMetroRunning}
        viewMode={viewMode}
        onViewMode={setViewMode}
        lefty={lefty}
        onLefty={setLefty}
        stage={stage}
        onStage={setStage}
        followEnabled={!autoScroll}
        onShare={shareUrl}
        shareStatus={shareStatus}
        onExportPdf={exportPdf}
      />

      <aside className="tab-aside mt-4 grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-4 sm:grid-cols-2 lg:grid-cols-4 print:hidden stage-hide">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
            Solo guitar
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg)]">
            One combined practice part — overview, chords, and strum/riff.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--fg-muted)]">Tuning</p>
          <p className="mt-0.5 text-sm text-[var(--aqua)]">{tuning}</p>
        </div>
        {solo?.difficulty != null && (
          <div>
            <p className="text-xs uppercase tracking-wide text-[var(--fg-muted)]">Difficulty</p>
            <p className="mt-0.5 text-sm text-[var(--fg)]">★ {solo.difficulty}</p>
          </div>
        )}
        {chords.length > 0 && (
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <p className="text-xs uppercase tracking-wide text-[var(--fg-muted)]">Chords</p>
            <p className="mt-0.5 break-words text-sm text-[var(--fg)]">
              {chords.join(" · ")}
              {capo > 0 ? ` · capo ${capo}` : ""}
            </p>
          </div>
        )}
      </aside>

      {voicings.length > 0 && (
        <section className="chord-strip sticky top-[2.75rem] z-30 mt-4 rounded-lg border border-[var(--border)] bg-[var(--bg)]/96 px-2.5 py-3 backdrop-blur sm:px-3 md:top-[3.25rem]">
          <div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)] sm:text-xs">
            <span>
              Chord diagrams
              {shiftLabel ? ` · ${shiftLabel}` : ""}
              {lefty ? " · lefty" : ""}
              {" · tap to hear"}
            </span>
            <span className="normal-case tracking-normal font-normal md:hidden">swipe →</span>
          </div>
          <div className="chord-strip-inner md:w-full md:max-w-none md:flex-wrap">
            {voicings.map((chord) => (
              <ChordDiagram
                key={chord.symbol}
                symbol={chord.symbol}
                position={chord.positions[0]}
                lefty={lefty}
              />
            ))}
          </div>
        </section>
      )}

      <div className="mt-4 space-y-3 stage-hide print:hidden">
        <ProgressionBuilder
          chords={chords}
          sections={tab.sections.map((s) => s.name)}
          loopSection={loopSection}
          onLoopSection={setLoopSection}
        />
        <PracticeNotes songId={tab.id} />
      </div>

      <div className="mt-6 w-full min-w-0 space-y-7">
        {sections.map((section) => (
          <SectionBlock key={section.name} section={section} fontSize={fontSize} />
        ))}
        {tab.attribution && (
          <p className="text-xs leading-relaxed text-[var(--fg-muted)]">{tab.attribution}</p>
        )}
      </div>

      <div className="mt-6 stage-hide print:hidden">
        <SimilarSongs artist={tab.artist} currentId={tab.id} />
      </div>

      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </article>
  );
}
