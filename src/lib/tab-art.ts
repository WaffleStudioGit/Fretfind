/** Deterministic guitar/tab thumbnail data for song-list cards. */

export type TabArtDot = {
  string: number;
  fret: number;
};

export type TabArtModel = {
  bars: string[][];
  dots: TabArtDot[];
  nut: boolean;
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextRand(state: { n: number }): number {
  state.n = Math.imul(state.n ^ (state.n >>> 15), 2246822519);
  state.n = Math.imul(state.n ^ (state.n >>> 13), 3266489917);
  return (state.n >>> 0) / 4294967296;
}

const OPEN_FRETS = [0, 1, 2, 3, 5, 7];

/** Mini 6-string tab + fretboard dots derived from song id/title. */
export function tabArtForSong(id: string, title = ""): TabArtModel {
  const state = { n: hashSeed(`${id}::${title}`) || 1 };
  const bars: string[][] = [];
  for (let bar = 0; bar < 3; bar += 1) {
    const strings: string[] = [];
    for (let s = 0; s < 6; s += 1) {
      const cells: string[] = [];
      for (let col = 0; col < 4; col += 1) {
        const roll = nextRand(state);
        if (roll < 0.42) cells.push("-");
        else if (roll < 0.5) cells.push("x");
        else cells.push(String(OPEN_FRETS[Math.floor(nextRand(state) * OPEN_FRETS.length)]));
      }
      strings.push(cells.join("-"));
    }
    bars.push(strings);
  }

  const dots: TabArtDot[] = [];
  const used = new Set<string>();
  while (dots.length < 4) {
    const string = Math.floor(nextRand(state) * 6);
    const fret = 1 + Math.floor(nextRand(state) * 4);
    const key = `${string}:${fret}`;
    if (used.has(key)) continue;
    used.add(key);
    dots.push({ string, fret });
  }

  return { bars, dots, nut: nextRand(state) > 0.35 };
}
