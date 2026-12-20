import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  savingCardBg,
  savingIcon,
  savingIconBg,
  savingLightIcon,
  savingMore,
  savingStatusCard,
} from "../../../assets";
import AssetBox from "../../../components/AssetBox";
import CardBackground from "../../../components/CardBackground";
import { SquarePenIcon } from "../../../components/icons";
import Modal from "../../../components/Modal";
import { SparklesIcon } from "../../../layout/headerIcons";
import { PANEL } from "../../../layout/headerStyles";
import { formatAmount } from "../../../lib/format";
import { CloseIcon, PlusCircleIcon } from "../../Transactions/icons";

/**
 * The Saving Goal logic and its data contract are still under review (schema + definition of "Saved"),
 * so the goal lives in this card (and in localStorage) and does not read from HomeData yet.
 */
interface GoalState {
  saved: number;
  target: number;
}

const DEMO: GoalState = { saved: 12_000_000, target: 20_000_000 };
const STORAGE_KEY = "finluxa.savingGoal";

function loadGoal(): GoalState {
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
  return DEMO;
}

function saveGoal(goal: GoalState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(goal));
  } catch {
    // Not critical: the goal just will not survive a reload.
  }
}

interface StatusMessage {
  lead: string;
  line1: string;
  line2: string;
}

const DEFAULT_MESSAGE: StatusMessage = { lead: "On track!", line1: "You’re saving", line2: "5% more than last month." };
const REACHED_MESSAGE: StatusMessage = { lead: "Goal reached!", line1: "Time to set", line2: "a new target." };

type DialogMode = "add" | "target" | "reset";

const INPUT =
  "h-[36px] w-full rounded-[7px] border border-[#e9ecf1] bg-white px-[14px] text-[12px] font-normal leading-[normal] outline-none placeholder:text-[10px] placeholder:text-muted/50 focus:border-brand";
const PRIMARY =
  "h-[34px] flex-1 rounded-[7px] bg-sidebar text-[10px] font-semibold leading-[normal] text-white outline-none focus-visible:ring-2 focus-visible:ring-brand";
const SECONDARY =
  "h-[34px] flex-1 rounded-[7px] border border-[#e9ecf1] text-[10px] font-semibold leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand";

interface GoalDialogProps {
  mode: DialogMode;
  goal: GoalState;
  onClose: () => void;
  onAdd: (amount: number) => void;
  onSetTarget: (target: number) => void;
  onReset: () => void;
}

function GoalDialog({ mode, goal, onClose, onAdd, onSetTarget, onReset }: GoalDialogProps) {
  const [text, setText] = useState(mode === "target" ? formatAmount(goal.target) : "");
  const [error, setError] = useState<string | null>(null);

  if (mode === "reset") {
    return (
      <Modal title="Reset progress?" subtitle="Your saved amount goes back to zero. The target stays the same." width={340} onClose={onClose}>
        <div className="flex gap-[10px]">
          <button type="button" onClick={onClose} className={SECONDARY}>
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="h-[34px] flex-1 rounded-[7px] bg-expense text-[10px] font-semibold leading-[normal] text-white outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Reset progress
          </button>
        </div>
      </Modal>
    );
  }

  const value = Number(text.replace(/\D/g, ""));
  const isAdd = mode === "add";
  const nextSaved = isAdd ? goal.saved + value : goal.saved;
  const nextTarget = isAdd ? goal.target : value;
  const previewPercent = nextTarget > 0 ? Math.round((nextSaved / nextTarget) * 100) : 0;

  function handleChange(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 12);
    setText(digits ? formatAmount(Number(digits)) : "");
    setError(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (isAdd) onAdd(value);
    else onSetTarget(value);
    onClose();
  }

  return (
    <Modal
      title={isAdd ? "Add to savings" : "Edit target"}
      subtitle={isAdd ? "Record money you just put aside for this goal." : "Choose how much you want to save in total."}
      width={340}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="goal-amount" className="mb-[8px] block text-[10px] font-semibold leading-[normal]">
          {isAdd ? "Amount to add" : "Target amount"}
        </label>
        <input
          id="goal-amount"
          autoFocus
          inputMode="numeric"
          value={text}
          placeholder="e.g. 2,000,000"
          onChange={(event) => handleChange(event.target.value)}
          className={INPUT}
        />
        {error && <p className="mt-[4px] text-[9px] leading-[normal] text-expense">{error}</p>}

        {value > 0 && (
          <p className="mt-[12px] rounded-[10px] bg-page px-[12px] py-[8px] text-[10px] leading-[1.5] text-muted">
            {formatAmount(nextSaved)} of {formatAmount(nextTarget)} ·{" "}
            <b className="font-semibold text-ink">{previewPercent}%</b>
          </p>
        )}

        <div className="mt-[18px] flex gap-[10px]">
          <button type="button" onClick={onClose} className={SECONDARY}>
            Cancel
          </button>
          <button type="submit" className={PRIMARY}>
            {isAdd ? "Add to savings" : "Save target"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

const MENU_ITEM =
  "flex h-[34px] w-full items-center gap-[10px] rounded-[10px] px-[10px] text-left text-[10px] font-semibold leading-[normal] outline-none transition-colors hover:bg-netflow/10 focus-visible:bg-netflow/10";

/** Figma "Saving Goal Card" (58:177): 269.54 x 247.69. All offsets are relative to the card. */
export default function SavingGoalCard() {
  const [goal, setGoal] = useState<GoalState>(loadGoal);
  const [flash, setFlash] = useState<StatusMessage | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogMode | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // The menu closes on Escape or on a click anywhere outside of it.
  useEffect(() => {
    if (!menuOpen) return;
    const onMouseDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const percent = Math.round((goal.saved / goal.target) * 100);
  const fill = Math.min(Math.max(percent, 0), 100);
  const reached = goal.saved >= goal.target;
  const message = reached ? REACHED_MESSAGE : (flash ?? DEFAULT_MESSAGE);
  const toGo = (saved: number, target: number) => `${formatAmount(Math.max(target - saved, 0))} to go.`;

  function commit(next: GoalState, note: StatusMessage) {
    setGoal(next);
    saveGoal(next);
    setFlash(note);
  }

  function openDialog(mode: DialogMode) {
    setMenuOpen(false);
    setDialog(mode);
  }

  return (
    <section className="area-saving relative">
      <CardBackground src={savingCardBg} />

      {/* Header */}
      <AssetBox src={savingIconBg} left={24.252} top={24.823} width={36.708} height={36.708} />
      <AssetBox src={savingIcon} left={30.678} top={31.248} width={23.874} height={23.838} />
      <h2 className="absolute left-[74.756px] top-[33.735px] whitespace-nowrap text-[15px] font-semibold leading-[normal]">
        Saving Goal
      </h2>
      <p className="absolute left-[74.756px] top-[57.58px] whitespace-nowrap text-[10px] font-normal leading-[normal] text-muted">
        Save for your future :)
      </p>

      {/* Menu: add funds, edit the target, reset, or ask the AI for ideas */}
      <div ref={menuRef} className="absolute left-[245.997px] top-[27.88px] h-[11.74px] w-[2.902px]">
        <button
          type="button"
          aria-label="More options"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="relative block size-full cursor-pointer outline-none after:absolute after:-inset-[9px] after:rounded-full after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-brand"
        >
          <AssetBox src={savingMore} left={0} top={0} width={2.902} height={11.74} />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="Saving goal options"
            className={`absolute right-[-18px] top-[24px] z-30 w-[184px] animate-popup-in rounded-[16px] p-[6px] motion-reduce:animate-none ${PANEL}`}
          >
            <button type="button" role="menuitem" onClick={() => openDialog("add")} className={MENU_ITEM}>
              <PlusCircleIcon className="size-[14px] text-brand" />
              Add to savings
            </button>
            <button type="button" role="menuitem" onClick={() => openDialog("target")} className={MENU_ITEM}>
              <SquarePenIcon className="size-[14px] text-netflow" />
              Edit target
            </button>
            <Link to="/ai-insights" role="menuitem" onClick={() => setMenuOpen(false)} className={MENU_ITEM}>
              <SparklesIcon className="size-[14px] text-netflow" />
              Get AI ideas
            </Link>
            <div role="separator" className="mx-[8px] my-[4px] h-px bg-ink/5" />
            <button
              type="button"
              role="menuitem"
              onClick={() => openDialog("reset")}
              className={`${MENU_ITEM} text-expense hover:bg-expense/10 focus-visible:bg-expense/10`}
            >
              <CloseIcon className="size-[14px]" />
              Reset progress
            </button>
          </div>
        )}
      </div>

      {/* Progress */}
      <p className="absolute left-[24.315px] top-[91.655px] whitespace-nowrap text-[10px] font-semibold leading-[normal]">
        {formatAmount(goal.saved)}
      </p>
      <p className="absolute left-[88.758px] top-[94.981px] whitespace-nowrap text-[5px] font-normal leading-[normal] text-muted">
        /{formatAmount(goal.target)}
      </p>
      <p className="absolute right-[20.96px] top-[90.728px] whitespace-nowrap text-right text-[10px] font-semibold leading-[normal]">
        {percent}%
      </p>
      <div className="absolute left-[24.315px] top-[113.675px] h-[14.077px] w-[224.528px] rounded-full bg-muted/20">
        <div className="h-full rounded-full bg-brand transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${fill}%` }} />
      </div>

      {/* Status message (Figma copy until the goal changes, then it reacts to the action) */}
      <AssetBox src={savingStatusCard} left={24.758} top={149.981} width={224.571} height={76.792} />
      <AssetBox src={savingLightIcon} left={62.758} top={174.981} width={17.128} height={25.186} />
      <p
        aria-live="polite"
        className="absolute left-[89.707px] top-[176.423px] whitespace-nowrap text-[10px] font-normal leading-[normal]"
      >
        <span className="font-semibold">{message.lead}</span> {message.line1}
        <br />
        {message.line2}
      </p>

      {dialog && (
        <GoalDialog
          mode={dialog}
          goal={goal}
          onClose={() => setDialog(null)}
          onAdd={(amount) => {
            const next = { ...goal, saved: goal.saved + amount };
            commit(next, {
              lead: "Nice!",
              line1: `You added ${formatAmount(amount)}.`,
              line2: toGo(next.saved, next.target),
            });
          }}
          onSetTarget={(target) =>
            commit(
              { ...goal, target },
              { lead: "Target updated.", line1: `New goal: ${formatAmount(target)}.`, line2: toGo(goal.saved, target) },
            )
          }
          onReset={() =>
            commit({ ...goal, saved: 0 }, { lead: "Fresh start.", line1: "Progress reset.", line2: "Every step counts." })
          }
        />
      )}
    </section>
  );
}
