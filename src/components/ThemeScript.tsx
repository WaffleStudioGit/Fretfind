import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  THEMES,
} from "@/lib/themes";

const THEME_IDS = THEMES.map((theme) => theme.id);

/**
 * Inline boot script so the chosen theme applies before paint (avoids FOUC).
 * Migrates legacy theme ids to Light / Gruvbox Dark.
 */
export function ThemeScript() {
  const source = `(() => {
  try {
    var key = ${JSON.stringify(THEME_STORAGE_KEY)};
    var allowed = ${JSON.stringify(THEME_IDS)};
    var fallback = ${JSON.stringify(DEFAULT_THEME)};
    var legacy = {
      "gruvbox-light": "light",
      "clean-light": "light",
      "clean-dark": "gruvbox-dark",
      "nord": "gruvbox-dark",
      "catppuccin-mocha": "gruvbox-dark",
      "solarized-dark": "gruvbox-dark"
    };
    var stored = localStorage.getItem(key);
    var theme = fallback;
    if (stored && allowed.indexOf(stored) >= 0) theme = stored;
    else if (stored && legacy[stored]) theme = legacy[stored];
    if (stored !== theme) {
      try { localStorage.setItem(key, theme); } catch (e) {}
    }
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {}
})();`;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: source }}
      suppressHydrationWarning
    />
  );
}
