"use client";

import { useEffect, useRef, useState } from "react";
import type { FontSize } from "./PracticeToolbar";
import {
  playLinesToNoteSystems,
  wrapNoteTokens,
  type NoteToken,
} from "@/lib/tab-notes";

const FONT_CLASS: Record<FontSize, string> = {
  sm: "text-[13px] md:text-[14px]",
  md: "text-[14px] md:text-[16px]",
  lg: "text-[16px] md:text-[18px]",
};

const FONT_PX: Record<FontSize, number> = {
  sm: 13,
  md: 15,
  lg: 17,
};

type Props = {
  lines: string[];
  fontSize: FontSize;
  tuning?: number[];
  offset?: number;
};

function splitNoteBars(tokens: NoteToken[]): NoteToken[][] {
  const bars: NoteToken[][] = [];
  let row: NoteToken[] = [];
  for (const token of tokens) {
    if (token.kind === "rest") continue;
    if (token.kind === "bar") {
      if (row.length) bars.push(row);
      row = [];
      continue;
    }
    row.push(token);
  }
  if (row.length) bars.push(row);

  // Unbarred practice lines still need short, readable groups.
  const grouped: NoteToken[][] = [];
  for (const bar of bars) {
    if (bar.length <= 8) {
      grouped.push(bar);
      continue;
    }
    for (let i = 0; i < bar.length; i += 8) {
      grouped.push(bar.slice(i, i + 8));
    }
  }
  return grouped;
}

function TokenRow({ tokens }: { tokens: NoteToken[] }) {
  return (
    <div className="notes-token-row">
      {tokens.map((token, i) =>
        token.kind === "note" ? (
          <span
            key={`n-${i}`}
            className={`notes-name ${token.text.includes(" ") ? "is-chord" : ""}`}
          >
            {token.text.includes(" ")
              ? token.text.split(" ").map((name, nameIdx) => (
                  <span key={`${name}-${nameIdx}`}>{name}</span>
                ))
              : token.text}
          </span>
        ) : null,
      )}
    </div>
  );
}

export function NotesSheet({ lines, fontSize, tuning, offset = 0 }: Props) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(36);

  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth - 24;
      const charW = FONT_PX[fontSize] * 0.62;
      setCols(Math.max(14, Math.floor(width / charW)));
    };
    update();
    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    return () => ro.disconnect();
  }, [fontSize]);

  const systems = playLinesToNoteSystems(lines, { tuning, offset });

  if (systems.length === 0) {
    return (
      <p className="px-4 py-6 text-sm text-[var(--fg-dim)]">
        No notes or lyrics on this sheet yet.
      </p>
    );
  }

  return (
    <div
      ref={measureRef}
      className={`notes-sheet px-3 py-3 sm:px-4 ${FONT_CLASS[fontSize]}`}
    >
      {systems.map((system, idx) => {
        const bars = splitNoteBars(system.tokens);
        const barsBefore = systems
          .slice(0, idx)
          .reduce((sum, prev) => sum + splitNoteBars(prev.tokens).length, 0);
        return (
          <div key={`notes-sys-${idx}`} className="notes-system">
            {system.lyrics.map((line, i) => (
              <p key={`ly-${idx}-${i}`} className="notes-lyric">
                {line.trim()}
              </p>
            ))}
            {system.chords.length > 0 && system.lyrics.length === 0 && (
              <p className="notes-chords">{system.chords.join("   ")}</p>
            )}
            {bars.map((bar, barIdx) => (
              <div key={`bar-${idx}-${barIdx}`} className="notes-bar-block">
                <span className="notes-bar-index" aria-hidden="true">
                  {barsBefore + barIdx + 1}
                </span>
                <div className="notes-bar-rows">
                  {wrapNoteTokens(bar, cols).map((row, rIdx) => (
                    <TokenRow key={`row-${idx}-${barIdx}-${rIdx}`} tokens={row} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
