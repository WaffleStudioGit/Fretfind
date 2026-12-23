import { isChordCueLine, isStaffLine, partitionStaffBlocks } from "./tab-wrap";

const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

/** Open-string MIDI high e → low E (standard guitar). */
export const STANDARD_TUNING_HIGH_TO_LOW = [64, 59, 55, 50, 45, 40];

export function midiToNoteName(midi: number): string {
  return NOTES[((Math.round(midi) % 12) + 12) % 12] ?? "?";
}

export type NoteToken =
  | { kind: "note"; text: string }
  | { kind: "bar" }
  | { kind: "rest" };

export type NotesSystem = {
  lyrics: string[];
  chords: string[];
  tokens: NoteToken[];
};

function isSectionMarker(line: string): boolean {
  return /^— .+ —$/.test(line.trim());
}

function isLyricLine(line: string): boolean {
  const t = line.trim();
  if (!t || isStaffLine(t) || isChordCueLine(t) || isSectionMarker(t)) return false;
  if (/^(tuning|difficulty|key chords|solo guitar|pattern:|count:|feel:|strum:)/i.test(t)) {
    return false;
  }
  return /[a-z]/i.test(t) && /\s/.test(t);
}

function staffBodies(staff: string[]): { bodies: string[]; length: number } {
  const bodies = staff.map((line) => {
    const t = line.trimEnd();
    const pipe = t.indexOf("|");
    return pipe >= 0 ? t.slice(pipe + 1) : t;
  });
  const length = Math.max(0, ...bodies.map((b) => b.length));
  return { bodies, length };
}

function readFret(body: string, col: number): { fret: number | "x"; width: number } | null {
  const ch = body[col];
  if (ch == null) return null;
  if (ch === "x" || ch === "X") return { fret: "x", width: 1 };
  if (ch >= "0" && ch <= "9") {
    let width = 1;
    while (body[col + width] >= "0" && body[col + width] <= "9") width += 1;
    return { fret: Number(body.slice(col, col + width)), width };
  }
  return null;
}

function columnNotes(
  bodies: string[],
  col: number,
  tuning: number[],
  offset: number,
): { notes: string[]; skip: number } | null {
  const notes: string[] = [];
  let skip = 1;
  let any = false;
  for (let s = 0; s < bodies.length; s += 1) {
    const hit = readFret(bodies[s] ?? "", col);
    if (!hit) continue;
    any = true;
    skip = Math.max(skip, hit.width);
    if (hit.fret === "x") continue;
    const open = tuning[s] ?? STANDARD_TUNING_HIGH_TO_LOW[s] ?? 40;
    notes.push(midiToNoteName(open + hit.fret + offset));
  }
  if (!any) return null;
  const unique: string[] = [];
  for (let i = notes.length - 1; i >= 0; i -= 1) {
    const n = notes[i]!;
    if (!unique.includes(n)) unique.push(n);
  }
  return { notes: unique, skip };
}

/** Convert a continuous play sheet into wrapping note-name systems plus lyrics. */
export function playLinesToNoteSystems(
  lines: string[],
  options?: { tuning?: number[]; offset?: number },
): NotesSystem[] {
  const tuning =
    options?.tuning && options.tuning.length >= 6
      ? options.tuning
      : STANDARD_TUNING_HIGH_TO_LOW;
  const offset = options?.offset ?? 0;
  const blocks = partitionStaffBlocks(lines);
  const systems: NotesSystem[] = [];

  for (const block of blocks) {
    const lyrics = [...block.lead, ...block.trail].filter(isLyricLine);
    const chords = block.cues.map((c) => c.trim()).filter(Boolean);
    const tokens: NoteToken[] = [];

    if (block.staff.length >= 4) {
      const { bodies, length } = staffBodies(block.staff);
      let col = 0;
      let pendingRest = false;
      while (col < length) {
        const ch = bodies[0]?.[col] ?? bodies.find((b) => b[col] != null)?.[col];
        if (ch === "|") {
          if (pendingRest && tokens.length > 0) tokens.push({ kind: "rest" });
          pendingRest = false;
          tokens.push({ kind: "bar" });
          col += 1;
          continue;
        }
        const hit = columnNotes(bodies, col, tuning, offset);
        if (hit) {
          if (pendingRest && tokens.length > 0) tokens.push({ kind: "rest" });
          pendingRest = false;
          tokens.push({ kind: "note", text: hit.notes.join(" ") });
          col += hit.skip;
          continue;
        }
        pendingRest = true;
        col += 1;
      }
    }

    if (tokens.length === 0 && lyrics.length === 0 && chords.length === 0) continue;
    systems.push({ lyrics, chords, tokens });
  }

  if (systems.length === 0) {
    const lyrics = lines.filter(isLyricLine);
    if (lyrics.length) systems.push({ lyrics, chords: [], tokens: [] });
  }

  return systems;
}

/** Chunk a token list into wrap rows that fit a character budget. */
export function wrapNoteTokens(tokens: NoteToken[], maxChars: number): NoteToken[][] {
  const budget = Math.max(12, maxChars);
  const rows: NoteToken[][] = [];
  let row: NoteToken[] = [];
  let used = 0;

  const widthOf = (token: NoteToken) => {
    if (token.kind === "bar") return 3;
    if (token.kind === "rest") return 2;
    return token.text.length + 1;
  };

  for (const token of tokens) {
    const w = widthOf(token);
    if (row.length > 0 && used + w > budget) {
      rows.push(row);
      row = [];
      used = 0;
    }
    row.push(token);
    used += w;
  }
  if (row.length) rows.push(row);
  return rows;
}
