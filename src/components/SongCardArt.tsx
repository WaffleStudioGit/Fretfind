import { tabArtForSong } from "@/lib/tab-art";

type Props = {
  songId: string;
  title?: string;
};

const STRINGS = ["e", "B", "G", "D", "A", "E"] as const;

export function SongCardArt({ songId, title = "" }: Props) {
  const art = tabArtForSong(songId, title);
  const width = 220;
  const height = 92;
  const tabTop = 10;
  const tabLeft = 16;
  const colW = 16;
  const rowH = 8.2;
  const neckX = 168;
  const neckY = 14;
  const neckW = 42;
  const neckH = 64;

  return (
    <div className="song-card-art" aria-hidden="true">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        role="presentation"
      >
        <rect x="0" y="0" width={width} height={height} className="song-card-art-bg" />
        {STRINGS.map((label, i) => {
          const y = tabTop + 8 + i * rowH;
          return (
            <g key={label}>
              <text x="6" y={y + 2.4} className="song-card-art-label">
                {label}
              </text>
              <line
                x1={tabLeft}
                y1={y}
                x2={tabLeft + 3 * (4 * colW + 8)}
                y2={y}
                className="song-card-art-string"
              />
            </g>
          );
        })}
        {art.bars.map((bar, barIdx) => {
          const originX = tabLeft + barIdx * (4 * colW + 8);
          return (
            <g key={`bar-${barIdx}`}>
              <line
                x1={originX}
                y1={tabTop + 6}
                x2={originX}
                y2={tabTop + 8 + 5 * rowH}
                className="song-card-art-bar"
              />
              {bar.map((staff, sIdx) =>
                staff.split("-").map((cell, colIdx) => {
                  if (cell === "-") return null;
                  const x = originX + 6 + colIdx * colW;
                  const y = tabTop + 11 + sIdx * rowH;
                  return (
                    <text
                      key={`${barIdx}-${sIdx}-${colIdx}`}
                      x={x}
                      y={y}
                      className={cell === "x" ? "song-card-art-mute" : "song-card-art-fret"}
                    >
                      {cell}
                    </text>
                  );
                }),
              )}
            </g>
          );
        })}
        <line
          x1={tabLeft + 3 * (4 * colW + 8)}
          y1={tabTop + 6}
          x2={tabLeft + 3 * (4 * colW + 8)}
          y2={tabTop + 8 + 5 * rowH}
          className="song-card-art-bar"
        />

        <rect
          x={neckX}
          y={neckY}
          width={neckW}
          height={neckH}
          rx="2"
          className="song-card-art-neck"
        />
        {art.nut && (
          <rect x={neckX} y={neckY} width="3.2" height={neckH} className="song-card-art-nut" />
        )}
        {[0, 1, 2, 3, 4].map((fret) => (
          <line
            key={`fret-${fret}`}
            x1={neckX + 3}
            y1={neckY + 4 + fret * 14}
            x2={neckX + neckW - 3}
            y2={neckY + 4 + fret * 14}
            className="song-card-art-fretwire"
          />
        ))}
        {[0, 1, 2, 3, 4, 5].map((s) => (
          <line
            key={`nstr-${s}`}
            x1={neckX + 6 + s * 6}
            y1={neckY + 3}
            x2={neckX + 6 + s * 6}
            y2={neckY + neckH - 3}
            className="song-card-art-nstring"
          />
        ))}
        {art.dots.map((dot) => (
          <circle
            key={`${dot.string}-${dot.fret}`}
            cx={neckX + 6 + dot.string * 6}
            cy={neckY + 4 + (dot.fret - 0.5) * 14}
            r="2.4"
            className="song-card-art-dot"
          />
        ))}
      </svg>
    </div>
  );
}
