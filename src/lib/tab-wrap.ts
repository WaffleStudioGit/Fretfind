/**
 * Split mono tab into vertical systems that fit a character budget
 * (Ultimate Guitar–style: advance down the page instead of sideways).
 */

const STAFF_RE = /^[eBGDAE]\|/;

export function isStaffLine(line: string): boolean {
  return STAFF_RE.test(line.trim());
}

export function isChordCueLine(line: string): boolean {
  const t = line.trim();
  if (!t || isStaffLine(t)) return false;
  return /^[\sA-G#bmajaugdimsussusadd0-9·.\-/]+$/i.test(t) && /[A-G]/.test(t);
}

/** Prefer break after barlines; fall back to hard cuts. */
function findBreakIndex(sample: string, start: number, end: number): number {
  if (end >= sample.length) return sample.length;
  for (let i = end; i > start; i -= 1) {
    if (sample[i - 1] === "|") return i;
  }
  for (let i = end; i > start + Math.floor((end - start) * 0.4); i -= 1) {
    if (sample[i - 1] === "-" || sample[i - 1] === " ") return i;
  }
  return end;
}

export type TabSystem = {
  cues: string[];
  staff: string[];
};

export type StaffBlock = {
  /** Non-staff lines before this staff (notes, labels) */
  lead: string[];
  /** Chord cues immediately above the staff */
  cues: string[];
  /** One aligned staff system (typically 4–6 string lines) */
  staff: string[];
  /** Trailing notes until the next staff block */
  trail: string[];
};

function isInlineMarker(line: string): boolean {
  return /^— .+ —$/.test(line.trim());
}

/**
 * Partition a flat line list into successive staff blocks so multi-section
 * songs (and concatenated play sheets) wrap each system independently.
 *
 * Section markers (`— Chorus —`) and following cues attach to the *next*
 * staff block as lead — not the previous block's trail.
 */
export function partitionStaffBlocks(lines: string[]): StaffBlock[] {
  const blocks: StaffBlock[] = [];
  let pending: string[] = [];
  let i = 0;

  const takeCues = (lead: string[]) => {
    const cues: string[] = [];
    while (lead.length > 0 && isChordCueLine(lead[lead.length - 1]!)) {
      cues.unshift(lead.pop()!);
    }
    return cues;
  };

  while (i < lines.length) {
    const line = lines[i]!;
    if (!isStaffLine(line.trim())) {
      if (line.trim()) pending.push(line);
      i += 1;
      continue;
    }

    const staff: string[] = [];
    while (i < lines.length && isStaffLine(lines[i]!.trim())) {
      staff.push(lines[i]!);
      i += 1;
    }

    const lead = [...pending];
    pending = [];
    const cues = takeCues(lead);

    // Peek ahead: prose stays as trail until a section marker (belongs to next block)
    const trail: string[] = [];
    while (i < lines.length && !isStaffLine(lines[i]!.trim())) {
      const peek = lines[i]!;
      if (!peek.trim()) {
        i += 1;
        continue;
      }
      if (isInlineMarker(peek)) {
        // Marker starts the next block's lead
        break;
      }
      // Chord cues for the next staff also belong with the next block
      let j = i;
      const lookahead: string[] = [];
      while (j < lines.length && !isStaffLine(lines[j]!.trim())) {
        if (lines[j]!.trim()) lookahead.push(lines[j]!);
        j += 1;
      }
      const nextIsStaff = j < lines.length && isStaffLine(lines[j]!.trim());
      const onlyCuesAndMarkers =
        nextIsStaff &&
        lookahead.every((l) => isInlineMarker(l) || isChordCueLine(l));
      if (onlyCuesAndMarkers || (nextIsStaff && isChordCueLine(peek))) {
        break;
      }
      trail.push(peek);
      i += 1;
    }

    blocks.push({
      lead: lead.filter((l) => l.trim()),
      cues,
      staff,
      trail,
    });
  }

  if (pending.some((l) => l.trim())) {
    const lead = pending.filter((l) => l.trim());
    const cues = takeCues(lead);
    blocks.push({ lead, cues, staff: [], trail: [] });
  }

  return blocks;
}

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

  // Leave headroom for string label (e|) and padding so estimate misses don't overflow
  const cols = Math.max(10, Math.floor(maxContentCols) - 2);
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
    return [{ cues: cueLines, staff: staffLines }];
  }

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
    const budget = Math.min(cursor + cols, maxBody);
    const end = findBreakIndex(sample, cursor, budget);
    const sliceEnd = Math.max(end, cursor + 1);

    const staff = bodies.map(({ label, body }) => {
      const chunk = body.slice(cursor, sliceEnd);
      return `${label}${chunk}`;
    });

    const cues = cueBodies
      .map(({ body }) => {
        const chunk = body.slice(cursor, sliceEnd);
        if (!chunk.trim()) return "";
        return `${" ".repeat(labelPad)}${chunk}`.trimEnd();
      })
      .filter((c) => c.length > 0);

    systems.push({ cues, staff });
    cursor = sliceEnd;
  }

  return systems;
}

/** Estimate how many mono columns fit in a pixel width (conservative). */
export function estimateMonoColumns(
  widthPx: number,
  fontSizePx: number,
  trackingEm = 0.04,
): number {
  if (widthPx <= 0 || fontSizePx <= 0) return 32;
  // IBM Plex Mono is closer to ~0.62ch; tracking + safety margin
  const charWidth = fontSizePx * (0.62 + trackingEm) * 1.08;
  return Math.max(12, Math.floor(widthPx / charWidth) - 3);
}

/** Measure real average mono character width from a live element. */
export function measureMonoColumns(
  container: HTMLElement,
  fontSizePx: number,
): number {
  const cs = getComputedStyle(container);
  const padX =
    (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  // clientWidth includes padding; text lays out in the content box
  const width = container.clientWidth - padX;
  if (width <= 0) return estimateMonoColumns(320, fontSizePx);

  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:absolute;visibility:hidden;white-space:pre;pointer-events:none;left:0;top:0;";
  probe.style.font = cs.font;
  probe.style.letterSpacing = cs.letterSpacing;
  // Match staff tracking class used in TabStaff
  probe.style.letterSpacing = cs.letterSpacing || "0.04em";
  probe.textContent = "0123456789ABCDEFGHIJ";
  container.appendChild(probe);
  const probeWidth = probe.getBoundingClientRect().width;
  container.removeChild(probe);

  if (probeWidth <= 0) return estimateMonoColumns(width, fontSizePx);
  const charW = probeWidth / 20;
  // Extra safety: label + rounding so systems never exceed the content box
  return Math.max(12, Math.floor(width / charW) - 4);
}

/** Merge sheet sections into one continuous play line list (no separate blocks). */
export function mergeSectionsToPlayLines(
  sections: { name: string; lines: string[] }[],
  options?: { includeOverview?: boolean },
): string[] {
  const includeOverview = options?.includeOverview ?? false;
  const out: string[] = [];

  for (const section of sections) {
    const name = section.name.trim();
    if (!includeOverview && name.toLowerCase() === "overview") continue;
    if (!section.lines.some((l) => l.trim())) continue;

    if (out.length > 0) out.push("");
    // Lightweight inline marker — not a separate UI section card
    if (name && name.toLowerCase() !== "tab" && name.toLowerCase() !== "overview") {
      out.push(`— ${name} —`);
    }
    for (const line of section.lines) {
      out.push(line);
    }
  }

  return out;
}
