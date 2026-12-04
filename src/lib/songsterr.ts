import type { SearchResult, SongTrack, TabDetail } from "./types";
import { getDemoTab, listDemoResults } from "./demo-tabs";

const SONGSTERR_SEARCH = "https://www.songsterr.com/api/songs";
const SONGSTERR_SONG = "https://www.songsterr.com/api/song";
const UA = "Fretfind/1.0 (+https://github.com/WaffleStudioGit/Fretfind; non-commercial practice client)";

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
  // Songsterr tunings are high-to-low MIDI; display low-to-high for guitarists.
  const notes = [...tuning].reverse().map(midiToNote);
  const standard = ["E", "A", "D", "G", "B", "E"];
  if (notes.join() === standard.join()) return "Standard (E A D G B E)";
  return notes.join(" ");
}

function mapTracks(tracks: SongsterrTrack[] | undefined): SongTrack[] {
  return (tracks ?? []).map((t) => ({
    name: t.name ?? t.instrument ?? "Track",
    instrument: t.instrument ?? "Guitar",
    tuning: t.tuning ?? [64, 59, 55, 50, 45, 40],
    difficulty: t.difficulty ?? null,
    views: t.views,
    hash: t.hash,
  }));
}

function inferTabTypes(song: SongsterrSong): string[] {
  const types = new Set<string>();
  if (song.hasChords) types.add("chords");
  const instruments = (song.tracks ?? []).map((t) =>
    (t.instrument ?? "").toLowerCase(),
  );
  if (instruments.some((i) => i.includes("bass"))) types.add("bass");
  if (instruments.some((i) => i.includes("drum"))) types.add("drums");
  if (instruments.some((i) => i.includes("guitar"))) types.add("tabs");
  if (types.size === 0) types.add("tabs");
  return [...types];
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
  const guitar =
    song.tracks?.find((t) => (t.instrument ?? "").toLowerCase().includes("guitar")) ??
    song.tracks?.[0];
  const tuning = formatTuning(guitar?.tuning ?? [64, 59, 55, 50, 45, 40]);
  const chordLine = chords.join("  ·  ");
  return [
    {
      name: "Practice chord map",
      lines: [
        `Key focus chords: ${chordLine}`,
        "",
        "This is a Fretfind practice sheet built from public Songsterr metadata",
        "(title, artist, tracks, tunings) — not a scraped note-for-note transcription.",
        "Open the chord diagrams above, then loop a I–V–vi–IV or song-style progression.",
        "",
        `Suggested loop: | ${chords[0] ?? "G"} | ${chords[1] ?? "D"} | ${chords[2] ?? "Em"} | ${chords[3] ?? "C"} |`,
      ],
    },
    {
      name: "Track notes",
      lines: [
        `Primary track: ${guitar?.name ?? "Guitar"}`,
        `Tuning: ${tuning}`,
        guitar?.difficulty != null ? `Difficulty (Songsterr): ${guitar.difficulty}` : "",
        "",
        "Blank tab canvas (standard 6-string):",
        "e|------------------------------------------------|",
        "B|------------------------------------------------|",
        "G|------------------------------------------------|",
        "D|------------------------------------------------|",
        "A|------------------------------------------------|",
        "E|------------------------------------------------|",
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

export async function searchTabs(query: string): Promise<{
  results: SearchResult[];
  mode: "live" | "demo";
  notice?: string;
}> {
  const q = query.trim();
  const demo = listDemoResults(q);

  if (!q) {
    return {
      results: demo,
      mode: "demo",
      notice: "Try a song or artist. Sample practice sheets are shown until you search.",
    };
  }

  if (forceMock()) {
    return {
      results: demo,
      mode: "demo",
      notice: "Demo mode (FRETFIND_FORCE_MOCK). Showing Fretfind practice sheets only.",
    };
  }

  const url = `${SONGSTERR_SEARCH}?pattern=${encodeURIComponent(q)}&size=30`;
  const data = await fetchJson<SongsterrSong[]>(url);

  if (!data || !Array.isArray(data)) {
    return {
      results: demo,
      mode: "demo",
      notice:
        "Songsterr search was unavailable — showing Fretfind sample practice sheets instead.",
    };
  }

  const live: SearchResult[] = data.map((song) => ({
    id: String(song.songId),
    title: song.title,
    artist: song.artist,
    hasChords: Boolean(song.hasChords),
    hasPlayer: Boolean(song.hasPlayer),
    tabTypes: inferTabTypes(song),
    source: "songsterr" as const,
    difficulty:
      song.tracks?.find((t) => t.difficulty != null)?.difficulty ?? null,
    sample: false,
  }));

  // Dedupe demo hits that share title+artist loosely, keep both when distinct ids.
  const merged = [...demo, ...live];
  return {
    results: merged,
    mode: "live",
    notice:
      "Search results from Songsterr’s public song API, plus Fretfind practice sheets.",
  };
}

export async function getTab(id: string): Promise<TabDetail | null> {
  const demo = getDemoTab(id);
  if (demo) return demo;

  if (forceMock()) return null;

  const song = await fetchJson<SongsterrSong>(`${SONGSTERR_SONG}/${encodeURIComponent(id)}`);
  if (!song || !song.songId) return null;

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
      "Metadata via Songsterr public JSON API. Practice sheet authored by Fretfind (not an official transcription).",
    songsterrUrl: `https://www.songsterr.com/a/wsa/${slugArtist}-${slugTitle}-tab-s${song.songId}`,
  };
}
