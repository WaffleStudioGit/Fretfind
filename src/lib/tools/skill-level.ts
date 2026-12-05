/** Light local preference for Tools skill UI — not favorites / cloud saves. */

export type SkillLevel = "beginner" | "intermediate" | "advanced";

const KEY = "fretfind.skillLevel.v1";
const QUIZ_DONE_KEY = "fretfind.skillQuizDone.v1";

export function readSkillLevel(): SkillLevel | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "beginner" || v === "intermediate" || v === "advanced") return v;
  } catch {
    /* private mode */
  }
  return null;
}

export function writeSkillLevel(level: SkillLevel) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, level);
    window.localStorage.setItem(QUIZ_DONE_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function isSkillQuizDone(): boolean {
  if (typeof window === "undefined") return true;
  try {
    if (window.localStorage.getItem(QUIZ_DONE_KEY) === "1") return true;
    return readSkillLevel() != null;
  } catch {
    return false;
  }
}

export function clearSkillPreference() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
    window.localStorage.removeItem(QUIZ_DONE_KEY);
  } catch {
    /* ignore */
  }
}

/** Score quiz answers → skill band. */
export function scoreSkillQuiz(correctCount: number, total: number): SkillLevel {
  if (total <= 0) return "beginner";
  const ratio = correctCount / total;
  if (ratio <= 0.4) return "beginner";
  if (ratio <= 0.75) return "intermediate";
  return "advanced";
}
