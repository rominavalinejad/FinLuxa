import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dailyChartData, monthLabel, periodKey } from "../../../lib/analyticsMath";
import { formatMoney } from "../../../lib/money";
import type { AnalyticsData } from "../../../types/analytics";
import type { Period } from "../../../types/home";
import { LineChartIcon } from "../icons";
import AnalyticsCard from "./AnalyticsCard";

const MAX_MONTHS = 3;
const LINE_COLORS = ["#9672f9", "#1bb77b", "#ea7a25"];
const COLORS = { grid: "#eef0f3", muted: "#939393" };
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

interface DailyPatternCardProps {
  /** The 12 months of the page, oldest first. */
  periods: Period[];
  dailyExpenses: AnalyticsData["dailyExpenses"];
  symbol: string;
}

/** Day-by-day expenses of up to three months on one chart, to spot the days a month jumps. */
export default function DailyPatternCard({ periods, dailyExpenses, symbol }: DailyPatternCardProps) {
  const [selected, setSelected] = useState<string[]>(() => periods.slice(-MAX_MONTHS).map(periodKey));

  // Chronological order keeps each month on the same colour while the selection changes.
  const keys = useMemo(() => periods.map(periodKey).filter((key) => selected.includes(key)), [periods, selected]);
  const labelOf = useMemo(() => new Map(periods.map((period) => [periodKey(period), monthLabel(period)])), [periods]);
  const rows = useMemo(() => dailyChartData(dailyExpenses, keys), [dailyExpenses, keys]);
  const hasData = keys.some((key) => (dailyExpenses[key] ?? []).some((amount) => amount > 0));

  function toggle(key: string) {
    setSelected((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);
      return prev.length >= MAX_MONTHS ? prev : [...prev, key];
    });
  }

  return (
    <AnalyticsCard
      title="Daily Spending Pattern"
      subtitle={`Compare up to ${MAX_MONTHS} months day by day. Days without expenses count as zero.`}
      icon={<LineChartIcon className="size-[15px]" />}
      tone="netflow"
    >
      <div role="group" aria-label="Months to compare" className="mt-[16px] flex flex-wrap gap-[6px]">
        {periods.map((period) => {
          const key = periodKey(period);
          const isSelected = selected.includes(key);
          const disabled = !isSelected && selected.length >= MAX_MONTHS;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => toggle(key)}
              className={`flex h-[24px] items-center gap-[6px] rounded-full px-[12px] text-[8px] font-semibold leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-40 ${
                isSelected ? "bg-sidebar text-white" : "bg-muted/15 text-muted"
              }`}
            >
              {isSelected && (
                <i
                  aria-hidden="true"
                  className="block size-[6px] rounded-full"
                  style={{ backgroundColor: LINE_COLORS[keys.indexOf(key)] }}
                />
              )}
              {labelOf.get(key)}
            </button>
          );
        })}
      </div>

      {keys.length === 0 || !hasData ? (
        <p className="flex h-[200px] items-center justify-center text-[10px] font-normal text-muted">
          {keys.length === 0 ? "Select at least one month to see its daily pattern." : "No expenses recorded for the selected months."}
        </p>
      ) : (
        <div className="mt-[16px] h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid stroke={COLORS.grid} vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 8, fill: COLORS.muted }} />
              <YAxis
                width={40}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 8, fill: COLORS.muted }}
                tickFormatter={(value: number) => compact.format(value)}
              />
              <Tooltip
                labelFormatter={(day) => `Day ${day}`}
                formatter={(value, name) => [formatMoney(Number(value), symbol), String(name)]}
                contentStyle={{ fontSize: 10, borderRadius: 8, border: "1px solid #e9ecf1" }}
                labelStyle={{ fontWeight: 600 }}
              />
              {keys.map((key, index) => (
                <Line
                  key={key}
                  name={labelOf.get(key) ?? key}
                  dataKey={key}
                  stroke={LINE_COLORS[index]}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </AnalyticsCard>
  );
}
