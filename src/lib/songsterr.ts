import type { SearchResult, SongTrack, TabDetail } from "./types";
import { getDemoTab, listDemoResults } from "./demo-tabs";
import { inferCapoUsage } from "./filters";
import {
  isGuitarTrack,
  parseInstrumentFilter,
  songHasGuitar,
  type InstrumentFilter,
} from "./instruments";
import { buildPracticeSections } from "./practice-tabs";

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
  popularTrackGuitar?: number;
  defaultTrack?: number;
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
  if (notes.join() === guitarStd.join()) return "Standard (E A D G B E)";
  return notes.join(" ");
}

function guitarTracks(tracks: SongsterrTrack[] | undefined): SongsterrTrack[] {
  return (tracks ?? []).filter((t) => isGuitarTrack(t.instrument));
}

/** Collapse Songsterr multi-track metadata into one solo guitar part. */
function soloGuitarTrack(song: SongsterrSong): SongTrack {
  const track = primaryTrack(song);
  return {
    name: "Solo guitar",
    instrument: "Guitar",
    tuning: track?.tuning ?? [64, 59, 55, 50, 45, 40],
    difficulty: track?.difficulty ?? null,
    views: track?.views,
    hash: track?.hash,
  };
}

function asSoloGuitarTrack(track: SongTrack | undefined): SongTrack {
  return {
    name: "Solo guitar",
    instrument: "Guitar",
    tuning: track?.tuning ?? [64, 59, 55, 50, 45, 40],
    difficulty: track?.difficulty ?? null,
    views: track?.views,
    hash: track?.hash,
  };
}

function inferTabTypes(song: SongsterrSong): string[] {
  const types: string[] = ["guitar"];
  if (song.hasChords) types.push("chords");
  return types;
}

function primaryTrack(song: SongsterrSong): SongsterrTrack | undefined {
  const tracks = guitarTracks(song.tracks);
  if (!tracks.length) return undefined;
  const preferredIdx = song.popularTrackGuitar ?? song.defaultTrack;
  if (preferredIdx != null && song.tracks?.[preferredIdx]) {
    const preferred = song.tracks[preferredIdx];
    if (isGuitarTrack(preferred.instrument)) return preferred;
  }
  return [...tracks].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0];
}

function practiceChordsFor(title: string, artist: string): string[] {
  const blob = `${title} ${artist}`.toLowerCase();
  if (blob.includes("blues")) return ["A7", "D7", "E7"];
  if (blob.includes("folk") || blob.includes("acoustic")) return ["G", "C", "D", "Em"];
  if (
    blob.includes("metal") ||
    blob.includes("sandman") ||
    blob.includes("metallica") ||
    blob.includes("iron maiden") ||
    blob.includes("slayer")
  ) {
    return ["Em", "G", "D", "C", "Am"];
  }
  return ["G", "D", "Em", "C", "Am", "F"];
}

/** Browser uses PHP proxy (CORS); Node/SSR can hit Songsterr directly. */
function songsterrUrl(
  kind: "songs" | "song",
  params: Record<string, string>,
): string {
  const inBrowser = typeof window !== "undefined";
  if (inBrowser) {
    const qs = new URLSearchParams({ endpoint: kind, ...params });
    return `/api/songsterr.php?${qs.toString()}`;
  }
  if (kind === "songs") {
    return `https://www.songsterr.com/api/songs?pattern=${encodeURIComponent(params.pattern ?? "")}&size=${params.size ?? "40"}`;
  }
  return `https://www.songsterr.com/api/song/${encodeURIComponent(params.id ?? "")}`;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function forceMock(): boolean {
  if (typeof process !== "undefined" && process.env?.FRETFIND_FORCE_MOCK === "1") {
    return true;
  }
  return false;
}

function applyFilter(
  results: SearchResult[],
  filter: InstrumentFilter,
): SearchResult[] {
  const guitarish = results.filter(
    (r) => r.tabTypes.includes("guitar") || r.tabTypes.includes("chords"),
  );
  if (filter === "all") return guitarish;
  if (filter === "demo") {
    return guitarish.filter((r) => r.source === "demo" || r.sample);
  }
  if (filter === "chords") {
    return guitarish.filter((r) => r.tabTypes.includes("chords") || r.hasChords);
  }
  if (filter === "guitar") {
    return guitarish.filter((r) => r.tabTypes.includes("guitar"));
  }
  return guitarish;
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
  const demo = listDemoResults(q);

  if (!q) {
    return {
      results: applyFilter(demo, filter),
      mode: "demo",
      filter,
      notice:
        "Guitar only. Try a song or artist — sample practice tabs show until you search.",
    };
  }

  if (forceMock()) {
    return {
      results: applyFilter(demo, filter),
      mode: "demo",
      filter,
      notice: "Demo mode (FRETFIND_FORCE_MOCK). Showing FretFind guitar practice tabs only.",
    };
  }

  const data = await fetchJson<SongsterrSong[]>(
    songsterrUrl("songs", { pattern: q, size: "40" }),
  );

  if (!data || !Array.isArray(data)) {
    return {
      results: applyFilter(demo, filter),
      mode: "demo",
      filter,
      notice:
        "Songsterr search was unavailable — showing FretFind sample guitar tabs instead.",
    };
  }

  const live: SearchResult[] = data
    .filter((song) => songHasGuitar(song.tracks))
    .map((song) => {
      const gt = guitarTracks(song.tracks);
      return {
        id: String(song.songId),
        title: song.title,
        artist: song.artist,
        hasChords: Boolean(song.hasChords),
        hasPlayer: Boolean(song.hasPlayer),
        tabTypes: inferTabTypes(song),
        source: "songsterr" as const,
        difficulty: gt.find((t) => t.difficulty != null)?.difficulty ?? null,
        // FretFind practice sheets use open shapes; title/artist may still hint capo.
        capoUsage: inferCapoUsage(song.title, song.artist),
        sample: false,
      };
    });

  const merged = [...demo, ...live];
  return {
    results: applyFilter(merged, filter),
    mode: "live",
    filter,
    notice:
      "Guitar results from Songsterr’s public song API (via PHP proxy on static host), plus FretFind practice tabs.",
  };
}

export async function getTab(id: string): Promise<TabDetail | null> {
  const demo = getDemoTab(id);
  if (demo) {
    const guitarish = demo.tracks.filter((t) => isGuitarTrack(t.instrument));
    const solo = asSoloGuitarTrack(guitarish[0] ?? demo.tracks[0]);
    return {
      ...demo,
      tabTypes: demo.tabTypes.includes("guitar")
        ? demo.tabTypes.filter((t) => t !== "bass")
        : ["guitar", ...demo.tabTypes.filter((t) => t !== "tabs" && t !== "bass")],
      tracks: [solo],
    };
  }

  if (forceMock()) return null;

  const song = await fetchJson<SongsterrSong>(songsterrUrl("song", { id }));
  if (!song || !song.songId) return null;
  if (!songHasGuitar(song.tracks)) return null;

  const chords = practiceChordsFor(song.title, song.artist);
  const solo = soloGuitarTrack(song);
  const tuning = formatTuning(solo.tuning);
  const slugArtist = song.artist.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const slugTitle = song.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const capoUsage = inferCapoUsage(song.title, song.artist);

  return {
    id: String(song.songId),
    title: song.title,
    artist: song.artist,
    source: "songsterr",
    hasChords: Boolean(song.hasChords),
    hasPlayer: Boolean(song.hasPlayer),
    tabTypes: inferTabTypes(song),
    tracks: [solo],
    chords,
    capoUsage,
    sections: buildPracticeSections(
      song.title,
      song.artist,
      chords,
      "Solo guitar",
      tuning,
      solo.difficulty,
    ),
    sample: false,
    attribution:
      "Metadata via Songsterr public JSON API. Presented as one solo guitar practice sheet (not multi-track lead parts). Practice tab authored by FretFind from metadata + open chord fingerings — not a scraped transcription.",
    songsterrUrl: `https://www.songsterr.com/a/wsa/${slugArtist}-${slugTitle}-tab-s${song.songId}`,
  };
}
