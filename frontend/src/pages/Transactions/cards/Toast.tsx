/** A message for the Toast, plus an optional action button (Undo, View budgets, ...). */
export interface ToastMessage {
  message: string;
  tone?: "default" | "error";
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  message: string;
  tone?: "default" | "error";
  /** Label of the action button (defaults to "Undo"). Shown only when `onAction` is given. */
  actionLabel?: string;
  onAction?: () => void;
}

/** Small message at the bottom of the screen (feedback for duplicate / delete / applied suggestions / errors). */
export default function Toast({ message, tone = "default", actionLabel = "Undo", onAction }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[28px] left-1/2 z-[70] flex max-w-[460px] -translate-x-1/2 animate-popup-in items-center gap-[14px] rounded-full bg-sidebar py-[10px] pl-[20px] pr-[14px] text-[11px] font-semibold leading-[normal] text-white shadow-[0_12px_32px_-8px_rgba(15,30,53,0.5)] motion-reduce:animate-none"
    >
      <span className="flex min-w-0 items-center gap-[8px]">
        {tone === "error" && <i aria-hidden="true" className="block size-[7px] shrink-0 rounded-full bg-expense" />}
        <span className="truncate">{message}</span>
      </span>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-full bg-white/15 px-[12px] py-[4px] text-[10px] font-semibold outline-none transition-colors hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
