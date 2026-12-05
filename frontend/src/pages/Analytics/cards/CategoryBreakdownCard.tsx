import { useMemo, useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { categorySlices, monthLabel, periodKey } from "../../../lib/analyticsMath";
import { formatAmount, formatPercent } from "../../../lib/format";
import { formatMoney } from "../../../lib/money";
import type { CategoryMonthAmount } from "../../../types/analytics";
import type { Period } from "../../../types/home";
import type { TransactionType } from "../../../types/transactions";
import { getCategoryStyle } from "../../Home/cards/categoryStyle";
import { MonthSelect, SegmentedPills } from "../controls";
import { PieChartIcon } from "../icons";
import AnalyticsCard from "./AnalyticsCard";

const DONUT_SIZE = 150;
// Expense categories reuse the Home colours; income categories share one colour there, so a local palette tells them apart.
const INCOME_PALETTE = ["#1bb77b", "#2560ea", "#9672f9", "#ea7a25", "#25c6ea"];
const EMPTY_COLOR = "rgba(147, 147, 147, 0.2)";

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: "expense", label: "Expenses" },
  { value: "income", label: "Income" },
];

interface CategoryBreakdownCardProps {
  /** The 12 months of the page, oldest first. */
  periods: Period[];
  categories: CategoryMonthAmount[];
  /** Month the card starts on (the app-wide month, if it is inside the window). */
  initialPeriod: Period;
  symbol: string;
}

/** Donut + ranked list of the categories of one month, for expenses or for income. */
export default function CategoryBreakdownCard({ periods, categories, initialPeriod, symbol }: CategoryBreakdownCardProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [monthKey, setMonthKey] = useState(() => {
    const wanted = periodKey(initialPeriod);
    return periods.some((period) => periodKey(period) === wanted) ? wanted : periodKey(periods[periods.length - 1]);
  });

  const period = periods.find((item) => periodKey(item) === monthKey) ?? periods[periods.length - 1];
  const slices = useMemo(() => categorySlices(categories, period, type), [categories, period, type]);
  const total = slices.reduce((sum, slice) => sum + slice.amount, 0);

  const colorOf = (categoryId: string, index: number) =>
    type === "expense" ? getCategoryStyle(categoryId).color : INCOME_PALETTE[index % INCOME_PALETTE.length];

  const pieData =
    total > 0
      ? slices.map((slice, index) => ({ name: slice.name, value: slice.amount, color: colorOf(slice.categoryId, index) }))
      : [{ name: "empty", value: 1, color: EMPTY_COLOR }];

  const monthOptions = [...periods].reverse().map((item) => ({ value: periodKey(item), label: monthLabel(item) }));

  return (
    <AnalyticsCard
      title="Category Breakdown"
      subtitle="Where your money came from or went in a month."
      icon={<PieChartIcon className="size-[15px]" />}
      tone="netflow"
      action={<MonthSelect label="Month" value={monthKey} options={monthOptions} onChange={setMonthKey} />}
    >
      <div className="mt-[16px]">
        <SegmentedPills label="Category type" value={type} options={TYPE_OPTIONS} onChange={setType} />
      </div>

      {slices.length === 0 ? (
        <p className="flex h-[170px] items-center justify-center text-[10px] font-normal text-muted">
          No {type === "expense" ? "expenses" : "income"} recorded for {monthLabel(period)}.
        </p>
      ) : (
        <div className="mt-[18px] flex items-center gap-[28px]">
          <div className="relative shrink-0" style={{ width: DONUT_SIZE, height: DONUT_SIZE }}>
            <PieChart width={DONUT_SIZE} height={DONUT_SIZE} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <Pie
                data={pieData}
                dataKey="value"
                cx={DONUT_SIZE / 2}
                cy={DONUT_SIZE / 2}
                innerRadius={50}
                outerRadius={70}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                isAnimationActive={false}
              >
                {pieData.map((slice) => (
                  <Cell key={slice.name} fill={slice.color} />
                ))}
              </Pie>
            </PieChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[13px] font-semibold leading-[normal]">{formatAmount(total)}</span>
              <span className="mt-[2px] text-[8px] font-normal leading-[normal] text-muted">
                Total {type === "expense" ? "expenses" : "income"}
              </span>
            </div>
          </div>

          <ul className="flex min-w-0 flex-1 flex-col gap-[12px]">
            {slices.slice(0, 6).map((slice, index) => (
              <li key={slice.categoryId} className="flex items-center gap-[10px]">
                <i className="block size-[8px] shrink-0 rounded-full" style={{ backgroundColor: colorOf(slice.categoryId, index) }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] font-normal leading-[normal]">{slice.name}</p>
                  <p className="mt-[1px] truncate text-[8px] font-normal leading-[normal] text-muted">
                    {formatMoney(slice.amount, symbol)}
                  </p>
                </div>
                <span className="text-[10px] font-semibold leading-[normal]">{formatPercent(slice.percent)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AnalyticsCard>
  );
}
