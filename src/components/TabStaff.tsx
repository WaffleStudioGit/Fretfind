"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { FontSize } from "./PracticeToolbar";
import {
  estimateMonoColumns,
  isStaffLine,
  measureMonoColumns,
  partitionStaffBlocks,
  wrapStaffSystems,
} from "@/lib/tab-wrap";

const FONT_CLASS: Record<FontSize, string> = {
  sm: "text-[12px] md:text-[13px] leading-[1.5]",
  md: "text-[13px] md:text-[15px] leading-[1.55]",
  lg: "text-[15px] md:text-[17px] leading-[1.6]",
};

const FONT_PX: Record<FontSize, number> = {
  sm: 12.5,
  md: 14,
  lg: 16,
};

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
  /** Flat continuous line list (may contain many staff systems + markers). */
  lines: string[];
  fontSize: FontSize;
};

export function TabStaff({ lines, fontSize }: Props) {
  const staffCount = lines.filter((l) => isStaffLine(l.trim())).length;
  if (staffCount < 4) {
    return (
      <pre className={`tab-pre tab-pre-plain p-4 ${FONT_CLASS[fontSize]}`}>
        {lines.join("\n")}
      </pre>
    );
  }

  return <VerticalStaff lines={lines} fontSize={fontSize} />;
}

function VerticalStaff({
  lines,
  fontSize,
}: {
  lines: string[];
  fontSize: FontSize;
}) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(() =>
    estimateMonoColumns(320, FONT_PX[fontSize], 0.04),
  );

  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const update = () => {
      setCols(measureMonoColumns(el, FONT_PX[fontSize]));
    };
    update();

    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    return () => ro.disconnect();
  }, [fontSize]);

  const blocks = partitionStaffBlocks(lines);

  return (
    <div
      ref={measureRef}
      className={`tab-staff-body tab-staff-vertical px-2 py-3 sm:px-3 ${FONT_CLASS[fontSize]}`}
    >
      {blocks.map((block, blockIdx) => {
        const systems =
          block.staff.length >= 4
            ? wrapStaffSystems(block.staff, block.cues, cols)
            : block.staff.length > 0
              ? [{ cues: block.cues, staff: block.staff }]
              : [];

        return (
          <div key={`block-${blockIdx}`} className="tab-block">
            {block.lead.length > 0 && (
              <div className="tab-lead">
                {block.lead.map((l, i) => (
                  <p
                    key={`lead-${blockIdx}-${i}`}
                    className={
                      /^— .+ —$/.test(l.trim())
                        ? "tab-inline-marker"
                        : "tab-lead-line"
                    }
                  >
                    {l}
                  </p>
                ))}
              </div>
            )}

            {systems.map((system, sysIdx) => (
              <div key={`sys-${blockIdx}-${sysIdx}`} className="tab-system">
                {system.cues.length > 0 && (
                  <div className="tab-cues tab-cues-inline font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wide text-[var(--yellow)] md:text-sm">
                    {system.cues.map((l, i) => (
                      <div
                        key={`${blockIdx}-${sysIdx}-cue-${i}`}
                        className="tab-cue-line"
                      >
                        {l}
                      </div>
                    ))}
                  </div>
                )}
                <pre className="tab-pre tab-pre-staff m-0 font-[family-name:var(--font-mono)] tracking-[0.04em] text-[var(--fg)]">
                  {system.staff.map((line, idx) => (
                    <div
                      key={`${blockIdx}-${sysIdx}-${idx}-${line.slice(0, 8)}`}
                      className="tab-staff-line"
                    >
                      {renderStaffChars(line)}
                    </div>
                  ))}
                </pre>
              </div>
            ))}

            {/* Cues with no staff (shouldn't happen) */}
            {systems.length === 0 && block.cues.length > 0 && (
              <div className="tab-cues tab-cues-inline font-[family-name:var(--font-mono)] text-xs text-[var(--yellow)]">
                {block.cues.map((l, i) => (
                  <div key={`orphan-cue-${i}`} className="tab-cue-line">
                    {l}
                  </div>
                ))}
              </div>
            )}

            {block.trail.length > 0 && (
              <div className="tab-trail">
                {block.trail.map((l, i) => (
                  <p
                    key={`trail-${blockIdx}-${i}`}
                    className={
                      /^— .+ —$/.test(l.trim())
                        ? "tab-inline-marker"
                        : "tab-trail-line"
                    }
                  >
                    {l}
                  </p>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
