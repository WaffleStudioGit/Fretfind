"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  bpm: number;
  onBpm: (bpm: number) => void;
  running: boolean;
};

/** Gradually raises BPM while the metronome is running. */
export function SpeedTrainer({ bpm, onBpm, running }: Props) {
  const [armed, setArmed] = useState(false);
  const [everyBars, setEveryBars] = useState(4);
  const [step, setStep] = useState(5);
  const [cap, setCap] = useState(160);
  const beatsRef = useRef(0);

  useEffect(() => {
    if (!armed || !running) {
      beatsRef.current = 0;
      return;
    }
    const ms = Math.max(200, Math.round(60000 / Math.max(40, bpm)));
    const id = window.setInterval(() => {
      beatsRef.current += 1;
      const beatsPerRamp = everyBars * 4;
      if (beatsRef.current >= beatsPerRamp) {
        beatsRef.current = 0;
        onBpm(Math.min(cap, bpm + step));
      }
    }, ms);
    return () => window.clearInterval(id);
  }, [armed, running, bpm, everyBars, step, cap, onBpm]);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="toolbar-label">Speed</span>
      <button
        type="button"
        className={`tool-btn tool-btn-sm ${armed ? "tool-btn-active" : ""}`}
        onClick={() => setArmed((v) => !v)}
        title="Ramp BPM while metronome runs"
      >
        {armed ? "Ramping" : "Ramp"}
      </button>
      {armed && (
        <>
          <label className="text-[10px] text-[var(--fg-muted)]">
            +
            <input
              type="number"
              className="ml-1 w-10 rounded border border-[var(--border)] bg-[var(--bg-raised)] px-1 text-xs"
              value={step}
              min={1}
              max={20}
              onChange={(e) => setStep(Math.max(1, Number(e.target.value) || 1))}
            />
          </label>
          <label className="text-[10px] text-[var(--fg-muted)]">
            /{everyBars} bars
            <input
              type="range"
              min={1}
              max={8}
              value={everyBars}
              onChange={(e) => setEveryBars(Number(e.target.value))}
              className="ml-1 align-middle"
            />
          </label>
          <label className="text-[10px] text-[var(--fg-muted)]">
            cap
            <input
              type="number"
              className="ml-1 w-12 rounded border border-[var(--border)] bg-[var(--bg-raised)] px-1 text-xs"
              value={cap}
              min={60}
              max={240}
              onChange={(e) => setCap(Math.min(240, Math.max(60, Number(e.target.value) || 60)))}
            />
          </label>
        </>
      )}
    </div>
  );
}
