"use client";

import { useEffect, useRef, useState } from "react";
import { playChordSymbol } from "@/lib/audio/tones";

type Props = {
  chords: string[];
  loopSection?: string | null;
  sections: string[];
  onLoopSection: (name: string | null) => void;
};

export function ProgressionBuilder({ chords, loopSection, sections, onLoopSection }: Props) {
  const [prog, setProg] = useState<string[]>(chords.slice(0, 8));
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(0);
  const timer = useRef<number | null>(null);
  const progRef = useRef(prog);
  progRef.current = prog;

  useEffect(() => {
    setProg(chords.slice(0, 8));
  }, [chords]);

  useEffect(() => {
    if (!playing || progRef.current.length === 0) {
      if (timer.current) window.clearInterval(timer.current);
      timer.current = null;
      return;
    }
    setIdx(0);
    playChordSymbol(progRef.current[0] ?? "C");
    timer.current = window.setInterval(() => {
      setIdx((i) => {
        const list = progRef.current;
        const next = (i + 1) % Math.max(1, list.length);
        playChordSymbol(list[next] ?? "C");
        return next;
      });
    }, 900);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [playing]);

  function add(symbol: string) {
    setProg((p) => [...p, symbol].slice(0, 16));
  }

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-3 print:hidden">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg-muted)]">
          Progression / loop
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            className={`tool-btn tool-btn-sm ${playing ? "tool-btn-active" : ""}`}
            onClick={() => setPlaying((v) => !v)}
          >
            {playing ? "Stop loop" : "Play loop"}
          </button>
          <button type="button" className="tool-btn tool-btn-sm" onClick={() => setProg([])}>
            Clear
          </button>
        </div>
      </div>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {prog.map((c, i) => (
          <button
            key={`${c}-${i}`}
            type="button"
            className={`tool-btn tool-btn-sm ${playing && idx === i ? "tool-btn-active" : ""}`}
            onClick={() => playChordSymbol(c)}
          >
            {c}
          </button>
        ))}
        {prog.length === 0 && (
          <span className="text-xs text-[var(--fg-muted)]">Tap chords below to build a loop</span>
        )}
      </div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {chords.map((c) => (
          <button key={c} type="button" className="tool-btn tool-btn-sm" onClick={() => add(c)}>
            + {c}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="toolbar-label">Section loop</span>
        <select
          className="theme-select max-w-[12rem]"
          value={loopSection ?? ""}
          onChange={(e) => {
            const v = e.target.value || null;
            onLoopSection(v);
            if (v) {
              const el = document.getElementById(`sec-${v.replace(/\W+/g, "-").toLowerCase()}`);
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }}
        >
          <option value="">Whole tab</option>
          {sections.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
