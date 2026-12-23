/**
 * The Saving Goal logic and its data contract are still under review (schema + definition of "Saved"),
 * so the goal lives in localStorage and is shared by the Home card and the AI Insights "Set as Goal" action.
 */
export interface GoalState {
  saved: number;
  target: number;
}

export const DEMO_GOAL: GoalState = { saved: 12_000_000, target: 20_000_000 };
const STORAGE_KEY = "finluxa.savingGoal";

export function loadGoal(): GoalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GoalState>;
      if (
        typeof parsed.saved === "number" &&
        typeof parsed.target === "number" &&
        parsed.saved >= 0 &&
        parsed.target > 0
      ) {
        return { saved: parsed.saved, target: parsed.target };
      }
    }
  } catch {
    // Storage unavailable or corrupt: fall back to the demo goal.
  }
  return DEMO_GOAL;
}

export function saveGoal(goal: GoalState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(goal));
  } catch {
    // Not critical: the goal just will not survive a reload.
  }
}
