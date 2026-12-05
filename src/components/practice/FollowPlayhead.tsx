"use client";

import { useEffect, useRef, useState } from "react";
import { detectPitch, openMicStream } from "@/lib/audio/pitch";

type Mode = "off" | "metro" | "mic";

type Props = {
  bpm: number;
  metroRunning: boolean;
  enabled: boolean;
  onModeChange?: (mode: Mode) => void;
};

/**
 * Advances page scroll while practicing:
 * - metro: scroll each beat while metronome is running
 * - mic: scroll when RMS energy spikes (playing detected)
 */
export function FollowPlayhead({ bpm, metroRunning, enabled }: Props) {
  const [mode, setMode] = useState<Mode>("off");
  const lastScroll = useRef(0);

  useEffect(() => {
    if (!enabled || mode === "off") return;

    if (mode === "metro") {
      if (!metroRunning) return;
      const ms = Math.max(220, Math.round(60000 / Math.max(40, bpm)));
      const id = window.setInterval(() => {
        window.scrollBy({ top: 18, behavior: "smooth" });
      }, ms);
      return () => window.clearInterval(id);
    }

    let raf = 0;
    let stream: MediaStream | null = null;
    let ac: AudioContext | null = null;
    let cancelled = false;

    (async () => {
      try {
        stream = await openMicStream();
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        ac = new AudioContext();
        const source = ac.createMediaStreamSource(stream);
        const analyser = ac.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);
        const buf = new Float32Array(analyser.fftSize);

        const tick = () => {
          analyser.getFloatTimeDomainData(buf);
          const sample = detectPitch(buf, ac!.sampleRate);
          const now = performance.now();
          if (sample.rms > 0.045 && now - lastScroll.current > 380) {
            lastScroll.current = now;
            window.scrollBy({ top: 22, behavior: "smooth" });
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setMode("off");
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      ac?.close().catch(() => undefined);
    };
  }, [enabled, mode, bpm, metroRunning]);

  useEffect(() => {
    if (!enabled) setMode("off");
  }, [enabled]);

  return (
    <div className="toolbar-group">
      <span className="toolbar-label">Follow</span>
      {(
        [
          ["off", "Off"],
          ["metro", "Metro"],
          ["mic", "Play"],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={`tool-btn tool-btn-sm ${mode === id ? "tool-btn-active" : ""}`}
          onClick={() => setMode(id)}
          disabled={!enabled && id !== "off"}
          title={
            id === "mic"
              ? "Scroll when your playing is heard on the mic"
              : id === "metro"
                ? "Scroll each metronome beat"
                : "Follow scroll off"
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}
