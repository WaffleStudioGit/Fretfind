import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  THEMES,
} from "@/lib/themes";

const THEME_IDS = THEMES.map((theme) => theme.id);

/**
 * Inline boot script so the chosen theme applies before paint (avoids FOUC).
 */
export function ThemeScript() {
  const source = `(() => {
  try {
    var key = ${JSON.stringify(THEME_STORAGE_KEY)};
    var allowed = ${JSON.stringify(THEME_IDS)};
    var fallback = ${JSON.stringify(DEFAULT_THEME)};
    var stored = localStorage.getItem(key);
    var theme = allowed.indexOf(stored) >= 0 ? stored : fallback;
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
