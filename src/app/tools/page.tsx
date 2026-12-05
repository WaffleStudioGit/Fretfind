"use client";

import Link from "next/link";
import { useState } from "react";
import { Metronome } from "@/components/Metronome";
import { PitchTuner } from "@/components/practice/PitchTuner";
import { RhythmTap } from "@/components/practice/RhythmTap";
import { SpeedTrainer } from "@/components/practice/SpeedTrainer";
import { TuningTones } from "@/components/TuningTones";

export default function ToolsPage() {
  const [bpm, setBpm] = useState(100);
  const [running, setRunning] = useState(false);

  return (
    <div className="shell py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Practice tools
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-[var(--fg-dim)]">
        Tuner, metronome, tap tempo, and speed ramp — works offline once the PWA has cached this
        page. Open any tab for share URLs, stage mode, lefty diagrams, and follow-playhead scroll.
      </p>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-4">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-semibold">
            Pitch tuner
          </h2>
          <PitchTuner />
        </section>
        <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-4">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-semibold">
            Metronome
          </h2>
          <Metronome bpm={bpm} onBpm={setBpm} running={running} onRunning={setRunning} />
          <div className="mt-3">
            <RhythmTap onBpm={setBpm} />
          </div>
          <div className="mt-3">
            <SpeedTrainer bpm={bpm} onBpm={setBpm} running={running} />
          </div>
        </section>
        <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-4 lg:col-span-2">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-semibold">
            Open-string tones
          </h2>
          <TuningTones />
        </section>
      </div>

      <p className="mt-6 text-sm text-[var(--fg-muted)]">
        Bass / ukulele tools are deferred (guitar-only preference).{" "}
        <Link href="/editor/" className="text-[var(--aqua)] hover:underline">
          Custom tab editor
        </Link>
      </p>
    </div>
  );
}
