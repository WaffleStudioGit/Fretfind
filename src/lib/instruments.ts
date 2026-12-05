/** FretFind scopes to guitar only. */

export type FretInstrument = "guitar";

export type InstrumentFilter = "all" | "guitar" | "chords" | "demo";

const GUITAR_RE = /\bguitar\b/i;
const BASS_RE = /\bbass\b/i;

export function classifyInstrument(
  instrument: string | undefined | null,
): FretInstrument | null {
  const name = (instrument ?? "").trim();
  if (!name) return null;
  // Explicit bass is out of scope even if the name also says "guitar".
  if (BASS_RE.test(name)) return null;
  if (GUITAR_RE.test(name)) return "guitar";
  return null;
}

export function isGuitarTrack(instrument: string | undefined | null): boolean {
  return classifyInstrument(instrument) === "guitar";
}

/** @deprecated Use isGuitarTrack — kept as alias during guitar-only cutover. */
export function isGuitarOrBassTrack(
  instrument: string | undefined | null,
): boolean {
  return isGuitarTrack(instrument);
}

export function songHasGuitar(
  tracks: Array<{ instrument?: string | null }> | undefined,
): boolean {
  return (tracks ?? []).some((t) => isGuitarTrack(t.instrument));
}

/** @deprecated Use songHasGuitar */
export function songHasGuitarOrBass(
  tracks: Array<{ instrument?: string | null }> | undefined,
): boolean {
  return songHasGuitar(tracks);
}

export function parseInstrumentFilter(
  value: string | undefined | null,
): InstrumentFilter {
  const v = (value ?? "all").toLowerCase();
  if (v === "bass") return "guitar";
  if (v === "guitar" || v === "chords" || v === "demo") return v;
  return "all";
}
