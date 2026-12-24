/** Parse wrapped ASCII staff systems into drawable six-string tablature. */

const STRING_LABELS = ["e", "B", "G", "D", "A", "E"] as const;

export type TabMark = {
  col: number;
  width: number;
  text: string;
};

export type DrawnStaff = {
  labels: string[];
  cols: number;
  marks: TabMark[][];
  bars: number[];
};

function splitStaffLine(line: string): { label: string; body: string } {
  const t = line.trimEnd();
  const pipe = t.indexOf("|");
  if (pipe < 0) return { label: "", body: t };
  return { label: t.slice(0, pipe).trim() || t.slice(0, pipe), body: t.slice(pipe + 1) };
}

function readMark(body: string, col: number): TabMark | null {
  const ch = body[col];
  if (ch == null) return null;
  if (ch === "x" || ch === "X") return { col, width: 1, text: "x" };
  if (ch >= "0" && ch <= "9") {
    let width = 1;
    while (body[col + width] >= "0" && body[col + width] <= "9") width += 1;
    return { col, width, text: body.slice(col, col + width) };
  }
  return null;
}

/** Turn aligned `e|---|` lines into string labels, fret marks, and bar columns. */
export function parseDrawnStaff(staffLines: string[]): DrawnStaff | null {
  if (staffLines.length < 4) return null;

  const rows = staffLines.map(splitStaffLine);
  const cols = Math.max(0, ...rows.map((r) => r.body.length));
  if (cols === 0) return null;

  const labels =
    rows.length >= 6
      ? rows.map((r, i) => r.label || STRING_LABELS[i] || "")
      : STRING_LABELS.map((fallback, i) => rows[i]?.label || fallback);

  const source = STRING_LABELS.map((_, i) => rows[i]?.body ?? "");
  const marks: TabMark[][] = source.map(() => []);
  const bars: number[] = [];

  let col = 0;
  while (col < cols) {
    const barHere = source.some((body) => body[col] === "|");
    if (barHere) {
      bars.push(col);
      col += 1;
      continue;
    }

    let skip = 1;
    for (let s = 0; s < source.length; s += 1) {
      const hit = readMark(source[s] ?? "", col);
      if (!hit) continue;
      marks[s]!.push(hit);
      skip = Math.max(skip, hit.width);
    }
    col += skip;
  }

  return { labels: labels.slice(0, Math.max(6, rows.length)), cols, marks, bars };
}
