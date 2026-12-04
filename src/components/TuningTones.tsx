"use client";

import { useRef } from "react";

/** Open-string MIDI high→low for standard guitar (e B G D A E). */
const OPEN_MIDI = [64, 59, 55, 50, 45, 40];
const LABELS = ["e", "B", "G", "D", "A", "E"];

type Props = {
  tuning?: number[];
  className?: string;
};

export function TuningTones({ tuning, className = "" }: Props) {
  const midi = tuning?.length === 6 ? tuning : OPEN_MIDI;
  const audioRef = useRef<AudioContext | null>(null);

  function ctx() {
    if (!audioRef.current) audioRef.current = new AudioContext();
    return audioRef.current;
  }

  function play(midiNote: number) {
    const ac = ctx();
    const freq = 440 * Math.pow(2, (midiNote - 69) / 12);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ac.destination);
    const t = ac.currentTime;
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    osc.start(t);
    osc.stop(t + 1);
  }

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <span className="text-[10px] uppercase tracking-wide text-[var(--fg-dim)]">Tune</span>
      {LABELS.map((label, i) => (
        <button
          key={label}
          type="button"
          className="tool-btn tool-btn-sm min-w-[1.75rem]"
          onClick={() => play(midi[i] ?? OPEN_MIDI[i])}
          aria-label={`Play ${label} string`}
          title={`Play ${label}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
