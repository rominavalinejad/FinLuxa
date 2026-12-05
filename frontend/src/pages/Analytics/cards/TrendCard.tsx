import { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { monthLabel } from "../../../lib/analyticsMath";
import { formatMoney } from "../../../lib/money";
import type { MonthlyTotals } from "../../../types/analytics";
import { BarChartIcon } from "../icons";
import AnalyticsCard from "./AnalyticsCard";

const COLORS = { income: "#1bb77b", expense: "#d22225", net: "#9672f9", grid: "#eef0f3", muted: "#939393" };
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const LEGEND = [
  { label: "Income", color: COLORS.income },
  { label: "Expense", color: COLORS.expense },
  { label: "Net Flow", color: COLORS.net },
];

interface TrendCardProps {
  months: MonthlyTotals[];
  symbol: string;
}

/** Income and expense bars per month, with the net flow as a line on top. */
export default function TrendCard({ months, symbol }: TrendCardProps) {
  const rows = useMemo(
    () =>
      months.map((month) => ({
        label: monthLabel(month.period),
        income: month.income,
        expense: month.expense,
        net: month.income - month.expense,
      })),
    [months],
  );

  return (
    <AnalyticsCard
      title="Income vs Expense"
      subtitle="Monthly totals, with your net flow on top."
      icon={<BarChartIcon className="size-[15px]" />}
      tone="brand"
      action={
        <div className="flex items-center gap-[14px] pt-[4px] text-[8px] font-normal leading-[normal] text-muted">
          {LEGEND.map((item) => (
            <span key={item.label} className="flex items-center gap-[5px]">
              <i className="block size-[6px] rounded-full" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      }
    >
      <div className="mt-[18px] h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={COLORS.grid} vertical={false} />
            <ReferenceLine y={0} stroke="#e6e8ec" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 8, fill: COLORS.muted }} />
            <YAxis
              width={40}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 8, fill: COLORS.muted }}
              tickFormatter={(value: number) => compact.format(value)}
            />
            <Tooltip
              cursor={{ fill: "rgba(147,147,147,0.08)" }}
              formatter={(value, name) => [formatMoney(Number(value), symbol), String(name)]}
              contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e9ecf1" }}
              labelStyle={{ fontWeight: 600 }}
            />
            <Bar name="Income" dataKey="income" fill={COLORS.income} radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false} />
            <Bar name="Expense" dataKey="expense" fill={COLORS.expense} radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false} />
            <Line
              name="Net Flow"
              dataKey="net"
              stroke={COLORS.net}
              strokeWidth={2}
              dot={{ r: 2.5, fill: "#ffffff", stroke: COLORS.net, strokeWidth: 1.5 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </AnalyticsCard>
  );
}
