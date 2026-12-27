import type {
  NotificationSettings,
  PreferencesSettings,
  ProfileUpdate,
  SettingsData,
} from "../types/settings";
import { USE_MOCK, apiGet } from "./client";
import { getMockSettings } from "./mock/settingsMock";

/**
 * Single entry point for Settings data.
 * None of these endpoints exist yet in api/main.py (and the DB has no columns for the preferences),
 * so the paths below are placeholders. In mock mode the settings live in localStorage, so a change
 * survives a reload and every page sees it; subscribers are told through a window event.
 */
const NOT_READY = "Settings endpoints are not implemented in the backend yet.";
const STORAGE_KEY = "finluxa.settings";
const CHANGE_EVENT = "finluxa:settings-changed";

let cache: SettingsData | null = null;

function load(): SettingsData {
  if (cache) return cache;
  const defaults = getMockSettings();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as Partial<SettingsData>;
      cache = {
        profile: { ...defaults.profile, ...stored.profile },
        preferences: { ...defaults.preferences, ...stored.preferences },
        notifications: { ...defaults.notifications, ...stored.notifications },
      };
      return cache;
    }
  } catch {
    // Storage unavailable or corrupt: start from the demo values.
  }
  cache = defaults;
  return cache;
}

/** Keeps the new settings in memory and in localStorage. Returns false when the browser refused to store them. */
function persist(next: SettingsData): boolean {
  cache = next;
  let stored = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    stored = false;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return stored;
}

/** Called whenever a setting changes (mock mode). Returns the function that unsubscribes. */
export function subscribeSettings(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}

/** Synchronous read for the very first paint (theme / language before React renders). */
export function getStoredSettings(): SettingsData {
  return load();
}

export async function fetchSettings(): Promise<SettingsData> {
  if (USE_MOCK) return JSON.parse(JSON.stringify(load())) as SettingsData;
  return apiGet<SettingsData>("/settings");
}

export async function saveProfile(update: ProfileUpdate): Promise<ProfileUpdate> {
  if (!USE_MOCK) throw new Error(NOT_READY);
  const current = load();
  const stored = persist({ ...current, profile: { ...current.profile, ...update } });
  if (!stored) throw new Error("Your browser could not store the profile (its storage is full). Try a smaller photo.");
  return update;
}

export async function savePreferences(update: Partial<PreferencesSettings>): Promise<Partial<PreferencesSettings>> {
  if (!USE_MOCK) throw new Error(NOT_READY);
  const current = load();
  persist({ ...current, preferences: { ...current.preferences, ...update } });
  return update;
}

export async function saveNotifications(update: Partial<NotificationSettings>): Promise<Partial<NotificationSettings>> {
  if (!USE_MOCK) throw new Error(NOT_READY);
  const current = load();
  persist({ ...current, notifications: { ...current.notifications, ...update } });
  return update;
}

/** Puts Currency / Language / Appearance back to their defaults. Profile and notifications are left alone. */
export async function resetPreferences(): Promise<PreferencesSettings> {
  if (!USE_MOCK) throw new Error(NOT_READY);
  const defaults = getMockSettings().preferences;
  const current = load();
  persist({ ...current, preferences: defaults });
  return defaults;
}
