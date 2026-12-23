import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { appliedStrategies, loadDismissed, saveDismissed } from "../../../lib/aiInsightsState";
import { formatMoney } from "../../../lib/money";
import type { Strategy } from "../../../types/aiInsights";
import type { ToastMessage } from "../../Transactions/cards/Toast";
import { CloseIcon } from "../../Transactions/icons";
import { BotIcon, CheckIcon, EyeIcon, LockIcon, PiggyBankIcon, RepeatIcon, RocketIcon, TrendingUpIcon, UtensilsIcon, ZapIcon } from "../icons";
import { CapDialog, GoalDialog, RecurringDialog } from "./StrategyDialogs";

const CARD = "rounded-[20.746px] bg-white shadow-[2.9px_1.91px_6.78px_0_rgba(0,0,0,0.15)]";

type Tone = "orange" | "purple" | "green";

const TONES: Record<Tone, { tint: string; text: string; button: string }> = {
  orange: { tint: "bg-[#ea7a25]/15 text-[#ea7a25]", text: "text-[#ea7a25]", button: "bg-brand" },
  purple: { tint: "bg-netflow/15 text-netflow", text: "text-netflow", button: "bg-sidebar" },
  green: { tint: "bg-brand/15 text-brand", text: "text-brand", button: "bg-brand" },
};

interface StrategyCardProps {
  tone: Tone;
  icon: ReactNode;
  eyebrow: string;
  title: string;
  badge: ReactNode;
  body: ReactNode;
  statLabel: string;
  statValue: string;
  statIcon: ReactNode;
  action: { label: string; doneLabel: string; icon: ReactNode; onClick: () => void };
  /** True once the suggestion was applied: the button shows `doneLabel` and is disabled. */
  done: boolean;
  onDismiss: () => void;
}

function StrategyCard({ tone, icon, eyebrow, title, badge, body, statLabel, statValue, statIcon, action, done, onDismiss }: StrategyCardProps) {
  const colors = TONES[tone];
  const buttonClass = `flex h-[34px] min-w-0 flex-1 items-center justify-center gap-[7px] rounded-[7px] text-[10px] font-semibold leading-[normal] text-white outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-70 ${colors.button}`;

  return (
    <article className={`${CARD} flex flex-col px-[24px] pb-[22px] pt-[22px]`}>
      <header className="flex items-start gap-[12px]">
        <span className={`flex size-[36px] shrink-0 items-center justify-center rounded-[8px] ${colors.tint}`}>{icon}</span>
        <div className="min-w-0 flex-1">
          <p className={`text-[9px] font-semibold leading-[normal] ${colors.text}`}>{eyebrow}</p>
          <h3 className="mt-[3px] text-[15px] font-semibold leading-[1.25]">{title}</h3>
        </div>
        <span className={`shrink-0 whitespace-nowrap rounded-full px-[9px] py-[3px] text-[8px] font-semibold leading-[normal] ${colors.tint}`}>
          {badge}
        </span>
      </header>

      <p className="mt-[18px] text-[10px] font-normal leading-[1.7] text-ink/70">{body}</p>

      <div className="mt-[18px] flex h-[62px] items-center justify-between rounded-[10px] bg-page px-[14px]">
        <div>
          <p className="text-[8px] font-normal leading-[normal] text-muted">{statLabel}</p>
          <p className={`mt-[3px] text-[15px] font-semibold leading-[normal] ${colors.text}`}>{statValue}</p>
        </div>
        <span className={`flex size-[32px] items-center justify-center rounded-full ${colors.tint}`}>{statIcon}</span>
      </div>

      <div className="mt-auto flex gap-[10px] pt-[18px]">
        <button type="button" disabled={done} onClick={action.onClick} className={buttonClass}>
          {done ? <CheckIcon className="size-[13px]" /> : action.icon}
          {done ? action.doneLabel : action.label}
        </button>
        <button
          type="button"
          aria-label="Dismiss suggestion"
          onClick={onDismiss}
          className="flex size-[34px] shrink-0 items-center justify-center rounded-[7px] border border-[#e9ecf1] text-muted outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <CloseIcon className="size-[13px]" />
        </button>
      </div>
    </article>
  );
}

const joinNames = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

interface StrategiesSectionProps {
  strategies: Strategy[];
  symbol: string;
  onToast: (toast: ToastMessage) => void;
}

/**
 * "Targeted Autonomous Strategies": up to three suggestion cards of equal height.
 * - Apply Spending Cap  -> sets the category's budget limit (visible on Home and on the Budget page).
 * - Review Recurring    -> lists the repeated expenses with a shortcut to each one in Transactions.
 * - Set as Goal         -> adds part of the surplus to the saving goal (the Home Saving Goal card).
 * - ×                   -> hides the suggestion (remembered after a reload; "Restore" brings them back).
 */
export default function StrategiesSection({ strategies, symbol, onToast }: StrategiesSectionProps) {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState<Set<string>>(() => new Set(loadDismissed()));
  const [applied, setApplied] = useState<Set<string>>(() => new Set(appliedStrategies));
  const [dialogId, setDialogId] = useState<string | null>(null);

  const visible = strategies.filter((strategy) => !dismissed.has(strategy.id));
  const dismissedCount = strategies.length - visible.length;
  const active = strategies.find((strategy) => strategy.id === dialogId) ?? null;

  function dismiss(id: string) {
    const next = new Set(dismissed);
    next.add(id);
    setDismissed(next);
    saveDismissed([...next]);
  }

  function restoreAll() {
    setDismissed(new Set());
    saveDismissed([]);
  }

  function markApplied(id: string) {
    appliedStrategies.add(id);
    setApplied(new Set(appliedStrategies));
  }

  function renderStrategy(strategy: Strategy): ReactNode {
    const common = { done: applied.has(strategy.id), onDismiss: () => dismiss(strategy.id) };
    const open = () => setDialogId(strategy.id);

    switch (strategy.kind) {
      case "foodOutliers":
        return (
          <StrategyCard
            key={strategy.id}
            {...common}
            tone="orange"
            icon={<UtensilsIcon className="size-[18px]" />}
            eyebrow="Spend volatility"
            title={`${strategy.categoryName} Outliers`}
            badge={
              <span className="inline-flex items-center gap-[3px]">
                <TrendingUpIcon className="size-[9px]" />+{strategy.changePercent}%
              </span>
            }
            body={
              <>
                {strategy.categoryName} costs escalated to <b className="font-semibold text-ink">{formatMoney(strategy.amount, symbol)}</b> this
                cycle. Skipping two midweek delivery meals reclaims capital with zero lifestyle impact.
              </>
            }
            statLabel="Estimated monthly recovery"
            statValue={`+${formatMoney(strategy.monthlyRecovery, symbol)}`}
            statIcon={<PiggyBankIcon className="size-[16px]" />}
            action={{ label: "Apply Spending Cap", doneLabel: "Cap applied", icon: <LockIcon className="size-[13px]" />, onClick: open }}
          />
        );
      case "recurring":
        return (
          <StrategyCard
            key={strategy.id}
            {...common}
            done={false}
            tone="purple"
            icon={<RepeatIcon className="size-[18px]" />}
            eyebrow="Recurring audit"
            title="Recurring Expenses"
            badge={`${strategy.items.length} Detected`}
            body={
              <>
                <b className="font-semibold text-ink">{strategy.items.length} expenses</b> repeated across the last {strategy.monthsObserved} months:{" "}
                {joinNames(strategy.items.map((item) => item.title))}.
              </>
            }
            statLabel="Monthly recurring total"
            statValue={formatMoney(strategy.monthlyTotal, symbol)}
            statIcon={<RepeatIcon className="size-[16px]" />}
            action={{ label: "Review Recurring", doneLabel: "", icon: <EyeIcon className="size-[13px]" />, onClick: open }}
          />
        );
      case "surplus":
        return (
          <StrategyCard
            key={strategy.id}
            {...common}
            tone="green"
            icon={<RocketIcon className="size-[18px]" />}
            eyebrow="Goal velocity"
            title="Surplus Allocation"
            badge={`+${strategy.monthsAhead} Months Fast`}
            body={
              <>
                Net Flow surplus is <b className="font-semibold text-ink">+{formatMoney(strategy.netFlow, symbol)}</b>. Committing {strategy.commitPercent}%
                triggers early completion of your {strategy.goalName}.
              </>
            }
            statLabel="Suggested stash deposit"
            statValue={formatMoney(strategy.depositAmount, symbol)}
            statIcon={<ZapIcon className="size-[16px]" />}
            action={{ label: "Set as Goal", doneLabel: "Goal funded", icon: <RocketIcon className="size-[13px]" />, onClick: open }}
          />
        );
    }
  }

  const restoreButton = dismissedCount > 0 && (
    <button
      type="button"
      onClick={restoreAll}
      className="rounded-full bg-muted/15 px-[12px] py-[5px] text-[9px] font-semibold leading-[normal] text-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand"
    >
      Restore {dismissedCount} dismissed
    </button>
  );

  return (
    <section aria-label="Targeted strategies">
      <div className="flex items-center justify-between gap-[12px]">
        <h2 className="flex items-center gap-[10px] text-[15px] font-semibold leading-[normal]">
          <span className="flex size-[27.571px] items-center justify-center rounded-[3.523px] bg-netflow/15 text-netflow">
            <BotIcon className="size-[15px]" />
          </span>
          Targeted Autonomous Strategies
        </h2>
        {restoreButton}
      </div>

      {visible.length === 0 ? (
        <p className="mt-[16px] rounded-[20.746px] bg-white px-[24px] py-[28px] text-center text-[10px] text-muted shadow-[2.9px_1.91px_6.78px_0_rgba(0,0,0,0.15)]">
          No open suggestions. Refresh insights to run a new analysis
          {dismissedCount > 0 ? ", or restore the ones you dismissed." : "."}
        </p>
      ) : (
        <div className="mt-[16px] grid grid-cols-3 items-stretch gap-[20px]">{visible.map(renderStrategy)}</div>
      )}

      {active?.kind === "foodOutliers" && (
        <CapDialog
          strategy={active}
          symbol={symbol}
          onClose={() => setDialogId(null)}
          onApplied={(cap) => {
            markApplied(active.id);
            onToast({
              message: `Cap of ${formatMoney(cap, symbol)} set for ${active.categoryName}`,
              actionLabel: "View budgets",
              onAction: () => navigate("/budget"),
            });
          }}
        />
      )}
      {active?.kind === "surplus" && (
        <GoalDialog
          strategy={active}
          symbol={symbol}
          onClose={() => setDialogId(null)}
          onApplied={(amount) => {
            markApplied(active.id);
            onToast({
              message: `${formatMoney(amount, symbol)} added to your saving goal`,
              actionLabel: "View on Home",
              onAction: () => navigate("/"),
            });
          }}
        />
      )}
      {active?.kind === "recurring" && (
        <RecurringDialog strategy={active} symbol={symbol} onClose={() => setDialogId(null)} />
      )}
    </section>
  );
}
