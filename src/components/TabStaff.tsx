"use client";

import { useEffect, useRef, useState } from "react";
import type { FontSize } from "./PracticeToolbar";
import { parseDrawnStaff } from "@/lib/tab-draw";
import {
  estimateMonoColumns,
  isChordCueLine,
  isStaffLine,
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

function measureDrawnTabColumns(container: HTMLElement, fontSizePx: number): number {
  const cs = getComputedStyle(container);
  const padX =
    (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const width = container.clientWidth - padX;
  if (width <= 0) return estimateMonoColumns(320, fontSizePx, 0);

  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:absolute;visibility:hidden;white-space:pre;pointer-events:none;left:0;top:0;font-family:var(--font-mono),ui-monospace,monospace;";
  probe.style.fontSize = `${fontSizePx}px`;
  probe.textContent = "0123456789ABCDEFGHIJ";
  container.appendChild(probe);
  const probeWidth = probe.getBoundingClientRect().width;
  container.removeChild(probe);

  const charW = probeWidth > 0 ? probeWidth / 20 : fontSizePx * 0.62;
  // String label + nut, then one column of slack so the last fret stays inside.
  return Math.max(12, Math.floor((width - charW * 2.4) / charW) - 1);
}

function leadLineClass(line: string): string {
  const t = line.trim();
  if (isChordCueLine(t)) return "tab-lead-line is-chord";
  if (/[a-z]/i.test(t) && /\s/.test(t)) return "tab-lead-line is-lyric";
  return "tab-lead-line";
}

function leadLineText(line: string): string {
  return isChordCueLine(line) ? line.replace(/\s+$/, "") : line.trim();
}

function RealTabSystem({ staff, cues }: { staff: string[]; cues: string[] }) {
  const drawn = parseDrawnStaff(staff);
  if (!drawn) {
    return (
      <pre className="tab-pre tab-pre-staff m-0 font-[family-name:var(--font-mono)] text-[var(--fg)]">
        {staff.join("\n")}
      </pre>
    );
  }

  const widthCh = Math.max(drawn.cols, 8);

  return (
    <div className="real-tab" role="img" aria-label="Guitar tablature">
      {cues.length > 0 && (
        <div
          className="real-tab-cues font-[family-name:var(--font-mono)]"
        >
          {cues.map((cue, i) => (
            <div key={`cue-${i}`} className="real-tab-cue">
              {cue}
            </div>
          ))}
        </div>
      )}
      <div className="real-tab-staff font-[family-name:var(--font-mono)]">
        {drawn.labels.slice(0, drawn.marks.length).map((label, stringIdx) => (
          <div key={`str-${stringIdx}`} className="real-tab-row">
            <span className="real-tab-label">{label}</span>
            <span className="real-tab-nut" aria-hidden="true">
              |
            </span>
            <div
              className="real-tab-line"
              style={{ minWidth: `${widthCh}ch` }}
            >
              {drawn.bars.map((bar) => (
                <span
                  key={`bar-${stringIdx}-${bar}`}
                  className="real-tab-bar"
                  style={{ left: `${bar}ch` }}
                  aria-hidden="true"
                />
              ))}
              {drawn.marks[stringIdx]?.map((mark, i) => (
                <span
                  key={`fret-${stringIdx}-${i}`}
                  className={`real-tab-fret ${mark.text === "x" ? "is-mute" : ""}`}
                  style={{
                    left: `${mark.col}ch`,
                    width: `${mark.width}ch`,
                  }}
                >
                  {mark.text}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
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
    estimateMonoColumns(320, FONT_PX[fontSize], 0),
  );

  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const update = () => {
      setCols(measureDrawnTabColumns(el, FONT_PX[fontSize]));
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
                {block.lead
                  .filter((l) => !/^— .+ —$/.test(l.trim()))
                  .map((l, i) => (
                    <p key={`lead-${blockIdx}-${i}`} className={leadLineClass(l)}>
                      {leadLineText(l)}
                    </p>
                  ))}
              </div>
            )}

            {systems.map((system, sysIdx) => (
              <div key={`sys-${blockIdx}-${sysIdx}`} className="tab-system">
                {system.staff.length >= 4 ? (
                  <RealTabSystem staff={system.staff} cues={system.cues} />
                ) : (
                  <>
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
                      {system.staff.join("\n")}
                    </pre>
                  </>
                )}
              </div>
            ))}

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
                {block.trail
                  .filter((l) => !/^— .+ —$/.test(l.trim()))
                  .map((l, i) => (
                    <p key={`trail-${blockIdx}-${i}`} className={leadLineClass(l)}>
                      {leadLineText(l)}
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
