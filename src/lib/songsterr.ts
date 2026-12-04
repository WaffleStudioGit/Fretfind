import type { SearchResult, SongTrack, TabDetail } from "./types";
import { getDemoTab, listDemoResults } from "./demo-tabs";
import {
  classifyInstrument,
  isGuitarOrBassTrack,
  parseInstrumentFilter,
  songHasGuitarOrBass,
  type InstrumentFilter,
} from "./instruments";

const SONGSTERR_SEARCH = "https://www.songsterr.com/api/songs";
const SONGSTERR_SONG = "https://www.songsterr.com/api/song";
const UA =
  "Fretfind/1.0 (+https://github.com/WaffleStudioGit/Fretfind; non-commercial practice client)";

type SongsterrTrack = {
  name?: string;
  instrument?: string;
  tuning?: number[];
  difficulty?: number;
  views?: number;
  hash?: string;
};

type SongsterrSong = {
  songId: number;
  artist: string;
  title: string;
  hasChords?: boolean;
  hasPlayer?: boolean;
  tracks?: SongsterrTrack[];
};

function midiToNote(midi: number): string {
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return names[((midi % 12) + 12) % 12] ?? "?";
}

export function formatTuning(tuning: number[]): string {
  if (!tuning?.length) return "Standard";
  // Songsterr tunings are high-to-low MIDI; display low-to-high.
  const notes = [...tuning].reverse().map(midiToNote);
  const guitarStd = ["E", "A", "D", "G", "B", "E"];
  const bassStd = ["E", "A", "D", "G"];
  if (notes.join() === guitarStd.join()) return "Standard guitar (E A D G B E)";
  if (notes.join() === bassStd.join()) return "Standard bass (E A D G)";
  return notes.join(" ");
}

function guitarBassTracks(tracks: SongsterrTrack[] | undefined): SongsterrTrack[] {
  return (tracks ?? []).filter((t) => isGuitarOrBassTrack(t.instrument));
}

function mapTracks(tracks: SongsterrTrack[] | undefined): SongTrack[] {
  return guitarBassTracks(tracks).map((t) => ({
    name: t.name ?? t.instrument ?? "Track",
    instrument: t.instrument ?? "Guitar",
    tuning: t.tuning ?? [64, 59, 55, 50, 45, 40],
    difficulty: t.difficulty ?? null,
    views: t.views,
    hash: t.hash,
  }));
}

function inferTabTypes(song: SongsterrSong): string[] {
  const types: string[] = [];
  const kinds = new Set(
    guitarBassTracks(song.tracks).map((t) => classifyInstrument(t.instrument)),
  );
  if (kinds.has("guitar")) types.push("guitar");
  if (kinds.has("bass")) types.push("bass");
  if (song.hasChords) types.push("chords");
  if (types.length === 0) types.push("guitar");
  return types;
}

function primaryTrack(song: SongsterrSong): SongsterrTrack | undefined {
  const tracks = guitarBassTracks(song.tracks);
  return (
    tracks.find((t) => classifyInstrument(t.instrument) === "guitar") ??
    tracks.find((t) => classifyInstrument(t.instrument) === "bass") ??
    tracks[0]
  );
}

function practiceChordsFor(title: string, artist: string): string[] {
  const blob = `${title} ${artist}`.toLowerCase();
  if (blob.includes("blues")) return ["A7", "D7", "E7"];
  if (blob.includes("folk") || blob.includes("acoustic")) return ["G", "C", "D", "Em"];
  if (blob.includes("metal") || blob.includes("sandman") || blob.includes("metallica"))
    return ["Em", "G", "D", "C", "Am"];
  return ["G", "D", "Em", "C", "Am", "F"];
}

function practiceSections(song: SongsterrSong, chords: string[]): TabDetail["sections"] {
  const track = primaryTrack(song);
  const kind = classifyInstrument(track?.instrument) ?? "guitar";
  const tuning = formatTuning(
    track?.tuning ??
      (kind === "bass" ? [43, 38, 33, 28] : [64, 59, 55, 50, 45, 40]),
  );
  const chordLine = chords.join("  ·  ");
  const canvas =
    kind === "bass"
      ? [
          "Blank tab canvas (standard 4-string bass):",
          "G|------------------------------------------------|",
          "D|------------------------------------------------|",
          "A|------------------------------------------------|",
          "E|------------------------------------------------|",
        ]
      : [
          "Blank tab canvas (standard 6-string guitar):",
          "e|------------------------------------------------|",
          "B|------------------------------------------------|",
          "G|------------------------------------------------|",
          "D|------------------------------------------------|",
          "A|------------------------------------------------|",
          "E|------------------------------------------------|",
        ];

  return [
    {
      name: "Practice chord map",
      lines: [
        `Instrument focus: ${kind}`,
        `Key focus chords: ${chordLine}`,
        "",
        "This is a Fretfind practice sheet built from public Songsterr metadata",
        "(title, artist, guitar/bass tracks, tunings) — not a scraped transcription.",
        "Fretfind is guitar + bass only; other instruments are omitted.",
        "",
        `Suggested loop: | ${chords[0] ?? "G"} | ${chords[1] ?? "D"} | ${chords[2] ?? "Em"} | ${chords[3] ?? "C"} |`,
      ],
    },
    {
      name: "Track notes",
      lines: [
        `Primary track: ${track?.name ?? (kind === "bass" ? "Bass" : "Guitar")}`,
        `Tuning: ${tuning}`,
        track?.difficulty != null ? `Difficulty (Songsterr): ${track.difficulty}` : "",
        "",
        ...canvas,
      ].filter(Boolean),
    },
  ];
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function forceMock(): boolean {
  return process.env.FRETFIND_FORCE_MOCK === "1";
}

function applyFilter(
  results: SearchResult[],
  filter: InstrumentFilter,
): SearchResult[] {
  if (filter === "all") return results;
  if (filter === "demo") {
    return results.filter((r) => r.source === "demo" || r.sample);
  }
  if (filter === "chords") {
    return results.filter((r) => r.tabTypes.includes("chords") || r.hasChords);
  }
  if (filter === "guitar") {
    return results.filter((r) => r.tabTypes.includes("guitar"));
  }
  if (filter === "bass") {
    return results.filter((r) => r.tabTypes.includes("bass"));
  }
  return results;
}

export async function searchTabs(
  query: string,
  filterRaw: string | undefined = "all",
): Promise<{
  results: SearchResult[];
  mode: "live" | "demo";
  filter: InstrumentFilter;
  notice?: string;
}> {
  const q = query.trim();
  const filter = parseInstrumentFilter(filterRaw);
  const demo = listDemoResults(q).map((r) => ({
    ...r,
    tabTypes: r.tabTypes.includes("guitar")
      ? r.tabTypes
      : ["guitar", ...r.tabTypes.filter((t) => t !== "tabs")],
  }));

  if (!q) {
    return {
      results: applyFilter(demo, filter),
      mode: "demo",
      filter,
      notice:
        "Guitar & bass only. Try a song or artist — sample practice sheets show until you search.",
    };
  }

  if (forceMock()) {
    return {
      results: applyFilter(demo, filter),
      mode: "demo",
      filter,
      notice: "Demo mode (FRETFIND_FORCE_MOCK). Showing Fretfind guitar/bass practice sheets only.",
    };
  }

  const url = `${SONGSTERR_SEARCH}?pattern=${encodeURIComponent(q)}&size=40`;
  const data = await fetchJson<SongsterrSong[]>(url);

  if (!data || !Array.isArray(data)) {
    return {
      results: applyFilter(demo, filter),
      mode: "demo",
      filter,
      notice:
        "Songsterr search was unavailable — showing Fretfind sample guitar/bass sheets instead.",
    };
  }

  const live: SearchResult[] = data
    .filter((song) => songHasGuitarOrBass(song.tracks))
    .map((song) => {
      const gb = guitarBassTracks(song.tracks);
      return {
        id: String(song.songId),
        title: song.title,
        artist: song.artist,
        hasChords: Boolean(song.hasChords),
        hasPlayer: Boolean(song.hasPlayer),
        tabTypes: inferTabTypes(song),
        source: "songsterr" as const,
        difficulty: gb.find((t) => t.difficulty != null)?.difficulty ?? null,
        sample: false,
      };
    });

  const merged = [...demo, ...live];
  return {
    results: applyFilter(merged, filter),
    mode: "live",
    filter,
    notice:
      "Guitar & bass results from Songsterr’s public song API, plus Fretfind practice sheets.",
  };
}

export async function getTab(id: string): Promise<TabDetail | null> {
  const demo = getDemoTab(id);
  if (demo) {
    return {
      ...demo,
      tabTypes: demo.tabTypes.includes("guitar")
        ? demo.tabTypes
        : ["guitar", ...demo.tabTypes.filter((t) => t !== "tabs")],
      tracks: demo.tracks.filter((t) => isGuitarOrBassTrack(t.instrument)),
    };
  }

  if (forceMock()) return null;

  const song = await fetchJson<SongsterrSong>(
    `${SONGSTERR_SONG}/${encodeURIComponent(id)}`,
  );
  if (!song || !song.songId) return null;
  if (!songHasGuitarOrBass(song.tracks)) return null;

  const chords = practiceChordsFor(song.title, song.artist);
  const tracks = mapTracks(song.tracks);
  const slugArtist = song.artist.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const slugTitle = song.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return {
    id: String(song.songId),
    title: song.title,
    artist: song.artist,
    source: "songsterr",
    hasChords: Boolean(song.hasChords),
    hasPlayer: Boolean(song.hasPlayer),
    tabTypes: inferTabTypes(song),
    tracks,
    chords,
    sections: practiceSections(song, chords),
    sample: false,
    attribution:
      "Metadata via Songsterr public JSON API (guitar/bass tracks only). Practice sheet authored by Fretfind.",
    songsterrUrl: `https://www.songsterr.com/a/wsa/${slugArtist}-${slugTitle}-tab-s${song.songId}`,
  };
}
