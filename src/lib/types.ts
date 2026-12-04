export type TabSource = "songsterr" | "demo";

export type SearchResult = {
  id: string;
  title: string;
  artist: string;
  hasChords: boolean;
  hasPlayer: boolean;
  tabTypes: string[];
  source: TabSource;
  difficulty?: number | null;
  sample?: boolean;
};

export type SongTrack = {
  name: string;
  instrument: string;
  tuning: number[];
  difficulty?: number | null;
  views?: number;
  hash?: string;
};

export type ChordPosition = {
  frets: number[];
  fingers: number[];
  baseFret: number;
  barres: number[];
  capo?: boolean;
};

export type ChordVoicing = {
  key: string;
  suffix: string;
  symbol: string;
  positions: ChordPosition[];
};

export type SheetSection = {
  name: string;
  lines: string[];
};

export type TabDetail = {
  id: string;
  title: string;
  artist: string;
  source: TabSource;
  hasChords: boolean;
  hasPlayer: boolean;
  tabTypes: string[];
  tracks: SongTrack[];
  chords: string[];
  sections: SheetSection[];
  sample: boolean;
  attribution?: string;
  songsterrUrl?: string;
};
