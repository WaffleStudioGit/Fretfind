"use client";

import { useEffect, useRef, useState } from "react";
import { detectPitch, openMicStream, type PitchSample } from "@/lib/audio/pitch";
import { getAudioCtx, noteToHz, playTone } from "@/lib/audio/tones";
import {
  OPEN_STRINGS,
  centsFromTarget,
  hintLabel,
  openStringById,
  tuneHint,
  type OpenStringId,
} from "@/lib/tools/open-strings";

type Props = {
  compact?: boolean;
  onRms?: (rms: number) => void;
};

export function PitchTuner({ compact = false, onRms }: Props) {
  const [active, setActive] = useState(false);
  const [sample, setSample] = useState<PitchSample>({ hz: null, note: null, cents: null, rms: 0 });
  const [targetId, setTargetId] = useState<OpenStringId>("e2");
  const [error, setError] = useState<string | null>(null);
  const [refPlaying, setRefPlaying] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const acRef = useRef<AudioContext | null>(null);
  const targetRef = useRef(targetId);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    targetRef.current = targetId;
  }, [targetId]);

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
        analyser.fftSize = 4096;
        source.connect(analyser);
        const buf = new Float32Array(analyser.fftSize);

        const tick = () => {
          analyser.getFloatTimeDomainData(buf);
          const target = openStringById(targetRef.current);
          const next = detectPitch(buf, ac.sampleRate, target.hz);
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

  const target = openStringById(targetId);
  const targetCents =
    sample.hz != null ? centsFromTarget(sample.hz, target.hz) : null;
  const hint = active ? tuneHint(sample.hz != null ? targetCents : null) : "quiet";
  const needle = Math.max(-50, Math.min(50, targetCents ?? 0));

  async function playReference() {
    setRefPlaying(true);
    try {
      if (!audioElRef.current) audioElRef.current = new Audio();
      const el = audioElRef.current;
      el.pause();
      el.src = target.mp3;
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
      // Fallback: labeled synthetic oscillator if MP3 missing / blocked.
      getAudioCtx();
      playTone(noteToHz(target.note, target.octave), 0.9, "triangle");
      await new Promise((r) => setTimeout(r, 950));
    } finally {
      setRefPlaying(false);
    }
  }

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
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
            <span
              className={
                hint === "in-tune"
                  ? "text-[var(--green)]"
                  : hint === "flat" || hint === "sharp"
                    ? "text-[var(--yellow)]"
                    : "text-[var(--fg-muted)]"
              }
            >
              {hint === "quiet"
                ? ""
                : hint === "in-tune"
                  ? "✓"
                  : hint === "flat"
                    ? "↑ flat"
                    : "↓ sharp"}
              {targetCents != null && hint !== "quiet"
                ? ` ${targetCents > 0 ? "+" : ""}${targetCents}¢`
                : ""}
            </span>
          </span>
        )}
        {error && <span className="text-xs text-[var(--red)]">{error}</span>}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`tool-btn ${active ? "tool-btn-active" : ""}`}
          onClick={() => setActive((v) => !v)}
        >
          {active ? "Mic on" : "Start mic"}
        </button>
        <button
          type="button"
          className="tool-btn"
          onClick={() => void playReference()}
          disabled={refPlaying}
        >
          {refPlaying ? "Playing…" : `Hear ${target.label}`}
        </button>
        {error && <span className="text-xs text-[var(--red)]">{error}</span>}
      </div>

      <div className="flex flex-wrap gap-1" role="group" aria-label="Open string">
        {OPEN_STRINGS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`tool-btn tool-btn-sm min-w-[2rem] ${
              targetId === s.id ? "tool-btn-active" : ""
            }`}
            onClick={() => setTargetId(s.id)}
            title={`${s.note}${s.octave} · ${s.hz.toFixed(1)} Hz`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums">
            {target.note}
            <span className="text-base text-[var(--fg-muted)]">{target.octave}</span>
          </p>
          <p
            className={`text-sm font-semibold ${
              hint === "in-tune"
                ? "text-[var(--green)]"
                : hint === "flat" || hint === "sharp"
                  ? "text-[var(--orange)]"
                  : "text-[var(--fg-muted)]"
            }`}
          >
            {active ? hintLabel(hint) : "Mic off"}
          </p>
        </div>

        <div className="relative mt-3 h-3 overflow-hidden rounded-full bg-[var(--bg-soft)]">
          <div className="absolute inset-y-0 left-1/2 w-px bg-[var(--border-strong)]" />
          <div
            className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-[left] duration-75 ${
              hint === "in-tune"
                ? "bg-[var(--green)]"
                : hint === "quiet"
                  ? "bg-[var(--border-strong)]"
                  : "bg-[var(--accent)]"
            }`}
            style={{ left: `calc(50% + ${(needle / 50) * 46}% - 0.375rem)` }}
            aria-hidden
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wide text-[var(--fg-dim)]">
          <span>← Flat · tune up</span>
          <span>Sharp · tune down →</span>
        </div>

        <p className="mt-2 text-xs tabular-nums text-[var(--fg-muted)]">
          {active && sample.hz != null
            ? `${sample.hz.toFixed(1)} Hz · ${targetCents! > 0 ? "+" : ""}${targetCents}¢ vs ${target.hz.toFixed(1)} Hz`
            : active
              ? "Listening…"
              : `Target ${target.hz.toFixed(1)} Hz`}
        </p>
      </div>

      <p className="text-[11px] leading-snug text-[var(--fg-dim)]">
        Reference tones are{" "}
        <strong className="font-semibold text-[var(--fg-muted)]">synthetic</strong> placeholders
        under <code className="text-[var(--fg-muted)]">/audio/tuner/</code>. Swap in real open-string
        MP3s with the same filenames anytime.
      </p>
    </div>
  );
}
