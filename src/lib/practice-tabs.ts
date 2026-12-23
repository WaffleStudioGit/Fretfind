import { getChord } from "./chords";
import type { ChordPosition, SheetSection } from "./types";

const STRING_LABELS = ["e", "B", "G", "D", "A", "E"] as const;

/** Absolute frets high→low (e B G D A E). -1 = muted, null = rest/gap. */
type FretCol = Array<number | null>;

function absoluteFrets(pos: ChordPosition): number[] {
  // chords-db frets are low→high (E A D G B e); values are relative to baseFret when >0.
  const base = pos.baseFret || 1;
  const lowToHigh = pos.frets.map((f) => {
    if (f < 0) return -1;
    if (f === 0) return 0;
    return f + (base > 1 ? base - 1 : 0);
  });
  return [...lowToHigh].reverse();
}

function restCol(): FretCol {
  return [null, null, null, null, null, null];
}

function chordCol(symbol: string): FretCol | null {
  const chord = getChord(symbol);
  const pos = chord?.positions[0];
  if (!pos) return null;
  return absoluteFrets(pos);
}

function powerChordRoot(symbol: string): { stringIdx: number; fret: number } | null {
  // Prefer low E / A string roots for power-chord practice.
  const col = chordCol(symbol);
  if (!col) return null;
  // Indices: 0=e … 5=E
  for (const idx of [5, 4, 3]) {
    const f = col[idx];
    if (typeof f === "number" && f >= 0) return { stringIdx: idx, fret: f };
  }
  return null;
}

function powerCol(symbol: string): FretCol {
  const root = powerChordRoot(symbol);
  const empty: FretCol = [-1, -1, -1, -1, -1, -1];
  if (!root) return empty;
  const out = [...empty];
  out[root.stringIdx] = root.fret;
  // Fifth on next higher-pitched string (+2 frets, or open-string relationships).
  const fifthIdx = root.stringIdx - 1;
  if (fifthIdx >= 0) {
    // Between G and B strings the interval is different; for power chords we stay on E/A/D.
    if (root.stringIdx >= 3) {
      out[fifthIdx] = root.fret + 2;
    }
  }
  return out;
}

function singleNote(stringIdx: number, fret: number): FretCol {
  const col: FretCol = [null, null, null, null, null, null];
  col[stringIdx] = fret;
  return col;
}

function cellWidth(cols: FretCol[]): number {
  let max = 1;
  for (const col of cols) {
    for (const v of col) {
      if (v == null) continue;
      const s = v < 0 ? "x" : String(v);
      max = Math.max(max, s.length);
    }
  }
  return max;
}

function formatCell(v: number | null, width: number): string {
  if (v == null) return "-".repeat(width);
  const s = v < 0 ? "x" : String(v);
  return s.padStart(width, "-");
}

/** Render ASCII tab lines (high e → low E) from columns. */
export function renderTabBlock(
  cols: FretCol[],
  options?: { labels?: boolean; barEvery?: number },
): string[] {
  const width = cellWidth(cols);
  const labels = options?.labels !== false;
  const barEvery = options?.barEvery ?? 0;
  const lines = STRING_LABELS.map((label, stringIdx) => {
    const parts: string[] = [];
    cols.forEach((col, i) => {
      if (barEvery > 0 && i > 0 && i % barEvery === 0) parts.push("|");
      parts.push(formatCell(col[stringIdx] ?? null, width));
    });
    const body = parts.join("-");
    return labels ? `${label}|-${body}-|` : `|- ${body}-|`;
  });
  return lines;
}

function chordNameRow(symbols: string[], colsPerChord: number, width: number): string {
  const pad = " ".repeat(2); // "e|"
  const chunks = symbols.map((sym) => {
    const slot = (width + 1) * colsPerChord - 1;
    return sym.padEnd(Math.max(slot, sym.length), " ");
  });
  return pad + chunks.join(" ");
}

export function buildChordShapeSection(chords: string[]): SheetSection {
  const symbols = chords.slice(0, 6);
  const cols: FretCol[] = [];
  for (const sym of symbols) {
    const col = chordCol(sym) ?? restCol();
    cols.push(col, restCol(), restCol());
  }
  const width = cellWidth(cols);
  const nameLine = chordNameRow(symbols, 3, width);
  return {
    name: "Chord shapes",
    lines: [nameLine, ...renderTabBlock(cols, { barEvery: 3 })],
  };
}

export function buildStrumSection(chords: string[]): SheetSection {
  const loop = chords.slice(0, 4);
  while (loop.length < 4) loop.push(loop[loop.length - 1] ?? "G");
  const cols: FretCol[] = [];
  for (const sym of loop) {
    const shape = chordCol(sym) ?? restCol();
    // Down-down-up-up-down-up style hits as repeated shapes + rests
    cols.push(shape, restCol(), shape, restCol(), shape, shape, restCol(), shape);
  }
  const width = cellWidth(cols);
  const nameLine = chordNameRow(loop, 8, width);
  return {
    name: "Strum pattern",
    lines: [
      nameLine,
      ...renderTabBlock(cols, { barEvery: 8 }),
      "",
      "Feel: D  D  U U D U   (↓  ↓  ↑ ↑ ↓ ↑) — hold each shape for the bar.",
    ],
  };
}

export function buildPowerRiffSection(chords: string[]): SheetSection {
  const loop = chords.slice(0, 4);
  while (loop.length < 4) loop.push(loop[0] ?? "Em");
  const cols: FretCol[] = [];
  for (const sym of loop) {
    const pc = powerCol(sym);
    // Gallop-ish: note rest note note
    cols.push(pc, restCol(), pc, pc);
  }
  const width = cellWidth(cols);
  const nameLine = chordNameRow(loop, 4, width);
  return {
    name: "Power-chord riff",
    lines: [
      nameLine,
      ...renderTabBlock(cols, { barEvery: 4 }),
      "",
      "Muted strings marked x. Palm-mute the rests; open the last hit of each group.",
    ],
  };
}

export function buildArpeggioSection(chords: string[]): SheetSection {
  const sym = chords[0] ?? "Am";
  const shape = chordCol(sym);
  const cols: FretCol[] = [];
  if (!shape) {
    return {
      name: "Arpeggio",
      lines: renderTabBlock([restCol()]),
    };
  }
  // Pick low→high→low across fretted/open strings
  const order = [5, 4, 3, 2, 1, 0, 1, 2];
  for (const idx of order) {
    const f = shape[idx];
    if (typeof f === "number" && f >= 0) cols.push(singleNote(idx, f));
    else cols.push(restCol());
  }
  return {
    name: `Arpeggio (${sym})`,
    lines: [
      ...renderTabBlock(cols, { barEvery: 4 }),
      "",
      `Roll through the ${sym} shape low-to-high, then back — keep fretting-hand shape held.`,
    ],
  };
}

export function buildMetalIntroPractice(chords: string[]): SheetSection {
  // Em-centric chug practice for metal-tagged songs (original FretFind exercise).
  const em = powerCol(chords.find((c) => /em/i.test(c)) ?? "Em");
  const g = powerCol(chords.find((c) => /^g$/i.test(c)) ?? chords[1] ?? "G");
  const cols: FretCol[] = [
    em,
    restCol(),
    em,
    em,
    restCol(),
    em,
    restCol(),
    em,
    g,
    restCol(),
    g,
    g,
    restCol(),
    em,
    restCol(),
    em,
  ];
  return {
    name: "Intro chug (practice)",
    lines: [
      "Em                 G         Em",
      ...renderTabBlock(cols, { barEvery: 8 }),
      "",
      "FretFind original practice figure — not a note-for-note transcription.",
    ],
  };
}

export type PracticeStyle = "folk" | "blues" | "metal" | "default";

export function inferPracticeStyle(title: string, artist: string): PracticeStyle {
  const blob = `${title} ${artist}`.toLowerCase();
  if (
    blob.includes("metal") ||
    blob.includes("sandman") ||
    blob.includes("metallica") ||
    blob.includes("slayer") ||
    blob.includes("iron maiden") ||
    blob.includes("distortion")
  ) {
    return "metal";
  }
  if (blob.includes("blues") || blob.includes("bb king") || blob.includes("clapton")) {
    return "blues";
  }
  if (
    blob.includes("folk") ||
    blob.includes("acoustic") ||
    blob.includes("taylor") ||
    blob.includes("campfire")
  ) {
    return "folk";
  }
  return "default";
}

/** Repeat a chord loop as one continuous strum/riff tab with lyric lines. */
export function buildFormTabSection(
  name: string,
  chords: string[],
  options?: { lyrics?: string[]; hitsPerChord?: number; style?: "strum" | "power" },
): SheetSection {
  const loop = chords.length ? chords : ["G"];
  const hits = options?.hitsPerChord ?? 4;
  const cols: FretCol[] = [];
  for (const sym of loop) {
    const shape =
      options?.style === "power" ? powerCol(sym) : chordCol(sym) ?? restCol();
    for (let i = 0; i < hits; i += 1) {
      cols.push(i % 2 === 1 ? restCol() : shape);
    }
  }
  const width = cellWidth(cols);
  const nameLine = chordNameRow(loop, hits, width);
  const lines: string[] = [];
  if (options?.lyrics?.length) {
    for (const lyric of options.lyrics) lines.push(lyric);
    lines.push("");
  }
  lines.push(nameLine, ...renderTabBlock(cols, { barEvery: hits }));
  return { name, lines };
}

export function buildPracticeSections(
  title: string,
  artist: string,
  chords: string[],
  _trackName: string,
  tuningLabel: string,
  difficulty: number | null | undefined,
): SheetSection[] {
  const style = inferPracticeStyle(title, artist);
  const focus = chords.slice(0, 5);
  const verse = focus.slice(0, 4);
  const chorus = [...focus.slice(1), focus[0] ?? "G"].slice(0, 4);
  const bridge = [...focus].reverse().slice(0, 4);
  const meta: SheetSection = {
    name: "Overview",
    lines: [
      "Solo guitar practice sheet",
      `Tuning: ${tuningLabel}`,
      difficulty != null ? `Difficulty (Songsterr metadata): ${difficulty}` : "",
      `Key chords: ${focus.join(" · ")}`,
      "",
      "Full-song solo guitar form — verse, chorus, and bridge in one play sheet.",
      "Authored by FretFind from public song metadata and open chord fingerings —",
      "not scraped from Ultimate Guitar or Songsterr notation, and not a multi-track lead split.",
    ].filter(Boolean),
  };

  const partStyle = style === "metal" ? "power" : "strum";
  const sections: SheetSection[] = [
    meta,
    buildFormTabSection("Verse", verse, { style: partStyle, hitsPerChord: 4 }),
    buildFormTabSection("Chorus", chorus, { style: partStyle, hitsPerChord: 4 }),
    buildFormTabSection("Bridge", bridge, { style: partStyle, hitsPerChord: 4 }),
    buildChordShapeSection(focus),
  ];

  if (style === "metal") {
    sections.push(buildMetalIntroPractice(focus), buildPowerRiffSection(focus));
  } else if (style === "blues") {
    sections.push(buildStrumSection(focus), buildArpeggioSection(focus));
  } else if (style === "folk") {
    sections.push(buildStrumSection(focus), buildArpeggioSection(focus));
  } else {
    sections.push(buildStrumSection(focus), buildPowerRiffSection(focus));
  }

  return sections;
}
