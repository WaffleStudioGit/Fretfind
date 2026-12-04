"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  className?: string;
};

export function Metronome({ className = "" }: Props) {
  const [bpm, setBpm] = useState(100);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const audioRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  function ctx() {
    if (!audioRef.current) {
      audioRef.current = new AudioContext();
    }
    return audioRef.current;
  }

  function click(strong: boolean) {
    const ac = ctx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "square";
    osc.frequency.value = strong ? 1200 : 880;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ac.destination);
    const t = ac.currentTime;
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  useEffect(() => {
    if (!running) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    const ms = Math.max(200, Math.round(60000 / bpm));
    let n = 0;
    click(true);
    setBeat(0);
    timerRef.current = window.setInterval(() => {
      n = (n + 1) % 4;
      setBeat(n);
      click(n === 0);
    }, ms);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restart on bpm/running only
  }, [running, bpm]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      audioRef.current?.close().catch(() => undefined);
    };
  }, []);

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <span className="toolbar-label">Metro</span>
      <button
        type="button"
        className="tool-btn tool-btn-sm"
        onClick={() => setBpm((v) => Math.max(40, v - 5))}
        aria-label="Slower"
      >
        −5
      </button>
      <label className="inline-flex items-center gap-1 text-xs tabular-nums text-[var(--fg)]">
        <input
          type="number"
          min={40}
          max={240}
          value={bpm}
          onChange={(e) => setBpm(Math.min(240, Math.max(40, Number(e.target.value) || 40)))}
          className="w-12 rounded border border-[var(--border)] bg-[var(--bg-raised)] px-1 py-0.5 text-center text-xs"
        />
        BPM
      </label>
      <button
        type="button"
        className="tool-btn tool-btn-sm"
        onClick={() => setBpm((v) => Math.min(240, v + 5))}
        aria-label="Faster"
      >
        +5
      </button>
      <button
        type="button"
        data-metro-toggle
        className={`tool-btn tool-btn-sm ${running ? "tool-btn-active" : ""}`}
        onClick={() => setRunning((v) => !v)}
      >
        {running ? "Stop" : "Start"}
      </button>
      <span className="ml-0.5 flex gap-1" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1.5 w-1.5 rounded-full ${
              running && beat === i ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
            }`}
          />
        ))}
      </span>
    </div>
  );
}
