/** Web Audio helpers for chord taps and rhythm clicks. */

let sharedCtx: AudioContext | null = null;

export function getAudioCtx(): AudioContext {
  if (!sharedCtx) sharedCtx = new AudioContext();
  return sharedCtx;
}

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
};

export function noteToHz(note: string, octave = 4): number {
  const idx = NOTE_INDEX[note] ?? 0;
  const midi = (octave + 1) * 12 + idx;
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Parse chord symbol root roughly: Am7 → A, F#m → F#, Bb → Bb */
export function chordRoot(symbol: string): string {
  const m = symbol.trim().match(/^([A-G][#b]?)/);
  return m?.[1] ?? "A";
}

export function playTone(hz: number, duration = 0.35, type: OscillatorType = "triangle") {
  const ac = getAudioCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = hz;
  gain.gain.value = 0.0001;
  osc.connect(gain);
  gain.connect(ac.destination);
  const t = ac.currentTime;
  gain.gain.exponentialRampToValueAtTime(0.1, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export function playChordSymbol(symbol: string) {
  const root = chordRoot(symbol);
  const base = noteToHz(root, 3);
  // simple triad stack
  const intervals = symbol.toLowerCase().includes("m") && !symbol.toLowerCase().includes("maj")
    ? [0, 3, 7]
    : [0, 4, 7];
  intervals.forEach((semi, i) => {
    window.setTimeout(() => playTone(base * 2 ** (semi / 12), 0.45), i * 30);
  });
}

export function playClick(strong = false) {
  playTone(strong ? 1200 : 880, 0.05, "square");
}
