/** Shared look of the Header controls (Date, Compare, Notifications, Profile). */

const TRIGGER_BASE =
  "group relative flex h-[44px] items-center rounded-full bg-white text-ink outline-none " +
  "shadow-[0_1px_2px_rgba(15,30,53,0.06),0_6px_14px_-6px_rgba(15,30,53,0.18)] " +
  "transition duration-200 ease-out " +
  "hover:-translate-y-px hover:shadow-[0_2px_4px_rgba(15,30,53,0.06),0_10px_20px_-8px_rgba(15,30,53,0.26)] " +
  "active:translate-y-0 active:scale-[0.97] " +
  "focus-visible:ring-2 focus-visible:ring-netflow " +
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

/** Pill / round button. The open state gets a purple ring so the user sees which popup belongs to it. */
export function triggerClass(open: boolean): string {
  return `${TRIGGER_BASE} ${open ? "ring-2 ring-netflow/50" : "ring-1 ring-ink/5"}`;
}

/** Card look of every Header popup. */
export const PANEL =
  "rounded-[22px] bg-white ring-1 ring-ink/5 shadow-[0_24px_48px_-12px_rgba(15,30,53,0.28),0_4px_12px_-4px_rgba(15,30,53,0.10)]";

/** Small tinted circle that holds an icon inside a trigger. */
export const TRIGGER_ICON =
  "flex shrink-0 items-center justify-center rounded-full bg-netflow/10 text-netflow transition-colors group-hover:bg-netflow/15";
