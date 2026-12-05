export const THEME_STORAGE_KEY = "fretfind-theme";

export const THEMES = [
  {
    id: "light",
    label: "Light",
    scheme: "light",
  },
  {
    id: "gruvbox-dark",
    label: "Gruvbox Dark",
    scheme: "dark",
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "gruvbox-dark";

/** Older theme ids → current (Light / Gruvbox Dark only). */
const LEGACY_THEME_MAP: Record<string, ThemeId> = {
  "gruvbox-light": "light",
  "clean-light": "light",
  "clean-dark": "gruvbox-dark",
  nord: "gruvbox-dark",
  "catppuccin-mocha": "gruvbox-dark",
  "solarized-dark": "gruvbox-dark",
};

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

export function resolveThemeId(value: string | null | undefined): ThemeId {
  if (isThemeId(value)) return value;
  if (value && value in LEGACY_THEME_MAP) return LEGACY_THEME_MAP[value]!;
  return DEFAULT_THEME;
}
