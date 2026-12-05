/** Standard guitar open strings + public asset paths for reference tones. */

export type OpenStringId = "e4" | "b3" | "g3" | "d3" | "a2" | "e2";

export type OpenString = {
  id: OpenStringId;
  /** UI label (high→low matching tab staff). */
  label: string;
  /** Display note name without octave for needle. */
  note: string;
  octave: number;
  midi: number;
  hz: number;
  /** Public path — swap real MP3s in place under /public/audio/tuner/. */
  mp3: string;
  /** Checked-in files are synthetic until Lincoln drops real recordings. */
  synthetic: boolean;
};

/** High e → low E (string 1 → 6). */
export const OPEN_STRINGS: OpenString[] = [
  {
    id: "e4",
    label: "e",
    note: "E",
    octave: 4,
    midi: 64,
    hz: 329.6276,
    mp3: "/audio/tuner/e4.mp3",
    synthetic: true,
  },
  {
    id: "b3",
    label: "B",
    note: "B",
    octave: 3,
    midi: 59,
    hz: 246.9417,
    mp3: "/audio/tuner/b3.mp3",
    synthetic: true,
  },
  {
    id: "g3",
    label: "G",
    note: "G",
    octave: 3,
    midi: 55,
    hz: 195.9977,
    mp3: "/audio/tuner/g3.mp3",
    synthetic: true,
  },
  {
    id: "d3",
    label: "D",
    note: "D",
    octave: 3,
    midi: 50,
    hz: 146.8324,
    mp3: "/audio/tuner/d3.mp3",
    synthetic: true,
  },
  {
    id: "a2",
    label: "A",
    note: "A",
    octave: 2,
    midi: 45,
    hz: 110.0,
    mp3: "/audio/tuner/a2.mp3",
    synthetic: true,
  },
  {
    id: "e2",
    label: "E",
    note: "E",
    octave: 2,
    midi: 40,
    hz: 82.4069,
    mp3: "/audio/tuner/e2.mp3",
    synthetic: true,
  },
];

export function openStringById(id: OpenStringId): OpenString {
  return OPEN_STRINGS.find((s) => s.id === id) ?? OPEN_STRINGS[OPEN_STRINGS.length - 1]!;
}

/** Cents of measured Hz vs a target open-string frequency. */
export function centsFromTarget(hz: number, targetHz: number): number {
  if (hz <= 0 || targetHz <= 0) return 0;
  return Math.round(1200 * Math.log2(hz / targetHz));
}

export type TuneHint = "flat" | "sharp" | "in-tune" | "quiet";

export function tuneHint(cents: number | null, inTuneCents = 5): TuneHint {
  if (cents == null) return "quiet";
  if (Math.abs(cents) <= inTuneCents) return "in-tune";
  return cents < 0 ? "flat" : "sharp";
}

export function hintLabel(hint: TuneHint): string {
  switch (hint) {
    case "flat":
      return "Tune up · flat";
    case "sharp":
      return "Tune down · sharp";
    case "in-tune":
      return "In tune";
    default:
      return "Play a string";
  }
}
