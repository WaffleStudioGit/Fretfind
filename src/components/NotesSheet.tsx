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

function TokenRow({ tokens }: { tokens: NoteToken[] }) {
  return (
    <div className="notes-token-row">
      {tokens.map((token, i) => {
        if (token.kind === "bar") {
          return (
            <span key={`b-${i}`} className="notes-bar">
              |
            </span>
          );
        }
        if (token.kind === "rest") {
          return (
            <span key={`r-${i}`} className="notes-rest">
              ·
            </span>
          );
        }
        return (
          <span key={`n-${i}`} className="notes-name">
            {token.text}
          </span>
        );
      })}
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
        const rows = wrapNoteTokens(system.tokens, cols);
        return (
          <div key={`notes-sys-${idx}`} className="notes-system">
            {system.lyrics.map((line, i) => (
              <p key={`ly-${idx}-${i}`} className="notes-lyric">
                {line.trim()}
              </p>
            ))}
            {system.chords.length > 0 && system.lyrics.length === 0 && (
              <p className="notes-chords">{system.chords.join("  ")}</p>
            )}
            {rows.map((row, rIdx) => (
              <TokenRow key={`row-${idx}-${rIdx}`} tokens={row} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
