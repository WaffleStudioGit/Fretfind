/**
 * Split a mono tab system into vertical systems that fit a character budget
 * (Ultimate Guitar–style: advance down the page instead of sideways).
 */

const STAFF_RE = /^[eBGDAE]\|/;

export function isStaffLine(line: string): boolean {
  return STAFF_RE.test(line.trim());
}

/** Prefer break after barlines; fall back to hard cuts. */
function findBreakIndex(sample: string, start: number, end: number): number {
  if (end >= sample.length) return sample.length;
  for (let i = end; i > start; i -= 1) {
    if (sample[i - 1] === "|") return i;
  }
  // Soft break on dashes if no bar nearby
  for (let i = end; i > start + Math.floor((end - start) * 0.45); i -= 1) {
    if (sample[i - 1] === "-" || sample[i - 1] === " ") return i;
  }
  return end;
}

export type TabSystem = {
  /** Optional chord-cue / annotation lines aligned to this slice */
  cues: string[];
  /** Six (or more) staff lines for this horizontal slice */
  staff: string[];
};

/**
 * Chunk aligned staff lines into systems of at most `maxContentCols` characters
 * after the leading `X|` label (label is preserved on every slice).
 */
export function wrapStaffSystems(
  staffLines: string[],
  cueLines: string[],
  maxContentCols: number,
): TabSystem[] {
  if (staffLines.length === 0) return [];

  const cols = Math.max(12, Math.floor(maxContentCols));
  const bodies = staffLines.map((line) => {
    const t = line.trimEnd();
    const pipe = t.indexOf("|");
    if (pipe >= 0) {
      return {
        label: t.slice(0, pipe + 1),
        body: t.slice(pipe + 1),
      };
    }
    return { label: "", body: t };
  });

  const maxBody = Math.max(0, ...bodies.map((b) => b.body.length));
  if (maxBody === 0) {
    return [
      {
        cues: cueLines,
        staff: staffLines,
      },
    ];
  }

  // Align cue lines to the same body coordinate space (after a typical "e|" pad).
  const labelPad = Math.max(...bodies.map((b) => b.label.length), 2);
  const cueBodies = cueLines.map((cue) => {
    const raw = cue.trimEnd();
    if (raw.length <= labelPad) return { pad: raw, body: "" };
    return { pad: raw.slice(0, labelPad), body: raw.slice(labelPad) };
  });

  const sample = bodies.reduce(
    (best, b) => (b.body.length > best.length ? b.body : best),
    "",
  );

  const systems: TabSystem[] = [];
  let cursor = 0;
  while (cursor < maxBody) {
    const end = findBreakIndex(sample, cursor, Math.min(cursor + cols, maxBody));
    const sliceEnd = Math.max(end, cursor + 1);

    const staff = bodies.map(({ label, body }) => {
      const chunk = body.slice(cursor, sliceEnd);
      // Keep trailing continuity dashes so short final slices still read as tab
      return `${label}${chunk}`;
    });

    const cues = cueBodies
      .map(({ pad, body }) => {
        const chunk = body.slice(cursor, sliceEnd);
        if (!chunk.trim() && !pad.trim()) return "";
        return `${" ".repeat(Math.min(pad.length, labelPad))}${chunk}`.trimEnd();
      })
      .filter((c) => c.length > 0);

    systems.push({ cues, staff });
    cursor = sliceEnd;
  }

  return systems;
}

/** Estimate how many mono columns fit in a pixel width. */
export function estimateMonoColumns(
  widthPx: number,
  fontSizePx: number,
  trackingEm = 0.04,
): number {
  if (widthPx <= 0 || fontSizePx <= 0) return 48;
  const charWidth = fontSizePx * (0.6 + trackingEm);
  return Math.max(16, Math.floor(widthPx / charWidth) - 1);
}
