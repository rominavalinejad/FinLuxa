import { useEffect, useRef, useState } from "react";
import { SquarePenIcon } from "../../../components/icons";
import { PANEL } from "../../../layout/headerStyles";
import type { Transaction } from "../../../types/transactions";
import { CloseIcon, PlusIcon, SearchIcon } from "../icons";

const ITEM =
  "flex h-[34px] w-full items-center gap-[10px] rounded-[10px] px-[10px] text-left text-[10px] font-semibold leading-[normal] outline-none transition-colors hover:bg-netflow/10 focus-visible:bg-netflow/10";

interface RowMenuProps {
  item: Transaction;
  onEdit: (item: Transaction) => void;
  onDuplicate: (item: Transaction) => void;
  onDelete: (item: Transaction) => void;
  /** Filters the table to this transaction's category. */
  onShowCategory: (item: Transaction) => void;
}

/** The three dots at the end of a table row: Edit, Duplicate, show the category, Delete. */
export default function RowMenu({ item, onEdit, onDuplicate, onDelete, onShowCategory }: RowMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const run = (action: (item: Transaction) => void) => () => {
    setOpen(false);
    action(item);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Actions for ${item.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex size-[24px] items-center justify-center rounded-full outline-none transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-brand ${
          open ? "bg-ink/5" : ""
        }`}
      >
        <span aria-hidden="true" className="flex flex-col gap-[2.5px]">
          <i className="block size-[3px] rounded-full bg-ink" />
          <i className="block size-[3px] rounded-full bg-ink" />
          <i className="block size-[3px] rounded-full bg-ink" />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={`Actions for ${item.title}`}
          className={`absolute right-0 top-[28px] z-30 w-[188px] animate-popup-in rounded-[16px] p-[6px] motion-reduce:animate-none ${PANEL}`}
        >
          <button type="button" role="menuitem" onClick={run(onEdit)} className={ITEM}>
            <SquarePenIcon className="size-[14px] text-netflow" />
            Edit
          </button>
          <button type="button" role="menuitem" onClick={run(onDuplicate)} className={ITEM}>
            <PlusIcon className="size-[14px] text-brand" />
            Duplicate
          </button>
          <button type="button" role="menuitem" onClick={run(onShowCategory)} className={ITEM}>
            <SearchIcon className="size-[14px] text-muted" />
            Show only {item.categoryName}
          </button>
          <div role="separator" className="mx-[8px] my-[4px] h-px bg-ink/5" />
          <button
            type="button"
            role="menuitem"
            onClick={run(onDelete)}
            className={`${ITEM} text-expense hover:bg-expense/10 focus-visible:bg-expense/10`}
          >
            <CloseIcon className="size-[14px]" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
