/** Encode / decode practice settings in the tab URL query string. */

export type PracticeShareState = {
  capo?: number;
  transpose?: number;
  bpm?: number;
  view?: "strum" | "fingerstyle";
  lefty?: boolean;
  stage?: boolean;
  loop?: string;
  sheet?: "notes";
};

export function readPracticeParams(sp: URLSearchParams): PracticeShareState {
  const capo = Number(sp.get("capo") ?? "");
  const transpose = Number(sp.get("t") ?? sp.get("transpose") ?? "");
  const bpm = Number(sp.get("bpm") ?? "");
  const view = sp.get("view");
  return {
    capo: Number.isFinite(capo) && capo >= 0 ? Math.min(7, Math.floor(capo)) : undefined,
    transpose: Number.isFinite(transpose) ? Math.max(-12, Math.min(12, Math.floor(transpose))) : undefined,
    bpm: Number.isFinite(bpm) && bpm >= 40 ? Math.min(240, Math.floor(bpm)) : undefined,
    view: view === "fingerstyle" || view === "strum" ? view : undefined,
    lefty: sp.get("lefty") === "1",
    stage: sp.get("stage") === "1",
    loop: sp.get("loop") || undefined,
    sheet: sp.get("sheet") === "notes" ? "notes" : undefined,
  };
}

export function buildShareUrl(base: string, state: PracticeShareState): string {
  const url = new URL(base, typeof window !== "undefined" ? window.location.origin : "https://fretfind.42web.io");
  if (state.capo && state.capo > 0) url.searchParams.set("capo", String(state.capo));
  else url.searchParams.delete("capo");
  if (state.transpose) url.searchParams.set("t", String(state.transpose));
  else url.searchParams.delete("t");
  if (state.bpm) url.searchParams.set("bpm", String(state.bpm));
  else url.searchParams.delete("bpm");
  if (state.view === "fingerstyle" || state.view === "strum") url.searchParams.set("view", state.view);
  else url.searchParams.delete("view");
  if (state.lefty) url.searchParams.set("lefty", "1");
  else url.searchParams.delete("lefty");
  if (state.stage) url.searchParams.set("stage", "1");
  else url.searchParams.delete("stage");
  if (state.loop) url.searchParams.set("loop", state.loop);
  else url.searchParams.delete("loop");
  if (state.sheet === "notes") url.searchParams.set("sheet", "notes");
  else url.searchParams.delete("sheet");
  return url.pathname + url.search;
}
