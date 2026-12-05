"use client";

import type { ReactNode } from "react";
import type { FontSize } from "./PracticeToolbar";
import type { SheetSection } from "@/lib/types";

const FONT_CLASS: Record<FontSize, string> = {
  sm: "text-[12px] md:text-[13px] leading-[1.5]",
  md: "text-[13px] md:text-[15px] leading-[1.55]",
  lg: "text-[15px] md:text-[17px] leading-[1.6]",
};

function isStaffLine(line: string): boolean {
  return /^[eBGDAE]\|/.test(line.trim());
}

function isChordCueLine(line: string): boolean {
  const t = line.trim();
  if (!t || isStaffLine(t)) return false;
  // Chord names / spacing above a staff (mostly letters, spaces, ·)
  return /^[\sA-G#bmajaugdimsussusadd0-9·.\-/]+$/i.test(t) && /[A-G]/.test(t);
}

function renderStaffChars(line: string) {
  const parts: ReactNode[] = [];
  let i = 0;
  while (i < line.length) {
    const ch = line[i];
    if (ch >= "0" && ch <= "9") {
      let j = i + 1;
      while (j < line.length && line[j] >= "0" && line[j] <= "9") j += 1;
      const num = line.slice(i, j);
      parts.push(
        <span key={`${i}-n`} className="tab-fret">
          {num}
        </span>,
      );
      i = j;
      continue;
    }
    if (ch === "|") {
      parts.push(
        <span key={`${i}-b`} className="tab-bar">
          |
        </span>,
      );
    } else if (ch === "-" || ch === "–") {
      parts.push(
        <span key={`${i}-d`} className="tab-dash">
          -
        </span>,
      );
    } else if (ch === "x" || ch === "X") {
      parts.push(
        <span key={`${i}-x`} className="tab-mute">
          x
        </span>,
      );
    } else if ("eBGDAE".includes(ch) && i === 0) {
      parts.push(
        <span key={`${i}-l`} className="tab-string">
          {ch}
        </span>,
      );
    } else {
      parts.push(
        <span key={`${i}-c`} className="tab-char">
          {ch}
        </span>,
      );
    }
    i += 1;
  }
  return parts;
}

type Props = {
  section: SheetSection;
  fontSize: FontSize;
};

export function TabStaff({ section, fontSize }: Props) {
  const preamble: string[] = [];
  const staff: string[] = [];
  const postamble: string[] = [];
  let seenStaff = false;

  for (const line of section.lines) {
    const trimmed = line.trim();
    if (isStaffLine(trimmed)) {
      seenStaff = true;
      staff.push(line);
      continue;
    }
    if (!seenStaff) {
      if (trimmed) preamble.push(line);
      continue;
    }
    if (trimmed) postamble.push(line);
  }

  if (staff.filter((l) => isStaffLine(l.trim())).length < 4) {
    return (
      <pre className={`tab-pre tab-pre-plain p-4 ${FONT_CLASS[fontSize]}`}>
        {section.lines.join("\n")}
      </pre>
    );
  }

  const cueLines = preamble.filter(isChordCueLine);
  const noteLines = preamble.filter((l) => !isChordCueLine(l));

  return (
    <div className="tab-sheet">
      {noteLines.length > 0 && (
        <div className="tab-notes border-b border-[var(--border)] px-3 py-2 text-xs text-[var(--fg-muted)] sm:px-4">
          {noteLines.map((l) => (
            <p key={l} className="leading-relaxed">
              {l}
            </p>
          ))}
        </div>
      )}
      {cueLines.length > 0 && (
        <div className="tab-cues border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--accent)_7%,transparent)] px-3 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wide text-[var(--yellow)] sm:px-4 md:text-sm">
          {cueLines.map((l) => (
            <div key={l} className="tab-cue-line whitespace-pre">
              {l}
            </div>
          ))}
        </div>
      )}
      <div className={`tab-staff-body px-2 py-3 sm:px-3 ${FONT_CLASS[fontSize]}`}>
        <pre className="tab-pre tab-pre-staff m-0 font-[family-name:var(--font-mono)] tracking-[0.04em] text-[var(--fg)]">
          {staff.map((line, idx) => (
            <div key={`${idx}-${line.slice(0, 8)}`} className="tab-staff-line whitespace-pre">
              {renderStaffChars(line)}
            </div>
          ))}
        </pre>
      </div>
      {postamble.length > 0 && (
        <p className="border-t border-[var(--border)] px-3 py-2 text-xs leading-relaxed text-[var(--fg-muted)] sm:px-4">
          {postamble.join(" ")}
        </p>
      )}
    </div>
  );
}
