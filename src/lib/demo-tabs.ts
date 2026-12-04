import type { SearchResult, TabDetail } from "./types";

/** Original Fretfind practice sheets — not scraped; used as local demo/fallback. */
const DEMO: TabDetail[] = [
  {
    id: "demo-amazing-grace",
    title: "Amazing Grace (Practice)",
    artist: "Traditional",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    tracks: [
      {
        name: "Acoustic Guitar",
        instrument: "Acoustic Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 1,
      },
    ],
    chords: ["G", "C", "D", "Em"],
    sections: [
      {
        name: "Verse",
        lines: [
          "G                C            G",
          "Amazing grace, how sweet the sound",
          "                 D",
          "That saved a wretch like me",
          "G                 C          G",
          "I once was lost, but now am found",
          "        Em     D      G",
          "Was blind, but now I see",
        ],
      },
      {
        name: "Simple tab (melody cue)",
        lines: [
          "e|------3----0---------|------2----0---------|",
          "B|----0---0----1-------|----3---3----1-------|",
          "G|--0-----------0------|--2-----------2------|",
          "D|---------------------|---------------------|",
          "A|---------------------|---------------------|",
          "E|---------------------|---------------------|",
        ],
      },
    ],
    sample: true,
    attribution: "Original Fretfind practice arrangement of a public-domain hymn.",
  },
  {
    id: "demo-scarborough",
    title: "Scarborough Fair (Practice)",
    artist: "Traditional",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    tracks: [
      {
        name: "Fingerstyle Guitar",
        instrument: "Acoustic Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 2,
      },
    ],
    chords: ["Am", "G", "C", "Em", "F"],
    sections: [
      {
        name: "Verse",
        lines: [
          "Am            G           Am",
          "Are you going to Scarborough Fair?",
          "C         Am        Em        Am",
          "Parsley, sage, rosemary, and thyme",
          "Am              G            C       F",
          "Remember me to one who lives there",
          "Am         G          Am",
          "She once was a true love of mine",
        ],
      },
    ],
    sample: true,
    attribution: "Original Fretfind practice arrangement of a traditional ballad.",
  },
  {
    id: "demo-blues-a",
    title: "Twelve-Bar Blues in A",
    artist: "Fretfind Practice",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    tracks: [
      {
        name: "Electric Guitar",
        instrument: "Electric Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 2,
      },
    ],
    chords: ["A7", "D7", "E7"],
    sections: [
      {
        name: "Form (12 bars)",
        lines: [
          "| A7 | A7 | A7 | A7 |",
          "| D7 | D7 | A7 | A7 |",
          "| E7 | D7 | A7 | E7 |",
        ],
      },
      {
        name: "Shuffle riff",
        lines: [
          "e|-----------------|-----------------|",
          "B|-----------------|-----------------|",
          "G|-----------------|-----------------|",
          "D|-----------------|-----------------|",
          "A|--0-2-0-2-0-2-0-2-|--0-2-0-2-0-2-0-2-|",
          "E|-----------------|-----------------|",
        ],
      },
    ],
    sample: true,
    attribution: "Original Fretfind blues practice worksheet.",
  },
  {
    id: "demo-folk-g",
    title: "Campfire Progression in G",
    artist: "Fretfind Practice",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    tracks: [
      {
        name: "Acoustic Guitar",
        instrument: "Acoustic Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 1,
      },
    ],
    chords: ["G", "Em", "C", "D"],
    sections: [
      {
        name: "Progression",
        lines: [
          "| G  | Em | C  | D  |  (I–vi–IV–V)",
          "",
          "Strum: D D U U D U   (↓ ↓ ↑ ↑ ↓ ↑)",
          "Capo optional at fret 2 for A major color.",
        ],
      },
      {
        name: "Open G shapes",
        lines: [
          "G:  320033     Em: 022000",
          "C:  x32010     D:  xx0232",
        ],
      },
    ],
    sample: true,
    attribution: "Original Fretfind beginner practice sheet.",
  },
  {
    id: "demo-ode-joy",
    title: "Ode to Joy (Melody Tab)",
    artist: "Beethoven (PD) / Fretfind",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    tracks: [
      {
        name: "Melody Guitar",
        instrument: "Acoustic Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 1,
      },
    ],
    chords: ["C", "G", "Am", "F"],
    sections: [
      {
        name: "Melody",
        lines: [
          "e|--0--0--1--3--|--3--1--0------|",
          "B|--------------|------------3--|",
          "G|--------------|---------------|",
          "D|--------------|---------------|",
          "A|--------------|---------------|",
          "E|--------------|---------------|",
          "",
          "Chords under melody: C · G · Am · F · C · G · C",
        ],
      },
    ],
    sample: true,
    attribution: "Original Fretfind melody tab of a public-domain theme.",
  },
  {
    id: "demo-bass-groove-e",
    title: "Root-Fifth Groove in E",
    artist: "Fretfind Bass Practice",
    source: "demo",
    hasChords: false,
    hasPlayer: false,
    tabTypes: ["bass"],
    tracks: [
      {
        name: "Electric Bass",
        instrument: "Electric Bass (finger)",
        tuning: [43, 38, 33, 28],
        difficulty: 1,
      },
    ],
    chords: ["E", "A", "B"],
    sections: [
      {
        name: "Groove",
        lines: [
          "| E | E | A | A | B | A | E | B |",
          "",
          "G|-----------------|-----------------|",
          "D|-----------------|-----------------|",
          "A|----------7-7-7-7-|----------5-5-5-5-|",
          "E|--0-0-0-0---------|--5-5-5-5---------|",
        ],
      },
    ],
    sample: true,
    attribution: "Original Fretfind bass practice groove.",
  },
];

export function listDemoResults(query = ""): SearchResult[] {
  const q = query.trim().toLowerCase();
  return DEMO.filter((tab) => {
    if (!q) return true;
    return (
      tab.title.toLowerCase().includes(q) ||
      tab.artist.toLowerCase().includes(q) ||
      tab.chords.some((c) => c.toLowerCase().includes(q))
    );
  }).map((tab) => ({
    id: tab.id,
    title: tab.title,
    artist: tab.artist,
    hasChords: tab.hasChords,
    hasPlayer: tab.hasPlayer,
    tabTypes: tab.tabTypes,
    source: "demo" as const,
    difficulty: tab.tracks[0]?.difficulty ?? null,
    sample: true,
  }));
}

export function getDemoTab(id: string): TabDetail | null {
  return DEMO.find((tab) => tab.id === id) ?? null;
}

export function allDemoTabs(): TabDetail[] {
  return DEMO;
}
