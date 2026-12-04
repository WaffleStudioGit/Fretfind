import guitar from "@tombatossals/chords-db/lib/guitar.json";
import type { ChordPosition, ChordVoicing } from "./types";

type RawPosition = {
  frets: number[];
  fingers: number[];
  baseFret: number;
  barres: number[];
  capo?: boolean;
};

type RawChord = {
  key: string;
  suffix: string;
  positions: RawPosition[];
};

const db = guitar as {
  keys: string[];
  suffixes: string[];
  chords: Record<string, RawChord[]>;
};

const KEY_ALIASES: Record<string, string> = {
  "C#": "Csharp",
  Db: "Csharp",
  "D#": "Eb",
  "F#": "Fsharp",
  Gb: "Fsharp",
  "G#": "Ab",
  "A#": "Bb",
};

const SUFFIX_ALIASES: Record<string, string> = {
  "": "major",
  maj: "major",
  M: "major",
  m: "minor",
  min: "minor",
  "-": "minor",
};

function parseSymbol(symbol: string): { key: string; suffix: string } | null {
  const cleaned = symbol.trim().replace(/\s+/g, "");
  if (!cleaned) return null;
  const match = cleaned.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!match) return null;
  const rawKey = match[1];
  const rawSuffix = match[2] || "major";
  const key = KEY_ALIASES[rawKey] ?? rawKey;
  const suffix = SUFFIX_ALIASES[rawSuffix] ?? rawSuffix;
  return { key, suffix };
}

function toSymbol(key: string, suffix: string): string {
  const prettyKey = key.replace("sharp", "#");
  if (suffix === "major") return prettyKey;
  if (suffix === "minor") return `${prettyKey}m`;
  return `${prettyKey}${suffix}`;
}

function normalizePosition(pos: RawPosition): ChordPosition {
  return {
    frets: pos.frets,
    fingers: pos.fingers,
    baseFret: pos.baseFret ?? 1,
    barres: Array.isArray(pos.barres) ? pos.barres : pos.barres ? [pos.barres as unknown as number] : [],
    capo: Boolean(pos.capo),
  };
}

export function listChordSymbols(limit = 240): string[] {
  const out: string[] = [];
  for (const key of db.keys) {
    for (const entry of db.chords[key] ?? []) {
      out.push(toSymbol(entry.key, entry.suffix));
      if (out.length >= limit) return out;
    }
  }
  return out;
}

export function getChord(symbol: string): ChordVoicing | null {
  const parsed = parseSymbol(symbol);
  if (!parsed) return null;
  const entries = db.chords[parsed.key];
  if (!entries) return null;
  const entry =
    entries.find((e) => e.suffix === parsed.suffix) ??
    entries.find((e) => e.suffix === "major" && parsed.suffix === "major");
  if (!entry) return null;
  return {
    key: entry.key,
    suffix: entry.suffix,
    symbol: toSymbol(entry.key, entry.suffix),
    positions: entry.positions.map(normalizePosition),
  };
}

export function getChords(symbols: string[]): ChordVoicing[] {
  const seen = new Set<string>();
  const out: ChordVoicing[] = [];
  for (const symbol of symbols) {
    const chord = getChord(symbol);
    if (!chord || seen.has(chord.symbol)) continue;
    seen.add(chord.symbol);
    out.push(chord);
  }
  return out;
}

export function searchChords(query: string, limit = 40): ChordVoicing[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return ["C", "G", "D", "Em", "Am", "F", "A", "E", "Dm", "Bm", "C7", "G7"]
      .map((s) => getChord(s))
      .filter((c): c is ChordVoicing => Boolean(c));
  }
  const out: ChordVoicing[] = [];
  for (const key of db.keys) {
    for (const entry of db.chords[key] ?? []) {
      const symbol = toSymbol(entry.key, entry.suffix);
      if (
        symbol.toLowerCase().includes(q) ||
        entry.suffix.toLowerCase().includes(q) ||
        entry.key.toLowerCase().includes(q)
      ) {
        out.push({
          key: entry.key,
          suffix: entry.suffix,
          symbol,
          positions: entry.positions.map(normalizePosition),
        });
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

export function chordDbStats() {
  let voicings = 0;
  let positions = 0;
  for (const key of db.keys) {
    for (const entry of db.chords[key] ?? []) {
      voicings += 1;
      positions += entry.positions.length;
    }
  }
  return { keys: db.keys.length, suffixes: db.suffixes.length, voicings, positions };
}
