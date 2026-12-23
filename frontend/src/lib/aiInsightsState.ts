const DISMISSED_KEY = "finluxa.dismissedStrategies";

/** Ids of the suggestions the user closed with the × button (they stay closed after a reload). */
export function loadDismissed(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(DISMISSED_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function saveDismissed(ids: string[]): void {
  try {
    window.localStorage.setItem(DISMISSED_KEY, JSON.stringify(ids));
  } catch {
    // Not critical.
  }
}

/**
 * Suggestions applied during this visit. Kept in memory on purpose: the mock data they change
 * (budget limits) is also in memory, so both are forgotten together on a reload.
 */
export const appliedStrategies = new Set<string>();
