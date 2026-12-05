"use client";

import type { ChordPosition } from "@/lib/types";
import { playChordSymbol } from "@/lib/audio/tones";

type Props = {
  symbol: string;
  position: ChordPosition;
  compact?: boolean;
  lefty?: boolean;
  playOnTap?: boolean;
};

export function ChordDiagram({
  symbol,
  position,
  compact = false,
  lefty = false,
  playOnTap = true,
}: Props) {
  const strings = 6;
  const fretsOnChord = 4;
  const width = compact ? 76 : 104;
  const height = compact ? 98 : 128;
  const padX = 16;
  const padY = 24;
  const gridW = width - padX * 2;
  const gridH = height - padY - 16;
  const stringGap = gridW / (strings - 1);
  const fretGap = gridH / fretsOnChord;

  const frets = lefty ? [...position.frets].reverse() : position.frets;
  const fingers = lefty ? [...position.fingers].reverse() : position.fingers;
  const base = position.baseFret || 1;
  const barres = position.barres || [];

  return (
    <button
      type="button"
      className="chord-card inline-flex flex-col items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 py-2 shadow-[var(--shadow-soft)] transition hover:border-[var(--accent)]"
      onClick={() => {
        if (playOnTap) playChordSymbol(symbol);
      }}
      title={playOnTap ? `Play ${symbol}` : symbol}
      aria-label={`${symbol} chord diagram${playOnTap ? ", tap to hear" : ""}`}
    >
      <div className="font-[family-name:var(--font-display)] text-sm font-bold tracking-wide text-[var(--fg)]">
        {symbol}
      </div>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-hidden
        className="pointer-events-none text-[var(--fg)]"
      >
        {base > 1 && (
          <text
            x={padX - 10}
            y={padY + fretGap * 0.65}
            fontSize="10"
            fontWeight="700"
            fill="var(--accent)"
          >
            {base}fr
          </text>
        )}
        <line
          x1={padX}
          y1={padY}
          x2={padX + gridW}
          y2={padY}
          stroke="currentColor"
          strokeWidth={base === 1 ? 5 : 1.75}
          strokeLinecap="round"
        />
        {Array.from({ length: fretsOnChord }).map((_, i) => (
          <line
            key={`fret-${i}`}
            x1={padX}
            y1={padY + fretGap * (i + 1)}
            x2={padX + gridW}
            y2={padY + fretGap * (i + 1)}
            stroke="currentColor"
            strokeWidth={1.15}
            opacity={0.55}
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
            strokeWidth={i === 0 || i === strings - 1 ? 1.4 : 1.1}
            opacity={0.9}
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
              x={x1 - 7}
              y={y - 6.5}
              width={x2 - x1 + 14}
              height={13}
              rx={6.5}
              fill="var(--accent)"
              opacity={0.95}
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
                fontSize="12"
                fontWeight="700"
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
                r={4.5}
                fill="none"
                stroke="var(--aqua)"
                strokeWidth={1.75}
              />
            );
          }
          const y = padY + fretGap * (fret - base + 0.5);
          const finger = fingers[stringIndex];
          return (
            <g key={`dot-${stringIndex}`}>
              <circle cx={x} cy={y} r={7.5} fill="var(--accent)" />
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
    </button>
  );
}
