const NOTES_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const NOTES_FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;

const ENHARMONIC: Record<string, string> = {
  Db: "C#",
  Eb: "D#",
  Gb: "F#",
  Ab: "G#",
  Bb: "A#",
  "C#": "C#",
  "D#": "D#",
  "F#": "F#",
  "G#": "G#",
  "A#": "A#",
};

function noteIndex(root: string): number {
  const n = ENHARMONIC[root] ?? root;
  const i = NOTES_SHARP.indexOf(n as (typeof NOTES_SHARP)[number]);
  if (i >= 0) return i;
  const j = NOTES_FLAT.indexOf(root as (typeof NOTES_FLAT)[number]);
  return j >= 0 ? j : 0;
}

/** Transpose a chord symbol by semitones (e.g. Am → Bm for +2). */
export function transposeSymbol(symbol: string, semitones: number): string {
  const cleaned = symbol.trim();
  if (!cleaned || semitones === 0) return cleaned;
  const match = cleaned.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!match) return cleaned;
  const root = match[1];
  const rest = match[2] ?? "";
  const next = (noteIndex(root) + semitones + 120) % 12;
  // Prefer flats when shifting down / sharps when up for readability of common keys.
  const preferFlat = semitones < 0;
  const outRoot = preferFlat ? NOTES_FLAT[next] : NOTES_SHARP[next];
  return `${outRoot}${rest}`;
}

export function transposeSymbols(symbols: string[], semitones: number): string[] {
  return symbols.map((s) => transposeSymbol(s, semitones));
}

/** Best-effort transpose of ASCII chord names sitting above tab lines. */
export function transposeSectionLine(line: string, semitones: number): string {
  if (semitones === 0 || !line.trim()) return line;
  // Avoid mutating tab staff rows.
  if (/^[eBGDAE]\|/.test(line.trim())) return line;
  return line.replace(/\b([A-G](?:#|b)?(?:maj7|maj|min|m|sus[24]|dim|aug|add\d|[0-9])*)\b/g, (sym) =>
    transposeSymbol(sym, semitones),
  );
}
