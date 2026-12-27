import { useEffect } from "react";
import { fetchSettings, subscribeSettings } from "../api/settings";
import { applyPreferences, applyTheme } from "../lib/theme";
import type { PreferencesSettings } from "../types/settings";

/** Keeps the page theme and language in step with Settings > Preferences (renders nothing). */
export default function PreferencesApplier() {
  useEffect(() => {
    let cancelled = false;
    let current: PreferencesSettings | null = null;

    const sync = () =>
      fetchSettings()
        .then((settings) => {
          if (cancelled) return;
          current = settings.preferences;
          applyPreferences(current);
        })
        .catch(() => undefined);

    sync();
    const unsubscribe = subscribeSettings(sync);

    // "System" follows the device: re-apply when the device switches between light and dark.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onDeviceChange = () => {
      if (current?.appearance === "system") applyTheme("system");
    };
    media.addEventListener("change", onDeviceChange);

    return () => {
      cancelled = true;
      unsubscribe();
      media.removeEventListener("change", onDeviceChange);
    };
  }, []);

  return null;
}
