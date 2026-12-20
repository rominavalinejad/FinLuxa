import { useMemo, useState } from "react";
import { usePeriod } from "../../context/PeriodContext";
import { useBudgets } from "../../hooks/useBudgets";
import { formatPeriod } from "../../lib/date";
import { currencySymbol, formatMoney } from "../../lib/money";
import type { BudgetItem } from "../../types/home";
import { PiggyBankIcon } from "../AiInsights/icons";
import { SegmentedPills } from "../Analytics/controls";
import StatCard from "../Analytics/cards/StatCard";
import { getCategoryStyle } from "../Home/cards/categoryStyle";
import SettingsCard from "../Settings/cards/SettingsCard";
import { ArrowDownIcon, ArrowUpIcon, BookmarkIcon } from "../Transactions/icons";

type Status = "on" | "near" | "over";
type Filter = "all" | Status;

const NEAR_LIMIT_PERCENT = 80;

function statusOf(item: BudgetItem): Status {
  if (item.percentUsed > 100) return "over";
  if (item.percentUsed >= NEAR_LIMIT_PERCENT) return "near";
  return "on";
}

const STATUS_STYLES: Record<Status, { label: string; chip: string }> = {
  on: { label: "On track", chip: "bg-brand/15 text-brand" },
  near: { label: "Near limit", chip: "bg-[#ea7a25]/15 text-[#ea7a25]" },
  over: { label: "Over limit", chip: "bg-expense/15 text-expense" },
};

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "on", label: "On track" },
  { value: "near", label: "Near limit" },
  { value: "over", label: "Over limit" },
];

/** "View all" on Home's Budget Overview. Designed from the app's existing patterns (no Figma frame yet). */
export default function BudgetPage() {
  const { data, currency, loading, error } = useBudgets();
  const { period } = usePeriod();
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(
    () => (data ?? []).filter((item) => filter === "all" || statusOf(item) === filter),
    [data, filter],
  );

  if (error) return <p role="alert">{error}</p>;
  if (loading && !data) return <p>Loading…</p>;
  if (!data) return null;

  const symbol = currencySymbol(currency);
  const totalBudget = data.reduce((sum, item) => sum + item.budget, 0);
  const totalSpent = data.reduce((sum, item) => sum + item.spent, 0);
  const remaining = totalBudget - totalSpent;
  const usedPercent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return (
    <div className="flex flex-col gap-[28px] pt-[24px]">
      <div className="flex flex-col gap-[16px]">
        <p className="text-[10px] font-normal leading-[normal] text-muted">Showing {formatPeriod(period)}</p>
        <div className="grid grid-cols-3 gap-[20px]">
          <StatCard
            title="Total Budget"
            value={formatMoney(totalBudget, symbol)}
            caption={`Across ${data.length} ${data.length === 1 ? "category" : "categories"}`}
            tone="navy"
            icon={<PiggyBankIcon className="size-[14px]" />}
          />
          <StatCard
            title="Total Spent"
            value={formatMoney(totalSpent, symbol)}
            caption={`${usedPercent}% of your budget used`}
            tone="expense"
            icon={<ArrowDownIcon className="size-[14px]" />}
          />
          <StatCard
            title={remaining >= 0 ? "Remaining" : "Over Budget"}
            value={formatMoney(Math.abs(remaining), symbol)}
            caption={remaining >= 0 ? "Still available this month" : "Spent more than the total budget"}
            tone={remaining >= 0 ? "brand" : "expense"}
            icon={<ArrowUpIcon className="size-[14px]" />}
          />
        </div>
      </div>

      <SettingsCard
        title="Category budgets"
        icon={<BookmarkIcon className="size-[18px]" />}
        action={<SegmentedPills label="Budget status" value={filter} options={FILTERS} onChange={setFilter} />}
      >
        {data.length === 0 ? (
          <p className="px-[32px] py-[40px] text-center text-[10px] text-muted">No budgets are set for this month yet.</p>
        ) : visible.length === 0 ? (
          <p className="px-[32px] py-[40px] text-center text-[10px] text-muted">No categories match this filter.</p>
        ) : (
          <ul>
            {visible.map((item) => {
              const style = getCategoryStyle(item.categoryId);
              const status = STATUS_STYLES[statusOf(item)];
              const over = item.percentUsed > 100;
              const fill = Math.min(Math.max(item.percentUsed, 0), 100);
              const left = item.budget - item.spent;
              return (
                <li
                  key={item.categoryId}
                  className="flex items-center gap-[20px] border-b border-[#eef0f3] px-[32px] py-[18px] last:border-b-0"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-[40px] shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${style.color}33` }}
                  >
                    {style.icon && <img src={style.icon} alt="" className="max-h-[60%] max-w-[60%]" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-[12px]">
                      <p className="truncate text-[12px] font-semibold leading-[normal]">{item.name}</p>
                      <p className="whitespace-nowrap text-[10px] font-normal leading-[normal] text-muted">
                        <b className="font-semibold text-ink">{formatMoney(item.spent, symbol)}</b> of{" "}
                        {formatMoney(item.budget, symbol)}
                      </p>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${item.name} budget used`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(fill)}
                      className="mt-[10px] h-[10px] rounded-full bg-muted/15"
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${fill}%`, backgroundColor: over ? "#d22225" : style.color }}
                      />
                    </div>
                    <p className="mt-[6px] text-[9px] font-normal leading-[normal] text-muted">
                      {left >= 0
                        ? `${formatMoney(left, symbol)} left`
                        : `${formatMoney(Math.abs(left), symbol)} over the limit`}
                    </p>
                  </div>

                  <div className="flex w-[84px] shrink-0 flex-col items-end gap-[6px]">
                    <span className="text-[15px] font-semibold leading-[normal]">{Number(item.percentUsed.toFixed(1))}%</span>
                    <span className={`rounded-full px-[9px] py-[2px] text-[8px] font-semibold leading-[normal] ${status.chip}`}>
                      {status.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SettingsCard>
    </div>
  );
}
