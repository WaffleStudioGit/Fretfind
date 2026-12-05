"use client";

import { useMemo, useState } from "react";
import {
  scoreSkillQuiz,
  writeSkillLevel,
  type SkillLevel,
} from "@/lib/tools/skill-level";

type Q = {
  id: string;
  prompt: string;
  choices: { id: string; label: string; correct?: boolean }[];
};

const QUESTIONS: Q[] = [
  {
    id: "lines",
    prompt: "In standard guitar tab, how many lines are there?",
    choices: [
      { id: "4", label: "4 (like bass)" },
      { id: "5", label: "5 (like staff notation)" },
      { id: "6", label: "6 — one per string", correct: true },
      { id: "12", label: "12 — one per fret" },
    ],
  },
  {
    id: "zero",
    prompt: "What does the number 0 mean on a tab line?",
    choices: [
      { id: "mute", label: "Mute the string" },
      { id: "open", label: "Play the open string", correct: true },
      { id: "12", label: "Play the 12th fret" },
      { id: "rest", label: "Rest / don’t play" },
    ],
  },
  {
    id: "top",
    prompt: "Which string is usually on the top line of a tab?",
    choices: [
      { id: "low", label: "Low E (thickest)" },
      { id: "high", label: "High e (thinnest)", correct: true },
      { id: "a", label: "A string" },
      { id: "g", label: "G string" },
    ],
  },
  {
    id: "h",
    prompt: "What does “h” usually mean between two numbers?",
    choices: [
      { id: "hold", label: "Hold the note" },
      { id: "hammer", label: "Hammer-on", correct: true },
      { id: "harmonic", label: "Natural harmonic only" },
      { id: "half", label: "Play half volume" },
    ],
  },
];

type Props = {
  onComplete: (level: SkillLevel) => void;
  onSkipBeginner: () => void;
  onSkipAdvanced: () => void;
};

export function SkillQuiz({ onComplete, onSkipBeginner, onSkipAdvanced }: Props) {
  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const q = QUESTIONS[step]!;
  const total = QUESTIONS.length;
  const progress = useMemo(() => `${step + 1} / ${total}`, [step, total]);

  function finish(nextCorrect: number) {
    const level = scoreSkillQuiz(nextCorrect, total);
    writeSkillLevel(level);
    onComplete(level);
  }

  function choose(choiceId: string) {
    if (picked) return;
    setPicked(choiceId);
    const ok = q.choices.find((c) => c.id === choiceId)?.correct === true;
    const nextCorrect = correct + (ok ? 1 : 0);
    setCorrect(nextCorrect);
    window.setTimeout(() => {
      if (step + 1 >= total) {
        finish(nextCorrect);
      } else {
        setStep((s) => s + 1);
        setPicked(null);
      }
    }, 380);
  }

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-4">
      <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
        Quick skill check
      </h2>
      <p className="mt-1 text-sm text-[var(--fg-dim)]">
        First visit to Tools — four short questions so we can show beginner tab tips when they help.
        Saved only on this device (not account favorites).
      </p>

      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-wide text-[var(--fg-dim)]">
          Question {progress}
        </p>
        <p className="mt-1 text-sm font-medium text-[var(--fg)]">{q.prompt}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {q.choices.map((c) => {
            const selected = picked === c.id;
            const showCorrect = picked != null && c.correct;
            return (
              <button
                key={c.id}
                type="button"
                className={`tool-btn text-left ${
                  showCorrect
                    ? "tool-btn-active"
                    : selected && !c.correct
                      ? "border-[var(--red)]"
                      : ""
                }`}
                onClick={() => choose(c.id)}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
        <button
          type="button"
          className="tool-btn tool-btn-sm"
          onClick={() => {
            writeSkillLevel("beginner");
            onSkipBeginner();
          }}
        >
          I&apos;m a beginner
        </button>
        <button
          type="button"
          className="tool-btn tool-btn-sm"
          onClick={() => {
            writeSkillLevel("advanced");
            onSkipAdvanced();
          }}
        >
          Skip — I know tabs
        </button>
      </div>
    </section>
  );
}
