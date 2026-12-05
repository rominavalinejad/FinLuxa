import { useMemo, useState } from "react";
import { CalendarIcon } from "../../components/icons";
import { usePeriod } from "../../context/PeriodContext";
import { useAnalytics } from "../../hooks/useAnalytics";
import { RANGE_OPTIONS, type RangeMonths, monthLabel, summarizeRange } from "../../lib/analyticsMath";
import { formatPeriod } from "../../lib/date";
import { currencySymbol, formatMoney } from "../../lib/money";
import { PiggyBankIcon } from "../AiInsights/icons";
import { ArrowDownIcon, ArrowUpIcon } from "../Transactions/icons";
import CategoryBreakdownCard from "./cards/CategoryBreakdownCard";
import DailyPatternCard from "./cards/DailyPatternCard";
import PeakMonthsCard from "./cards/PeakMonthsCard";
import StatCard from "./cards/StatCard";
import TrendCard from "./cards/TrendCard";
import { SegmentedPills } from "./controls";

const RANGE_PILLS = RANGE_OPTIONS.map((count) => ({ value: count, label: `${count}M` }));

/**
 * Figma-less page (designed from the patterns of AI Insights / Transactions, as the owner asked).
 * Full content width (1002px), first block 24px under the Header, 28px between sections, 20px between cards.
 * The time range (3 / 6 / 12 months) drives the stat cards, the trend and the peak months;
 * the category breakdown and the daily pattern have their own month selectors.
 * Everything here is mock data for now (see api/mock/analyticsMock.ts).
 */
export default function AnalyticsPage() {
  const { data, currency, loading, error } = useAnalytics();
  const { period } = usePeriod();
  const [range, setRange] = useState<RangeMonths>(6);

  const allMonths = data?.months;
  const rangeMonths = useMemo(() => (allMonths ?? []).slice(-range), [allMonths, range]);
  const summary = useMemo(() => summarizeRange(rangeMonths), [rangeMonths]);

  if (error) return <p role="alert">{error}</p>;
  if (loading && !data) return <p>Loading…</p>;
  if (!data || rangeMonths.length === 0) return null;

  const symbol = currencySymbol(currency);
  const periods = data.months.map((month) => month.period);
  const first = rangeMonths[0].period;
  const last = rangeMonths[rangeMonths.length - 1].period;
  const caption = `Average over the last ${rangeMonths.length} months`;

  return (
    <div className="flex flex-col gap-[28px] pt-[24px]">
      <div className="flex flex-col gap-[16px]">
        <div className="flex items-center justify-between gap-[16px]">
          <p className="text-[10px] font-normal leading-[normal] text-muted">
            Showing {monthLabel(first)} – {monthLabel(last)}
          </p>
          <SegmentedPills label="Time range" value={range} options={RANGE_PILLS} onChange={setRange} size="md" />
        </div>

        <div className="grid grid-cols-4 gap-[20px]">
          <StatCard
            title="Avg. Monthly Income"
            value={formatMoney(Math.round(summary.avgIncome), symbol)}
            caption={caption}
            tone="brand"
            icon={<ArrowUpIcon className="size-[14px]" />}
          />
          <StatCard
            title="Avg. Monthly Expense"
            value={formatMoney(Math.round(summary.avgExpense), symbol)}
            caption={caption}
            tone="expense"
            icon={<ArrowDownIcon className="size-[14px]" />}
          />
          <StatCard
            title="Savings Rate"
            value={`${summary.savingsRatePercent}%`}
            caption={summary.savingsRatePercent >= 0 ? "Share of your income you kept" : "You spent more than you earned"}
            tone="netflow"
            icon={<PiggyBankIcon className="size-[14px]" />}
          />
          <StatCard
            title="Costliest Month"
            value={summary.peak ? formatPeriod(summary.peak.period) : "—"}
            caption={summary.peak ? `${formatMoney(summary.peak.expense, symbol)} spent` : "No expenses recorded"}
            tone="navy"
            icon={<CalendarIcon className="size-[14px]" />}
          />
        </div>
      </div>

      <TrendCard months={rangeMonths} symbol={symbol} />

      <div className="grid grid-cols-2 items-stretch gap-[20px]">
        <CategoryBreakdownCard periods={periods} categories={data.categories} initialPeriod={period} symbol={symbol} />
        <PeakMonthsCard months={rangeMonths} summary={summary} symbol={symbol} />
      </div>

      <DailyPatternCard periods={periods} dailyExpenses={data.dailyExpenses} symbol={symbol} />
    </div>
  );
}
