import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { triggerClass } from "./headerStyles";

interface HeaderPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accessible name of the trigger button. */
  label: string;
  /** "menu" gets arrow-key navigation over its role="menuitem" children. */
  kind: "menu" | "dialog";
  /** Extra classes for the trigger button (size, padding). */
  triggerClassName?: string;
  /** Content of the trigger button. */
  trigger: ReactNode;
  /** Accessible name of the popup. */
  panelLabel: string;
  /** Look + width of the popup (see PANEL in headerStyles.ts). */
  panelClassName: string;
  /** `close` closes the popup and gives the focus back to the trigger. */
  children: (close: () => void) => ReactNode;
}

/**
 * Trigger button + popup shared by the Date, Notification and Profile controls.
 * The parent (Header) owns `open`, so only one popup can be open at a time.
 * Escape closes and returns focus to the trigger; clicking outside is handled by the Header backdrop.
 * While open, the wrapper is lifted above the backdrop so the active control stays sharp.
 */
export default function HeaderPopover({
  open,
  onOpenChange,
  label,
  kind,
  triggerClassName = "",
  trigger,
  panelLabel,
  panelClassName,
  children,
}: HeaderPopoverProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onOpenChangeRef.current(false);
      triggerRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => {
    onOpenChange(false);
    triggerRef.current?.focus();
  };

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (kind !== "menu") return;
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (event.key === "ArrowDown") next = index < 0 ? 0 : (index + 1) % items.length;
    else if (event.key === "ArrowUp") next = index <= 0 ? items.length - 1 : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    if (next < 0) return;
    event.preventDefault();
    items[next].focus();
  }

  return (
    <div className={open ? "relative z-50" : "relative"}>
      <button
        type="button"
        ref={triggerRef}
        aria-label={label}
        aria-haspopup={kind}
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={`${triggerClass(open)} ${triggerClassName}`}
      >
        {trigger}
      </button>

      {open && (
        <div
          ref={panelRef}
          role={kind}
          aria-label={panelLabel}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className={`absolute right-0 top-[calc(100%+12px)] z-50 origin-top-right animate-popup-in outline-none motion-reduce:animate-none ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
