export const THEME_STORAGE_KEY = "fretfind-theme";

export const THEMES = [
  {
    id: "gruvbox-dark",
    label: "Gruvbox Dark",
    scheme: "dark",
  },
  {
    id: "gruvbox-light",
    label: "Gruvbox Light",
    scheme: "light",
  },
  {
    id: "clean-dark",
    label: "Clean Dark",
    scheme: "dark",
  },
  {
    id: "clean-light",
    label: "Clean Light",
    scheme: "light",
  },
  {
    id: "nord",
    label: "Nord",
    scheme: "dark",
  },
  {
    id: "catppuccin-mocha",
    label: "Catppuccin Mocha",
    scheme: "dark",
  },
  {
    id: "solarized-dark",
    label: "Solarized Dark",
    scheme: "dark",
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "gruvbox-dark";

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}
