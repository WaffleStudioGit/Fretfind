/** Practice / search filter helpers for FretFind. */

export type CapoUsage = "none" | "optional" | "required";

export type CapoFilter = "" | CapoUsage;

export type DifficultyFilter = "" | "1" | "2" | "3";

export type SortFilter = "" | "easy" | "hard" | "title";

const CAPO_VALUES: CapoUsage[] = ["none", "optional", "required"];

export function parseCapoFilter(value: string | undefined | null): CapoFilter {
  const v = (value ?? "").toLowerCase().trim();
  if (v === "no" || v === "off" || v === "none") return "none";
  if (v === "optional" || v === "opt") return "optional";
  if (v === "required" || v === "capo" || v === "yes") return "required";
  return "";
}

export function parseDifficultyFilter(
  value: string | undefined | null,
): DifficultyFilter {
  const v = (value ?? "").trim();
  if (v === "1" || v === "2" || v === "3") return v;
  return "";
}

export function parseSortFilter(value: string | undefined | null): SortFilter {
  const v = (value ?? "").toLowerCase().trim();
  if (v === "easy" || v === "hard" || v === "title") return v;
  return "";
}

/** Infer capo usage from title/artist/section text when metadata is missing. */
export function inferCapoUsage(
  title: string,
  artist = "",
  extraText = "",
): CapoUsage {
  const blob = `${title} ${artist} ${extraText}`.toLowerCase();
  if (/\bcapo\s*(required|needed|must)\b/.test(blob) || /\bwith\s+capo\b/.test(blob)) {
    return "required";
  }
  if (/\bcapo\s*(optional|opt\.?|suggested|friendly)\b/.test(blob)) {
    return "optional";
  }
  // Bare "capo N" in a practice title usually means the sheet expects that fret.
  if (/\bcapo\s*[1-9]\b/.test(blob) || /\bcapo\b/.test(blob)) {
    return "required";
  }
  return "none";
}

export function matchesCapoFilter(
  usage: CapoUsage | null | undefined,
  filter: CapoFilter,
): boolean {
  if (!filter) return true;
  return (usage ?? "none") === filter;
}

export function matchesDifficultyFilter(
  difficulty: number | null | undefined,
  filter: DifficultyFilter,
): boolean {
  if (!filter) return true;
  const d = difficulty ?? null;
  if (filter === "1") return d != null && d <= 1;
  if (filter === "2") return d != null && d === 2;
  if (filter === "3") return d != null && d >= 3;
  return true;
}

export function sortSearchResults<
  T extends { title: string; difficulty?: number | null },
>(rows: T[], sort: SortFilter): T[] {
  if (!sort) return rows;
  const copy = [...rows];
  if (sort === "title") {
    copy.sort((a, b) => a.title.localeCompare(b.title));
    return copy;
  }
  if (sort === "easy") {
    copy.sort((a, b) => (a.difficulty ?? 99) - (b.difficulty ?? 99));
    return copy;
  }
  if (sort === "hard") {
    copy.sort((a, b) => (b.difficulty ?? -1) - (a.difficulty ?? -1));
    return copy;
  }
  return copy;
}

export function capoLabel(usage: CapoUsage): string {
  if (usage === "none") return "No capo";
  if (usage === "optional") return "Capo optional";
  return "Capo required";
}

export function isCapoUsage(value: string): value is CapoUsage {
  return (CAPO_VALUES as string[]).includes(value);
}
