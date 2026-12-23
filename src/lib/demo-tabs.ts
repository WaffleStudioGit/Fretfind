import { buildFormTabSection } from "./practice-tabs";
import type { SearchResult, TabDetail } from "./types";

/** Original FretFind practice sheets — not scraped; used as local demo/fallback. */
const DEMO: TabDetail[] = [
  {
    id: "demo-amazing-grace",
    title: "Amazing Grace (Practice)",
    artist: "Traditional",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "none",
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
          "",
          "e|------3----0---------|------2----0---------|------3----0---------|",
          "B|----0---0----1-------|----3---3----1-------|----0---0----1-------|",
          "G|--0-----------0------|--2-----------2------|--0-----------0------|",
          "D|---------------------|---------------------|---------------------|",
          "A|---------------------|---------------------|---------------------|",
          "E|---------------------|---------------------|---------------------|",
        ],
      },
      buildFormTabSection("Chorus", ["G", "C", "G", "D", "G", "Em", "D", "G"], {
        lyrics: [
          "Amazing grace, how sweet the sound",
          "That saved a wretch like me",
        ],
      }),
      {
        name: "Melody tab",
        lines: [
          "e|------3----0---------|------2----0---------|------3----0---------|",
          "B|----0---0----1-------|----3---3----1-------|----0---0----1-------|",
          "G|--0-----------0------|--2-----------2------|--0-----------0------|",
          "D|---------------------|---------------------|---------------------|",
          "A|---------------------|---------------------|---------------------|",
          "E|---------------------|---------------------|---------------------|",
          "",
          "e|------2----0---------|------3----0---------|------2----3----0----|",
          "B|----3---3----1-------|----0---0----1-------|----3---3----0-------|",
          "G|--2-----------2------|--0-----------0------|--2-----------0------|",
          "D|---------------------|---------------------|---------------------|",
          "A|---------------------|---------------------|---------------------|",
          "E|---------------------|---------------------|---------------------|",
        ],
      },
      {
        name: "Chord shapes",
        lines: [
          "   G           C           D           Em",
          "e|-3-----------0-----------2-----------0---|",
          "B|-0-----------1-----------3-----------0---|",
          "G|-0-----------0-----------2-----------0---|",
          "D|-0-----------2-----------0-----------2---|",
          "A|-2-----------3-----------x-----------2---|",
          "E|-3-----------x-----------x-----------0---|",
        ],
      },
    ],
    sample: true,
    attribution: "Original FretFind practice arrangement of a public-domain hymn.",
  },
  {
    id: "demo-scarborough",
    title: "Scarborough Fair (Practice)",
    artist: "Traditional",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "none",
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
      buildFormTabSection("Verse tab", ["Am", "G", "Am", "C", "Am", "Em", "Am"], {
        lyrics: ["Are you going to Scarborough Fair?"],
      }),
      {
        name: "Fingerstyle pattern",
        lines: [
          "   Am          G           Am",
          "e|-------0-----------3-----------0-----|",
          "B|-----1---1-------0---0-------1---1---|",
          "G|---2-------2---0-------0---2-------2-|",
          "D|-2-----------0-----------2-----------|",
          "A|-0-----------------------0-----------|",
          "E|-------------3-----------------------|",
          "",
          "   C           F           Am          G           Am",
          "e|-------0-----------1-----------0-----------3-----------0-----|",
          "B|-----1---1-------1---1-------1---1-------0---0-------1---1---|",
          "G|---0-------0---2-------2---2-------2---0-------0---2-------2-|",
          "D|-2-----------3-----------2-----------0-----------2-----------|",
          "A|-3-----------3-----------0-----------------------0-----------|",
          "E|-----------------1-------------------3-----------------------|",
        ],
      },
      buildFormTabSection("Refrain", ["Am", "G", "C", "F", "Am", "G", "Am"], {
        lyrics: ["She once was a true love of mine"],
      }),
    ],
    sample: true,
    attribution: "Original FretFind practice arrangement of a traditional ballad.",
  },
  {
    id: "demo-blues-a",
    title: "Twelve-Bar Blues in A",
    artist: "FretFind Practice",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "none",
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
      {
        name: "Turnaround",
        lines: [
          "e|----------------------|",
          "B|----------------------|",
          "G|----------------------|",
          "D|------2-0-------------|",
          "A|--0-2-----2-0---------|",
          "E|--------------3-0-0-0-|",
        ],
      },
      buildFormTabSection("Chorus 12-bar", ["A7", "A7", "D7", "A7", "E7", "D7", "A7", "E7"], {
        style: "strum",
      }),
    ],
    sample: true,
    attribution: "Original FretFind blues practice worksheet.",
  },
  {
    id: "demo-folk-g",
    title: "Campfire Progression in G",
    artist: "FretFind Practice",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "optional",
    suggestedCapo: 2,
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
        name: "Open shapes",
        lines: [
          "   G           Em          C           D",
          "e|-3-----------0-----------0-----------2---|",
          "B|-0-----------0-----------1-----------3---|",
          "G|-0-----------0-----------0-----------2---|",
          "D|-0-----------2-----------2-----------0---|",
          "A|-2-----------2-----------3-----------x---|",
          "E|-3-----------0-----------x-----------x---|",
        ],
      },
      buildFormTabSection("Verse", ["G", "Em", "C", "D", "G", "Em", "C", "D"]),
      buildFormTabSection("Chorus", ["C", "D", "G", "Em", "C", "D", "G", "G"]),
    ],
    sample: true,
    attribution: "Original FretFind beginner practice sheet.",
  },
  {
    id: "demo-ode-joy",
    title: "Ode to Joy (Melody Tab)",
    artist: "Beethoven (PD) / FretFind",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "none",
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
          "e|--0--0--1--3--|--3--1--0------|--0--0--1--3--|--3--1--0------|",
          "B|--------------|------------3--|--------------|------------3--|",
          "G|--------------|---------------|--------------|---------------|",
          "D|--------------|---------------|--------------|---------------|",
          "A|--------------|---------------|--------------|---------------|",
          "E|--------------|---------------|--------------|---------------|",
          "",
          "Chords under melody: C · G · Am · F · C · G · C",
        ],
      },
      {
        name: "Melody (continued)",
        lines: [
          "e|--1--1--0------|--0-----------|",
          "B|------------3--|----3--1--0---|",
          "G|---------------|--------------|",
          "D|---------------|--------------|",
          "A|---------------|--------------|",
          "E|---------------|--------------|",
        ],
      },
      buildFormTabSection("Chorus", ["C", "G", "Am", "F", "C", "G", "C", "C"]),
    ],
    sample: true,
    attribution: "Original FretFind melody tab of a public-domain theme.",
  },
  {
    id: "demo-em-chug",
    title: "Em Power-Chord Workout",
    artist: "FretFind Practice",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "none",
    tracks: [
      {
        name: "Rhythm Guitar",
        instrument: "Distortion Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 2,
      },
    ],
    chords: ["Em", "G", "D", "C"],
    sections: [
      {
        name: "Chug groove",
        lines: [
          "   Em                G         D         C",
          "e|---------------------------------------------|",
          "B|---------------------------------------------|",
          "G|--------------------------------------5-5----|",
          "D|-2-2---2-2---2-2---5-5---5-5---0-0---5-5----|",
          "A|-2-2---2-2---2-2---5-5---5-5---0-0---3-3----|",
          "E|-0-0---0-0---0-0---3-3---3-3-----------------|",
        ],
      },
      {
        name: "Single-note lead cue",
        lines: [
          "e|-----------------|-----------------|",
          "B|-----------------|-----------------|",
          "G|-----0-----0-----|-----0-----2-----|",
          "D|---2-----2-----2-|---0-----0-------|",
          "A|-2-----2-----2---|-0-----0---------|",
          "E|-----------------|-----------------|",
        ],
      },
      buildFormTabSection("Chorus", ["Em", "G", "D", "C", "Em", "G", "D", "C"], {
        style: "power",
      }),
    ],
    sample: true,
    attribution: "Original FretFind metal-rhythm practice worksheet.",
  },
  {
    id: "demo-long-vertical",
    title: "Long Form Practice (Vertical)",
    artist: "FretFind Practice",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "none",
    tracks: [
      {
        name: "Acoustic Guitar",
        instrument: "Acoustic Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 2,
      },
    ],
    chords: ["Am", "F", "C", "G", "Em", "Dm"],
    sections: [
      {
        name: "Verse",
        lines: [
          "   Am          F           C           G           Am          F           C           G",
          "e|-------0-----------1-----------0-----------3-----------0-----------1-----------0-----------3-----|",
          "B|-----1---1-------1---1-------1---1-------0---0-------1---1-------1---1-------1---1-------0---0---|",
          "G|---2-------2---2-------2---0-------0---0-------0---2-------2---2-------2---0-------0---0-------0-|",
          "D|-2-----------3-----------2-----------0-----------2-----------3-----------2-----------0-----------|",
          "A|-0-----------3-----------3-----------2-----------0-----------3-----------3-----------2-----------|",
          "E|-------------1-----------------------3-----------------------1-----------------------3-----------|",
        ],
      },
      {
        name: "Chorus",
        lines: [
          "   F           C           G           Am          F           C           G           Em",
          "e|-------1-----------0-----------3-----------0-----------1-----------0-----------3-----------0-----|",
          "B|-----1---1-------1---1-------0---0-------1---1-------1---1-------1---1-------0---0-------0---0---|",
          "G|---2-------2---0-------0---0-------0---2-------2---2-------2---0-------0---0-------0---0-------0-|",
          "D|-3-----------2-----------0-----------2-----------3-----------2-----------0-----------2-----------|",
          "A|-3-----------3-----------2-----------0-----------3-----------3-----------2-----------2-----------|",
          "E|-1-----------------------3-----------------------1-----------------------3-----------0-----------|",
        ],
      },
      {
        name: "Bridge",
        lines: [
          "   Dm          G           C           Am          Dm          E           Am",
          "e|-------1-----------3-----------0-----------0-----------1-----------0-----------0-------------|",
          "B|-----3---3-------0---0-------1---1-------1---1-------3---3-------0---0-------1---1-----------|",
          "G|---2-------2---0-------0---0-------0---2-------2---2-------2---1-------1---2-------2---------|",
          "D|-0-----------0-----------2-----------2-----------0-----------2-----------2-------------------|",
          "A|-------------2-----------3-----------0-----------------------2-----------0-------------------|",
          "E|-------------3-------------------------------------------------0-------------------------------|",
        ],
      },
    ],
    sample: true,
    attribution:
      "Original FretFind long-form practice sheet — Verse/Chorus/Bridge merge into one vertical play flow.",
  },
  {
    id: "demo-capo2-campfire",
    title: "Capo 2 Campfire Shapes",
    artist: "FretFind Practice",
    source: "demo",
    hasChords: true,
    hasPlayer: false,
    tabTypes: ["guitar", "chords"],
    capoUsage: "required",
    suggestedCapo: 2,
    tracks: [
      {
        name: "Acoustic Guitar",
        instrument: "Acoustic Guitar",
        tuning: [64, 59, 55, 50, 45, 40],
        difficulty: 1,
      },
    ],
    chords: ["G", "D", "Em", "C"],
    sections: [
      {
        name: "Overview",
        lines: [
          "Capo required at fret 2 — play open G shapes for A major color.",
          "Keep the capo on for the whole sheet so relative shapes stay easy.",
          "",
          "Progression (with capo 2): | G | D | Em | C |",
          "Sounding key: A · E · F#m · D",
        ],
      },
      {
        name: "Shapes (capo 2)",
        lines: [
          "   G           D           Em          C",
          "e|-3-----------2-----------0-----------0---|",
          "B|-0-----------3-----------0-----------1---|",
          "G|-0-----------2-----------0-----------0---|",
          "D|-0-----------0-----------2-----------2---|",
          "A|-2-----------x-----------2-----------3---|",
          "E|-3-----------x-----------0-----------x---|",
        ],
      },
      {
        name: "Strum",
        lines: [
          "Pattern: D  D U  U D U",
          "Count:   1  2 &  & 4 &",
          "",
          "Mute lightly on the & of 2 for a campfire bounce.",
        ],
      },
      buildFormTabSection("Verse", ["G", "D", "Em", "C", "G", "D", "Em", "C"]),
      buildFormTabSection("Chorus", ["C", "G", "D", "Em", "C", "G", "D", "G"]),
    ],
    sample: true,
    attribution:
      "Original FretFind capo-required practice sheet — open shapes with capo at fret 2.",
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
    capoUsage: tab.capoUsage ?? "none",
    sample: true,
  }));
}

export function getDemoTab(id: string): TabDetail | null {
  return DEMO.find((tab) => tab.id === id) ?? null;
}

export function allDemoTabs(): TabDetail[] {
  return DEMO;
}
