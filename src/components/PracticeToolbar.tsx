"use client";

import { FollowPlayhead } from "./practice/FollowPlayhead";
import { PitchTuner } from "./practice/PitchTuner";
import { RhythmTap } from "./practice/RhythmTap";
import { SpeedTrainer } from "./practice/SpeedTrainer";
import { Metronome } from "./Metronome";
import { TuningTones } from "./TuningTones";

export type FontSize = "sm" | "md" | "lg";
export type ViewMode = "strum" | "fingerstyle" | "all";
export type SheetMode = "tabs" | "notes";

type Props = {
  semitones: number;
  onSemitones: (next: number | ((v: number) => number)) => void;
  capo: number;
  onCapo: (next: number) => void;
  fontSize: FontSize;
  onFontSize: (size: FontSize) => void;
  autoScroll: boolean;
  onAutoScroll: (next: boolean) => void;
  onCopyChords: () => void;
  copyStatus: string | null;
  tuningMidi?: number[];
  bpm: number;
  onBpm: (bpm: number) => void;
  metroRunning: boolean;
  onMetroRunning: (running: boolean) => void;
  viewMode: ViewMode;
  onViewMode: (mode: ViewMode) => void;
  sheetMode: SheetMode;
  onSheetMode: (mode: SheetMode) => void;
  lefty: boolean;
  onLefty: (next: boolean) => void;
  stage: boolean;
  onStage: (next: boolean) => void;
  followEnabled: boolean;
  onShare: () => void;
  shareStatus: string | null;
  onExportPdf: () => void;
};

export function PracticeToolbar({
  semitones,
  onSemitones,
  capo,
  onCapo,
  fontSize,
  onFontSize,
  autoScroll,
  onAutoScroll,
  onCopyChords,
  copyStatus,
  tuningMidi,
  bpm,
  onBpm,
  metroRunning,
  onMetroRunning,
  viewMode,
  onViewMode,
  sheetMode,
  onSheetMode,
  lefty,
  onLefty,
  stage,
  onStage,
  followEnabled,
  onShare,
  shareStatus,
  onExportPdf,
}: Props) {
  return (
    <div className="tab-toolbar print:hidden mt-4 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-2.5 sm:px-3">
      <div className="toolbar-grid">
        <div className="toolbar-group">
          <span className="toolbar-label">Key</span>
          <button
            type="button"
            className="tool-btn tool-btn-sm"
            onClick={() => onSemitones((v) => v - 1)}
            aria-label="Transpose down"
          >
            −
          </button>
          <span className="min-w-[2.25rem] text-center text-xs tabular-nums text-[var(--fg)]">
            {semitones === 0 ? "0" : semitones > 0 ? `+${semitones}` : String(semitones)}
          </span>
          <button
            type="button"
            className="tool-btn tool-btn-sm"
            onClick={() => onSemitones((v) => v + 1)}
            aria-label="Transpose up"
          >
            +
          </button>
          <button
            type="button"
            className="tool-btn tool-btn-sm"
            onClick={() => {
              onSemitones(0);
              onCapo(0);
            }}
          >
            Reset
          </button>
        </div>

        <div className="toolbar-group">
          <span className="toolbar-label">Capo</span>
          <button
            type="button"
            className="tool-btn tool-btn-sm"
            onClick={() => onCapo(Math.max(0, capo - 1))}
            aria-label="Capo down"
          >
            −
          </button>
          <span className="min-w-[1.75rem] text-center text-xs tabular-nums text-[var(--fg)]">
            {capo === 0 ? "off" : capo}
          </span>
          <button
            type="button"
            className="tool-btn tool-btn-sm"
            onClick={() => onCapo(Math.min(7, capo + 1))}
            aria-label="Capo up"
          >
            +
          </button>
        </div>

        <div className="toolbar-group">
          <span className="toolbar-label">Size</span>
          {(["sm", "md", "lg"] as FontSize[]).map((size) => (
            <button
              key={size}
              type="button"
              className={`tool-btn tool-btn-sm ${fontSize === size ? "tool-btn-active" : ""}`}
              onClick={() => onFontSize(size)}
            >
              {size.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="toolbar-group">
          <span className="toolbar-label">Sheet</span>
          {(
            [
              ["tabs", "Tabs"],
              ["notes", "Notes"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`tool-btn tool-btn-sm ${sheetMode === id ? "tool-btn-active" : ""}`}
              onClick={() => onSheetMode(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="toolbar-group">
          <span className="toolbar-label">View</span>
          {(
            [
              ["all", "All"],
              ["strum", "Strum"],
              ["fingerstyle", "Finger"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`tool-btn tool-btn-sm ${viewMode === id ? "tool-btn-active" : ""}`}
              onClick={() => onViewMode(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className={`tool-btn tool-btn-sm ${autoScroll ? "tool-btn-active" : ""}`}
            onClick={() => onAutoScroll(!autoScroll)}
          >
            Auto-scroll
          </button>
          <button type="button" className="tool-btn tool-btn-sm" onClick={onCopyChords}>
            {copyStatus ?? "Copy chords"}
          </button>
          <button
            type="button"
            className={`tool-btn tool-btn-sm ${lefty ? "tool-btn-active" : ""}`}
            onClick={() => onLefty(!lefty)}
          >
            Lefty
          </button>
          <button
            type="button"
            className={`tool-btn tool-btn-sm ${stage ? "tool-btn-active" : ""}`}
            onClick={() => onStage(!stage)}
          >
            Stage
          </button>
          <button type="button" className="tool-btn tool-btn-sm" onClick={onShare}>
            {shareStatus ?? "Share URL"}
          </button>
          <button type="button" className="tool-btn tool-btn-sm" onClick={onExportPdf}>
            PDF / Print
          </button>
        </div>
      </div>

      <div className="mt-2 flex min-w-0 flex-col gap-2 border-t border-[var(--border)] pt-2">
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <Metronome
            className="metro-compact"
            bpm={bpm}
            onBpm={onBpm}
            running={metroRunning}
            onRunning={onMetroRunning}
          />
          <TuningTones tuning={tuningMidi} />
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <PitchTuner compact />
          <RhythmTap onBpm={onBpm} />
          <SpeedTrainer bpm={bpm} onBpm={onBpm} running={metroRunning} />
          <FollowPlayhead bpm={bpm} metroRunning={metroRunning} enabled={followEnabled} />
        </div>
      </div>
    </div>
  );
}
