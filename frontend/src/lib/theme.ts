import type { PreferencesSettings, ThemeMode } from "../types/settings";

export function resolveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "system") {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode;
}

export function applyTheme(mode: ThemeMode): void {
  const theme = resolveTheme(mode);
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

/**
 * Applies Appearance and Language to the page.
 * Language only sets the page language (<html lang>): the interface texts are still English and the
 * layout stays left-to-right, because the pixel-exact Figma layout is not mirrored yet.
 */
export function applyPreferences(preferences: PreferencesSettings): void {
  applyTheme(preferences.appearance);
  document.documentElement.lang = preferences.language;
}
