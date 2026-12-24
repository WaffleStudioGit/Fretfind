"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  resolveThemeId,
  type ThemeId,
} from "@/lib/themes";

function applyTheme(theme: ThemeId) {
  document.documentElement.setAttribute("data-theme", theme);
}

function visibleLabel(theme: ThemeId) {
  return theme === "light" ? "Light" : "Dark";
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

  function toggle() {
    const next: ThemeId = theme === "light" ? "gruvbox-dark" : "light";
    setTheme(next);
    applyTheme(next);
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  }

  const label = visibleLabel(theme);

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Color theme: ${label}. Switch to ${theme === "light" ? "Dark" : "Light"}`}
      aria-pressed={theme !== "light"}
      suppressHydrationWarning
      data-ready={ready ? "true" : "false"}
    >
      {label}
    </button>
  );
}
