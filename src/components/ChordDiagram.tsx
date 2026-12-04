"use client";

import type { ChordPosition } from "@/lib/types";

type Props = {
  symbol: string;
  position: ChordPosition;
  compact?: boolean;
};

export function ChordDiagram({ symbol, position, compact = false }: Props) {
  const strings = 6;
  const fretsOnChord = 4;
  const width = compact ? 72 : 96;
  const height = compact ? 92 : 120;
  const padX = 14;
  const padY = 22;
  const gridW = width - padX * 2;
  const gridH = height - padY - 14;
  const stringGap = gridW / (strings - 1);
  const fretGap = gridH / fretsOnChord;

  const frets = position.frets;
  const fingers = position.fingers;
  const base = position.baseFret || 1;
  const barres = position.barres || [];

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div className="text-sm font-semibold text-[var(--fg)]">{symbol}</div>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${symbol} chord diagram`}
        className="text-[var(--fg)]"
      >
        {base > 1 && (
          <text x={4} y={padY + fretGap * 0.7} fontSize="10" fill="var(--fg-dim)">
            {base}
          </text>
        )}
        {/* nut or top line */}
        <line
          x1={padX}
          y1={padY}
          x2={padX + gridW}
          y2={padY}
          stroke="currentColor"
          strokeWidth={base === 1 ? 4 : 1.5}
        />
        {Array.from({ length: fretsOnChord }).map((_, i) => (
          <line
            key={`fret-${i}`}
            x1={padX}
            y1={padY + fretGap * (i + 1)}
            x2={padX + gridW}
            y2={padY + fretGap * (i + 1)}
            stroke="currentColor"
            strokeWidth={1}
            opacity={0.7}
          />
        ))}
        {Array.from({ length: strings }).map((_, i) => (
          <line
            key={`str-${i}`}
            x1={padX + stringGap * i}
            y1={padY}
            x2={padX + stringGap * i}
            y2={padY + gridH}
            stroke="currentColor"
            strokeWidth={1}
            opacity={0.85}
          />
        ))}

        {barres.map((barreFret) => {
          const y = padY + fretGap * (barreFret - base + 0.5);
          const pressed = frets
            .map((f, idx) => ({ f, idx }))
            .filter(({ f }) => f === barreFret);
          if (pressed.length < 2) return null;
          const x1 = padX + stringGap * Math.min(...pressed.map((p) => p.idx));
          const x2 = padX + stringGap * Math.max(...pressed.map((p) => p.idx));
          return (
            <rect
              key={`barre-${barreFret}`}
              x={x1 - 6}
              y={y - 6}
              width={x2 - x1 + 12}
              height={12}
              rx={6}
              fill="var(--accent)"
            />
          );
        })}

        {frets.map((fret, stringIndex) => {
          const x = padX + stringGap * stringIndex;
          if (fret === -1) {
            return (
              <text
                key={`mute-${stringIndex}`}
                x={x}
                y={padY - 8}
                textAnchor="middle"
                fontSize="11"
                fill="var(--red)"
              >
                ×
              </text>
            );
          }
          if (fret === 0) {
            return (
              <circle
                key={`open-${stringIndex}`}
                cx={x}
                cy={padY - 9}
                r={4}
                fill="none"
                stroke="var(--aqua)"
                strokeWidth={1.5}
              />
            );
          }
          const y = padY + fretGap * (fret - base + 0.5);
          const finger = fingers[stringIndex];
          return (
            <g key={`dot-${stringIndex}`}>
              <circle cx={x} cy={y} r={7} fill="var(--accent)" />
              {finger > 0 && (
                <text
                  x={x}
                  y={y + 3.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="var(--control-fg)"
                >
                  {finger}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
