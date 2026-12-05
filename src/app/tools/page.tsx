"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Metronome } from "@/components/Metronome";
import { PitchTuner } from "@/components/practice/PitchTuner";
import { RhythmTap } from "@/components/practice/RhythmTap";
import { SpeedTrainer } from "@/components/practice/SpeedTrainer";
import { HowToReadTabs } from "@/components/tools/HowToReadTabs";
import { SkillQuiz } from "@/components/tools/SkillQuiz";
import { TuningTones } from "@/components/TuningTones";
import {
  clearSkillPreference,
  isSkillQuizDone,
  readSkillLevel,
  type SkillLevel,
} from "@/lib/tools/skill-level";

export default function ToolsPage() {
  const [bpm, setBpm] = useState(100);
  const [running, setRunning] = useState(false);
  const [ready, setReady] = useState(false);
  const [skill, setSkill] = useState<SkillLevel | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    const level = readSkillLevel();
    setSkill(level);
    setShowQuiz(!isSkillQuizDone());
    setReady(true);
  }, []);

  const showBeginnerGuide = skill === "beginner" || skill === null;
  const collapseGuide = skill === "intermediate" || skill === "advanced";

  return (
    <div className="shell py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Practice tools
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--fg-dim)]">
            Tuner, metronome, tap tempo, and speed ramp — works offline once the PWA has cached this
            page. Open any tab for share URLs, stage mode, lefty diagrams, and follow-playhead scroll.
          </p>
        </div>
        {ready && skill && (
          <p className="text-xs text-[var(--fg-dim)]">
            Skill: <span className="text-[var(--fg-muted)]">{skill}</span>
            {" · "}
            <button
              type="button"
              className="text-[var(--aqua)] hover:underline"
              onClick={() => {
                clearSkillPreference();
                setSkill(null);
                setShowQuiz(true);
              }}
            >
              Retake quiz
            </button>
          </p>
        )}
      </div>

      {ready && showQuiz && (
        <div className="mt-6">
          <SkillQuiz
            onComplete={(level) => {
              setSkill(level);
              setShowQuiz(false);
            }}
            onSkipBeginner={() => {
              setSkill("beginner");
              setShowQuiz(false);
            }}
            onSkipAdvanced={() => {
              setSkill("advanced");
              setShowQuiz(false);
            }}
          />
        </div>
      )}

      {ready && !showQuiz && showBeginnerGuide && (
        <div className="mt-6">
          <HowToReadTabs collapsed={false} />
        </div>
      )}

      {ready && !showQuiz && collapseGuide && (
        <div className="mt-6">
          <HowToReadTabs collapsed />
        </div>
      )}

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
        Guitar only — bass / ukulele tools are deferred.{" "}
        <Link href="/editor/" className="text-[var(--aqua)] hover:underline">
          Custom tab editor
        </Link>
      </p>
    </div>
  );
}
