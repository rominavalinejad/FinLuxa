import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { fetchBudgets, setBudgetLimit } from "../../../api/budgets";
import Modal from "../../../components/Modal";
import { usePeriod } from "../../../context/PeriodContext";
import { formatAmount } from "../../../lib/format";
import { formatMoney } from "../../../lib/money";
import { loadGoal, saveGoal } from "../../../lib/savingGoal";
import { transactionsLink } from "../../../lib/transactionLinks";
import type { Strategy } from "../../../types/aiInsights";

type FoodOutliers = Extract<Strategy, { kind: "foodOutliers" }>;
type Surplus = Extract<Strategy, { kind: "surplus" }>;
type Recurring = Extract<Strategy, { kind: "recurring" }>;

const INPUT =
  "h-[36px] w-full rounded-[7px] border border-[#e9ecf1] bg-white px-[14px] text-[12px] font-normal leading-[normal] outline-none placeholder:text-[10px] placeholder:text-muted/50 focus:border-brand";
const PRIMARY =
  "flex h-[34px] flex-1 items-center justify-center rounded-[7px] bg-sidebar text-[10px] font-semibold leading-[normal] text-white outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60";
const SECONDARY =
  "flex h-[34px] flex-1 items-center justify-center rounded-[7px] border border-[#e9ecf1] text-[10px] font-semibold leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand";
const ERROR = "mt-[4px] text-[9px] leading-[normal] text-expense";

const digitsOf = (raw: string) => raw.replace(/\D/g, "").slice(0, 12);
const asAmountText = (raw: string) => {
  const digits = digitsOf(raw);
  return digits ? formatAmount(Number(digits)) : "";
};
const parseAmount = (text: string) => Number(text.replace(/\D/g, ""));

function InfoRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex h-[32px] items-center justify-between text-[10px] leading-[normal]">
      <dt className="text-muted">{label}</dt>
      <dd className={strong ? "text-[12px] font-semibold" : "font-semibold"}>{value}</dd>
    </div>
  );
}

// ------------------------------------------------------------------
// Apply Spending Cap
// ------------------------------------------------------------------
interface CapDialogProps {
  strategy: FoodOutliers;
  symbol: string;
  onClose: () => void;
  onApplied: (cap: number) => void;
}

/** Sets the monthly budget limit of the category. The suggestion is this cycle's spend minus the estimated recovery. */
export function CapDialog({ strategy, symbol, onClose, onApplied }: CapDialogProps) {
  const { period } = usePeriod();
  const suggested = Math.max(strategy.amount - strategy.monthlyRecovery, 1);
  const [text, setText] = useState(formatAmount(suggested));
  const [currentLimit, setCurrentLimit] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchBudgets(period)
      .then((items) => {
        if (!cancelled) setCurrentLimit(items.find((item) => item.categoryId === strategy.categoryId)?.budget ?? null);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [period, strategy.categoryId]);

  const value = parseAmount(text);
  const monthlySaving = Math.max(strategy.amount - value, 0);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a cap greater than zero.");
      return;
    }
    setSaving(true);
    try {
      await setBudgetLimit(strategy.categoryId, value);
      onApplied(value);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not set the cap.");
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Cap ${strategy.categoryName} spending`}
      subtitle="Sets this category's monthly budget limit. You will see it on Home and on the Budget page."
      width={380}
      onClose={onClose}
    >
      <dl className="rounded-[12px] bg-page px-[16px] py-[4px]">
        <InfoRow label={`${strategy.categoryName} this cycle`} value={formatMoney(strategy.amount, symbol)} />
        {currentLimit !== null && <InfoRow label="Current monthly limit" value={formatMoney(currentLimit, symbol)} />}
      </dl>

      <form onSubmit={handleSubmit} noValidate className="mt-[16px]">
        <label htmlFor="cap-amount" className="mb-[8px] block text-[10px] font-semibold leading-[normal]">
          New monthly cap
        </label>
        <input
          id="cap-amount"
          autoFocus
          inputMode="numeric"
          value={text}
          onChange={(event) => {
            setText(asAmountText(event.target.value));
            setError(null);
          }}
          className={INPUT}
        />
        {error && <p className={ERROR}>{error}</p>}

        <div className="mt-[8px] flex items-center justify-between text-[9px] leading-[normal] text-muted">
          <button
            type="button"
            onClick={() => setText(formatAmount(suggested))}
            className="rounded-full px-[2px] font-semibold text-link outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Use suggestion ({formatAmount(suggested)})
          </button>
          {value > 0 && (
            <span>
              Saves <b className="font-semibold text-brand">{formatMoney(monthlySaving, symbol)}</b> vs. this cycle
            </span>
          )}
        </div>

        <div className="mt-[18px] flex gap-[10px]">
          <button type="button" onClick={onClose} className={SECONDARY}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={PRIMARY}>
            Apply cap
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------
// Set as Goal
// ------------------------------------------------------------------
interface GoalDialogProps {
  strategy: Surplus;
  symbol: string;
  onClose: () => void;
  onApplied: (amount: number) => void;
}

/** Moves part of the month's surplus into the saving goal (the same goal as the Home card). */
export function GoalDialog({ strategy, symbol, onClose, onApplied }: GoalDialogProps) {
  const [goal] = useState(loadGoal);
  const [text, setText] = useState(formatAmount(strategy.depositAmount));
  const [error, setError] = useState<string | null>(null);

  const value = parseAmount(text);
  const nextSaved = goal.saved + value;
  const nextPercent = Math.round((nextSaved / goal.target) * 100);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    saveGoal({ ...goal, saved: goal.saved + value });
    onApplied(value);
    onClose();
  }

  return (
    <Modal
      title={`Fund your ${strategy.goalName}`}
      subtitle={`Committing ${strategy.commitPercent}% of your ${formatMoney(strategy.netFlow, symbol)} surplus.`}
      width={380}
      onClose={onClose}
    >
      <dl className="rounded-[12px] bg-page px-[16px] py-[4px]">
        <InfoRow label="Saved so far" value={formatMoney(goal.saved, symbol)} />
        <InfoRow label="Target" value={formatMoney(goal.target, symbol)} />
      </dl>

      <form onSubmit={handleSubmit} noValidate className="mt-[16px]">
        <label htmlFor="goal-deposit" className="mb-[8px] block text-[10px] font-semibold leading-[normal]">
          Amount to deposit
        </label>
        <input
          id="goal-deposit"
          autoFocus
          inputMode="numeric"
          value={text}
          onChange={(event) => {
            setText(asAmountText(event.target.value));
            setError(null);
          }}
          className={INPUT}
        />
        {error && <p className={ERROR}>{error}</p>}

        {value > 0 && (
          <p className="mt-[10px] rounded-[10px] bg-[#eaf7f3] px-[12px] py-[8px] text-[10px] leading-[1.5]">
            Your goal would reach <b className="font-semibold">{formatMoney(nextSaved, symbol)}</b> ·{" "}
            <b className="font-semibold text-brand">{nextPercent}%</b>
          </p>
        )}

        <div className="mt-[18px] flex gap-[10px]">
          <button type="button" onClick={onClose} className={SECONDARY}>
            Cancel
          </button>
          <button type="submit" className={PRIMARY}>
            Add to goal
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------
// Review Recurring
// ------------------------------------------------------------------
interface RecurringDialogProps {
  strategy: Recurring;
  symbol: string;
  onClose: () => void;
}

/** The repeated expenses, each with a shortcut to its transactions. */
export function RecurringDialog({ strategy, symbol, onClose }: RecurringDialogProps) {
  return (
    <Modal
      title="Recurring expenses"
      subtitle={`${strategy.items.length} expenses repeated across the last ${strategy.monthsObserved} months.`}
      width={420}
      onClose={onClose}
    >
      <ul className="rounded-[12px] bg-page px-[16px] py-[4px]">
        {strategy.items.map((item) => (
          <li
            key={item.title}
            className="flex h-[40px] items-center gap-[12px] border-b border-ink/5 text-[10px] leading-[normal] last:border-b-0"
          >
            <span className="min-w-0 flex-1 truncate font-semibold">{item.title}</span>
            <span className="whitespace-nowrap">{formatMoney(item.amount, symbol)}</span>
            <Link
              to={transactionsLink({ search: item.title, type: "expense" })}
              onClick={onClose}
              className="rounded-full bg-netflow/10 px-[10px] py-[3px] text-[9px] font-semibold text-netflow outline-none transition-colors hover:bg-netflow/20 focus-visible:ring-2 focus-visible:ring-netflow"
            >
              Find
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-[12px] flex items-center justify-between text-[10px] leading-[normal]">
        <span className="text-muted">Monthly recurring total</span>
        <b className="text-[13px] font-semibold">{formatMoney(strategy.monthlyTotal, symbol)}</b>
      </p>

      <div className="mt-[18px] flex gap-[10px]">
        <button type="button" onClick={onClose} className={SECONDARY}>
          Close
        </button>
        <Link to={transactionsLink({ type: "expense" })} onClick={onClose} className={PRIMARY}>
          Show all expenses
        </Link>
      </div>
    </Modal>
  );
}
