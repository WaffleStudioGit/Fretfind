"use client";

import { useRef, useState } from "react";
import { getAudioCtx, playTone } from "@/lib/audio/tones";
import { OPEN_STRINGS, type OpenString } from "@/lib/tools/open-strings";

type Props = {
  /** Optional MIDI high→low override (6 values). Falls back to standard open. */
  tuning?: number[];
  className?: string;
};

function midiToHz(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function TuningTones({ tuning, className = "" }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const custom = tuning?.length === 6;

  async function playString(s: OpenString, index: number) {
    setPlayingId(s.id);
    try {
      if (custom) {
        const midi = tuning![index] ?? s.midi;
        getAudioCtx();
        playTone(midiToHz(midi), 0.9, "triangle");
        await new Promise((r) => setTimeout(r, 950));
        return;
      }
      if (!audioRef.current) audioRef.current = new Audio();
      const el = audioRef.current;
      el.pause();
      el.src = s.mp3;
      el.currentTime = 0;
      await el.play();
      await new Promise<void>((resolve) => {
        const done = () => {
          el.removeEventListener("ended", done);
          el.removeEventListener("error", done);
          resolve();
        };
        el.addEventListener("ended", done);
        el.addEventListener("error", done);
      });
    } catch {
      getAudioCtx();
      playTone(s.hz, 0.9, "triangle");
      await new Promise((r) => setTimeout(r, 950));
    } finally {
      setPlayingId(null);
    }
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] uppercase tracking-wide text-[var(--fg-dim)]">Tune</span>
        {OPEN_STRINGS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`tool-btn tool-btn-sm min-w-[1.75rem] ${
              playingId === s.id ? "tool-btn-active" : ""
            }`}
            onClick={() => void playString(s, i)}
            aria-label={`Play ${s.label} string reference`}
            title={`${s.note}${s.octave} · ${s.synthetic && !custom ? "synthetic ref" : "reference"}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      {!custom && (
        <p className="text-[11px] text-[var(--fg-dim)]">
          Playing <span className="text-[var(--fg-muted)]">synthetic</span> open-string references
          from <code className="text-[var(--fg-muted)]">/audio/tuner/*.mp3</code> — replace those
          files with real recordings when ready.
        </p>
      )}
    </div>
  );
}
