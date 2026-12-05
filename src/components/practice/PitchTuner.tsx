"use client";

import { useEffect, useRef, useState } from "react";
import { detectPitch, openMicStream, type PitchSample } from "@/lib/audio/pitch";

type Props = {
  compact?: boolean;
  onRms?: (rms: number) => void;
};

export function PitchTuner({ compact = false, onRms }: Props) {
  const [active, setActive] = useState(false);
  const [sample, setSample] = useState<PitchSample>({ hz: null, note: null, cents: null, rms: 0 });
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const acRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!active) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      acRef.current?.close().catch(() => undefined);
      acRef.current = null;
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const stream = await openMicStream();
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const ac = new AudioContext();
        acRef.current = ac;
        const source = ac.createMediaStreamSource(stream);
        const analyser = ac.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);
        const buf = new Float32Array(analyser.fftSize);

        const tick = () => {
          analyser.getFloatTimeDomainData(buf);
          const next = detectPitch(buf, ac.sampleRate);
          setSample(next);
          onRms?.(next.rms);
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
        setError(null);
      } catch {
        setError("Mic permission denied");
        setActive(false);
      }
    })();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      acRef.current?.close().catch(() => undefined);
    };
  }, [active, onRms]);

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? "" : "rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 py-2"}`}>
      <span className="toolbar-label">Tuner</span>
      <button
        type="button"
        className={`tool-btn tool-btn-sm ${active ? "tool-btn-active" : ""}`}
        onClick={() => setActive((v) => !v)}
      >
        {active ? "Mic on" : "Mic"}
      </button>
      {active && (
        <span className="text-xs tabular-nums text-[var(--fg)]">
          {sample.note ?? "—"}{" "}
          <span className="text-[var(--fg-muted)]">
            {sample.hz ? `${sample.hz.toFixed(1)} Hz` : ""}
            {sample.cents != null ? ` · ${sample.cents > 0 ? "+" : ""}${sample.cents}¢` : ""}
          </span>
        </span>
      )}
      {error && <span className="text-xs text-[var(--red)]">{error}</span>}
    </div>
  );
}
