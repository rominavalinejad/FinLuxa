import { useMemo } from "react";
import { monthLabel, rankByExpense, type RangeSummary } from "../../../lib/analyticsMath";
import { formatMoney } from "../../../lib/money";
import type { MonthlyTotals } from "../../../types/analytics";
import { TrophyIcon } from "../icons";
import AnalyticsCard from "./AnalyticsCard";

interface PeakMonthsCardProps {
  months: MonthlyTotals[];
  summary: RangeSummary;
  symbol: string;
}

/** The months of the selected range ranked by total expense, highest first. */
export default function PeakMonthsCard({ months, summary, symbol }: PeakMonthsCardProps) {
  const ranked = useMemo(() => rankByExpense(months), [months]);
  const top = ranked[0]?.expense ?? 0;

  return (
    <AnalyticsCard
      title="Peak Expense Months"
      subtitle="Months ranked by total expense."
      icon={<TrophyIcon className="size-[15px]" />}
      tone="expense"
    >
      {top === 0 ? (
        <p className="flex h-[200px] items-center justify-center text-[10px] font-normal text-muted">
          No expenses recorded in this period.
        </p>
      ) : (
        <ul className="mb-[16px] mt-[18px] flex flex-col gap-[10px]">
          {ranked.map((month, index) => (
            <li key={monthLabel(month.period)} className="flex items-center gap-[12px]">
              <span className="w-[50px] shrink-0 text-[9px] font-normal leading-[normal] text-muted">
                {monthLabel(month.period)}
              </span>
              <div className="h-[10px] min-w-0 flex-1 rounded-full bg-muted/15">
                <div
                  className="h-full rounded-full bg-expense"
                  style={{ width: `${(month.expense / top) * 100}%`, opacity: index === 0 ? 1 : 0.45 }}
                />
              </div>
              <span className="w-[104px] shrink-0 text-right text-[10px] font-semibold leading-[normal]">
                {formatMoney(month.expense, symbol)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {summary.peak && (
        <p className="mt-auto flex items-start gap-[10px] rounded-[10px] bg-[#eaf7f3] px-[14px] py-[12px] text-[10px] font-normal leading-[1.6]">
          <TrophyIcon className="mt-[1px] size-[14px] shrink-0 text-brand" />
          <span>
            <b className="font-semibold">{monthLabel(summary.peak.period)}</b> was your costliest month
            {summary.peakAboveAveragePercent > 0
              ? `, ${summary.peakAboveAveragePercent}% above your monthly average.`
              : "."}
          </span>
        </p>
      )}
    </AnalyticsCard>
  );
}
