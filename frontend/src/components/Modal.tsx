import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { PANEL } from "../layout/headerStyles";
import { CloseIcon } from "../pages/Transactions/icons";

interface ModalProps {
  title: string;
  subtitle?: string;
  /** Width in px (never wider than the viewport). */
  width?: number;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Centred dialog with the same blurred backdrop as the Header popups.
 * Escape or a click on the backdrop closes it, and focus goes back to the element that opened it.
 */
export default function Modal({ title, subtitle, width = 380, onClose, children }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus?.();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-[24px]">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-[#0C254B]/20 backdrop-blur-[10px] motion-reduce:animate-none"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ width }}
        className={`relative max-w-full animate-popup-in outline-none motion-reduce:animate-none ${PANEL}`}
      >
        <header className="flex items-start justify-between gap-[12px] px-[24px] pb-[4px] pt-[22px]">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[15px] font-semibold leading-[normal]">
              {title}
            </h2>
            {subtitle && <p className="mt-[3px] text-[10px] font-normal leading-[1.5] text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-[28px] shrink-0 items-center justify-center rounded-full text-muted outline-none transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-netflow"
          >
            <CloseIcon className="size-[14px]" />
          </button>
        </header>
        <div className="px-[24px] pb-[24px] pt-[14px]">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
