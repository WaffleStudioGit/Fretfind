/** Fretfind scopes to guitar and bass only. */

export type FretInstrument = "guitar" | "bass";

export type InstrumentFilter = "all" | "guitar" | "bass" | "chords" | "demo";

const GUITAR_RE = /\bguitar\b/i;
const BASS_RE = /\bbass\b/i;

export function classifyInstrument(instrument: string | undefined | null): FretInstrument | null {
  const name = (instrument ?? "").trim();
  if (!name) return null;
  // Bass before guitar so "bass guitar" counts as bass.
  if (BASS_RE.test(name)) return "bass";
  if (GUITAR_RE.test(name)) return "guitar";
  return null;
}

export function isGuitarOrBassTrack(instrument: string | undefined | null): boolean {
  return classifyInstrument(instrument) !== null;
}

export function songHasGuitarOrBass(
  tracks: Array<{ instrument?: string | null }> | undefined,
): boolean {
  return (tracks ?? []).some((t) => isGuitarOrBassTrack(t.instrument));
}

export function parseInstrumentFilter(value: string | undefined | null): InstrumentFilter {
  const v = (value ?? "all").toLowerCase();
  if (v === "guitar" || v === "bass" || v === "chords" || v === "demo") return v;
  return "all";
}
