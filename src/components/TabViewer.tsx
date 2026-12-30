"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChordDiagram } from "./ChordDiagram";
import { NotesSheet } from "./NotesSheet";
import { PracticeToolbar, type FontSize, type SheetMode, type ViewMode } from "./PracticeToolbar";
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
import { mergeSectionsToPlayLines } from "@/lib/tab-wrap";
import { transposeSectionLine, transposeSymbols } from "@/lib/transpose";
import { capoLabel } from "@/lib/filters";
import type { ChordVoicing, TabDetail } from "@/lib/types";

type Props = {
  tab: TabDetail;
  voicings: ChordVoicing[];
  saved?: boolean;
};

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

/** Scroll the reading controls under the header, even when the bar is already sticky. */
function scrollSheetModeIntoView() {
  const bar = document.querySelector(".sheet-mode-bar");
  if (!(bar instanceof HTMLElement)) return;
  const header = document.querySelector(".site-header");
  const headerH = header instanceof HTMLElement ? header.getBoundingClientRect().height : 0;
  const previous = bar.style.position;
  bar.style.position = "static";
  const top = bar.getBoundingClientRect().top + window.scrollY;
  bar.style.position = previous;
  window.scrollTo({ top: Math.max(0, top - headerH), behavior: "auto" });
}

export function TabViewer({ tab, voicings: initialVoicings, saved = false }: Props) {
  const solo = tab.tracks[0];
  const tuning = solo ? formatTuning(solo.tuning) : "Standard (E A D G B E)";
  const [semitones, setSemitones] = useState(0);
  const [capo, setCapo] = useState(() =>
    tab.capoUsage === "required" && tab.suggestedCapo
      ? Math.min(7, Math.max(0, tab.suggestedCapo))
      : 0,
  );
  const [fontSize, setFontSize] = useState<FontSize>("md");
  const [helpOpen, setHelpOpen] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [bpm, setBpm] = useState(100);
  const [metroRunning, setMetroRunning] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [sheetMode, setSheetMode] = useState<SheetMode>("tabs");
  const [lefty, setLefty] = useState(false);
  const [stage, setStage] = useState(false);
  const [loopSection, setLoopSection] = useState<string | null>(null);
  const scrollRef = useRef<number | null>(null);
  const hydrated = useRef(false);
  const sheetModeReady = useRef(false);

  useEffect(() => {
    if (hydrated.current || typeof window === "undefined") return;
    hydrated.current = true;
    const params = readPracticeParams(new URLSearchParams(window.location.search));
    if (params.capo != null) setCapo(params.capo);
    else if (tab.capoUsage === "required" && tab.suggestedCapo) {
      setCapo(Math.min(7, Math.max(0, tab.suggestedCapo)));
    } else if (tab.capoUsage === "optional" && tab.suggestedCapo) {
      // Leave off by default; optional sheets stay playable without capo.
    }
    if (params.transpose != null) setSemitones(params.transpose);
    if (params.bpm != null) setBpm(params.bpm);
    if (params.view) setViewMode(params.view);
    if (params.sheet === "notes") setSheetMode("notes");
    if (params.lefty) setLefty(true);
    if (params.stage) setStage(true);
    if (params.loop) setLoopSection(params.loop);
  }, [tab.capoUsage, tab.suggestedCapo]);

  useEffect(() => {
    document.documentElement.classList.toggle("stage-mode", stage);
    return () => document.documentElement.classList.remove("stage-mode");
  }, [stage]);

  useEffect(() => {
    if (!sheetModeReady.current) {
      sheetModeReady.current = true;
      return;
    }
    const frame = window.requestAnimationFrame(() => scrollSheetModeIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, [sheetMode]);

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

  /** One continuous vertical play sheet — no Verse/Chorus headers or cards. */
  const playLines = useMemo(
    () => mergeSectionsToPlayLines(sections, { includeOverview: true }),
    [sections],
  );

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
      sheet: sheetMode === "notes" ? "notes" : undefined,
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
  }, [capo, semitones, bpm, viewMode, lefty, stage, loopSection, sheetMode]);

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
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setSheetMode((v) => (v === "notes" ? "tabs" : "notes"));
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
            {tab.capoUsage === "none" || !tab.capoUsage
              ? " · no capo"
              : tab.capoUsage === "optional"
                ? " · capo optional"
                : " · capo required"}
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

      <aside className="tab-aside mt-4 grid gap-3 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] p-4 sm:grid-cols-2 lg:grid-cols-4 print:hidden stage-hide">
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
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--fg-muted)]">Capo</p>
          <p className="mt-0.5 text-sm text-[var(--fg)]">
            {capoLabel(tab.capoUsage ?? "none")}
            {tab.suggestedCapo ? ` · try fret ${tab.suggestedCapo}` : ""}
            {capo > 0 ? ` · now ${capo}` : ""}
          </p>
        </div>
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
        <section className="chord-strip mt-4 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-3 sm:px-3">
          <div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)] sm:text-xs">
            <span>
              Chord diagrams
              {shiftLabel ? ` · ${shiftLabel}` : ""}
              {lefty ? " · lefty" : ""}
              {" · tap to hear"}
            </span>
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

      {playLines.length > 0 && (
        <div className="sheet-mode-bar print:hidden" role="tablist" aria-label="Sheet view">
          <button
            type="button"
            role="tab"
            aria-selected={sheetMode === "tabs"}
            className={`sheet-mode-btn ${sheetMode === "tabs" ? "is-active" : ""}`}
            onClick={() => {
              setSheetMode("tabs");
            }}
          >
            Tabs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sheetMode === "notes"}
            className={`sheet-mode-btn ${sheetMode === "notes" ? "is-active" : ""}`}
            onClick={() => {
              setSheetMode("notes");
            }}
          >
            Notes
          </button>
          <p className="sheet-mode-hint">
            {sheetMode === "notes" ? "Note names and lyrics" : "Six-string tablature"}
          </p>
        </div>
      )}

      <div className="mt-3 w-full min-w-0 space-y-4">
        {playLines.length > 0 && (
          <section className="tab-section tab-section-play min-w-0" aria-label={sheetMode === "notes" ? "Notes" : "Tab"}>
            <div className="tab-sheet-frame min-w-0 overflow-x-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-deep)]">
              {sheetMode === "notes" ? (
                <NotesSheet
                  lines={playLines}
                  fontSize={fontSize}
                  tuning={solo?.tuning}
                  offset={offset}
                />
              ) : (
                <TabStaff lines={playLines} fontSize={fontSize} />
              )}
            </div>
          </section>
        )}

        {tab.attribution && (
          <p className="text-xs leading-relaxed text-[var(--fg-muted)]">{tab.attribution}</p>
        )}
      </div>

      <div className="mt-4 space-y-3 stage-hide print:hidden">
        <ProgressionBuilder
          chords={chords}
          sections={tab.sections.map((s) => s.name)}
          loopSection={loopSection}
          onLoopSection={setLoopSection}
        />
        <PracticeNotes songId={tab.id} />
      </div>

      <div className="mt-6 stage-hide print:hidden">
        <SimilarSongs artist={tab.artist} currentId={tab.id} />
      </div>

      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </article>
  );
}
