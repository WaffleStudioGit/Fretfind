"use client";

import { useRef, useState } from "react";
import { playClick } from "@/lib/audio/tones";

type Props = {
  onBpm?: (bpm: number) => void;
};

export function RhythmTap({ onBpm }: Props) {
  const taps = useRef<number[]>([]);
  const [bpm, setBpm] = useState<number | null>(null);

  function tap() {
    playClick(true);
    const now = performance.now();
    const recent = taps.current.filter((t) => now - t < 4000);
    recent.push(now);
    taps.current = recent;
    if (recent.length < 2) return;
    const intervals: number[] = [];
    for (let i = 1; i < recent.length; i += 1) {
      intervals.push((recent[i] ?? 0) - (recent[i - 1] ?? 0));
    }
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const next = Math.round(60000 / avg);
    const clamped = Math.min(240, Math.max(40, next));
    setBpm(clamped);
    onBpm?.(clamped);
  }

  return (
    <div className="toolbar-group">
      <span className="toolbar-label">Tap</span>
      <button type="button" className="tool-btn tool-btn-sm" onClick={tap}>
        Tap tempo
      </button>
      {bpm != null && <span className="text-xs tabular-nums text-[var(--fg-muted)]">{bpm} BPM</span>}
    </div>
  );
}
