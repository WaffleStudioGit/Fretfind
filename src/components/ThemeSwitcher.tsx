"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  THEMES,
  isThemeId,
  resolveThemeId,
  type ThemeId,
} from "@/lib/themes";

function applyTheme(theme: ThemeId) {
  document.documentElement.setAttribute("data-theme", theme);
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    const next = resolveThemeId(stored);
    setTheme(next);
    applyTheme(next);
    if (stored !== next) {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    }
    setReady(true);
  }, []);

  function onChange(value: string) {
    if (!isThemeId(value)) return;
    setTheme(value);
    applyTheme(value);
    window.localStorage.setItem(THEME_STORAGE_KEY, value);
  }

  return (
    <label className="inline-flex items-center gap-1.5">
      <span className="sr-only">Color theme</span>
      <select
        className="theme-select"
        value={theme}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Color theme"
        suppressHydrationWarning
        data-ready={ready ? "true" : "false"}
      >
        {THEMES.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
