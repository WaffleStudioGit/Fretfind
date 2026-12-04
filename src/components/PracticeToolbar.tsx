"use client";

import { Metronome } from "./Metronome";
import { TuningTones } from "./TuningTones";

export type FontSize = "sm" | "md" | "lg";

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
        </div>
      </div>

      <div className="mt-2 flex min-w-0 flex-col gap-2 border-t border-[var(--border)] pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <Metronome className="metro-compact" />
        <TuningTones tuning={tuningMidi} />
      </div>
    </div>
  );
}
