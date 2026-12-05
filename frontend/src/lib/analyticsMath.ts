import type { AnalyticsData, CategoryMonthAmount, MonthlyTotals } from "../types/analytics";
import type { Period } from "../types/home";
import type { TransactionType } from "../types/transactions";

export const RANGE_OPTIONS = [3, 6, 12] as const;
export type RangeMonths = (typeof RANGE_OPTIONS)[number];

/** "2026-09" */
export const periodKey = ({ year, month }: Period) => `${year}-${String(month).padStart(2, "0")}`;

export const samePeriod = (a: Period, b: Period) => a.year === b.year && a.month === b.month;

/** The current month plus the ones before it, oldest first (current month last). */
export function lastMonths(count: number, now: Date = new Date()): Period[] {
  const result: Period[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    result.push({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }
  return result;
}

const shortMonth = new Intl.DateTimeFormat("en-US", { month: "short" });

/** { 2026, 9 } -> "Sep ’26" (the year is always shown: the 12-month window can span two years). */
export function monthLabel({ year, month }: Period): string {
  return `${shortMonth.format(new Date(year, month - 1, 1))} ’${String(year).slice(2)}`;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export interface RangeSummary {
  avgIncome: number;
  avgExpense: number;
  avgNetFlow: number;
  /** Share of the income that was kept, whole percent (can be negative). */
  savingsRatePercent: number;
  /** The month with the highest expense, or null when nothing was spent. */
  peak: MonthlyTotals | null;
  /** How far the peak month is above the average monthly expense, whole percent. */
  peakAboveAveragePercent: number;
}

export function summarizeRange(months: MonthlyTotals[]): RangeSummary {
  if (months.length === 0) {
    return { avgIncome: 0, avgExpense: 0, avgNetFlow: 0, savingsRatePercent: 0, peak: null, peakAboveAveragePercent: 0 };
  }
  const totalIncome = sum(months.map((month) => month.income));
  const totalExpense = sum(months.map((month) => month.expense));
  const avgExpense = totalExpense / months.length;
  const best = months.reduce((top, month) => (month.expense > top.expense ? month : top));
  const peak = best.expense > 0 ? best : null;

  return {
    avgIncome: totalIncome / months.length,
    avgExpense,
    avgNetFlow: (totalIncome - totalExpense) / months.length,
    savingsRatePercent: totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0,
    peak,
    peakAboveAveragePercent: peak && avgExpense > 0 ? Math.round((peak.expense / avgExpense - 1) * 100) : 0,
  };
}

/** Months ranked by expense, highest first. */
export function rankByExpense(months: MonthlyTotals[]): MonthlyTotals[] {
  return [...months].sort((a, b) => b.expense - a.expense);
}

export interface CategorySlice {
  categoryId: string;
  name: string;
  amount: number;
  /** Share of the month's total for this type, 0-100 with one decimal. */
  percent: number;
}

/** Categories of one type in one month, largest first. Categories with nothing in that month are left out. */
export function categorySlices(rows: CategoryMonthAmount[], period: Period, type: TransactionType): CategorySlice[] {
  const totals = new Map<string, { name: string; amount: number }>();
  for (const row of rows) {
    if (row.type !== type || !samePeriod(row.period, period)) continue;
    const current = totals.get(row.categoryId);
    totals.set(row.categoryId, { name: row.name, amount: (current?.amount ?? 0) + row.amount });
  }
  const total = sum([...totals.values()].map((item) => item.amount));
  return [...totals.entries()]
    .filter(([, item]) => item.amount > 0)
    .map(([categoryId, item]) => ({
      categoryId,
      name: item.name,
      amount: item.amount,
      percent: total > 0 ? Math.round((item.amount / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * One row per day for the line chart: { day, "2026-08": 120000, "2026-09": null, ... }.
 * A month shorter than the longest one gets null after its last day, so its line stops there.
 */
export function dailyChartData(
  dailyExpenses: AnalyticsData["dailyExpenses"],
  keys: string[],
): Record<string, number | null>[] {
  const longest = Math.max(0, ...keys.map((key) => dailyExpenses[key]?.length ?? 0));
  return Array.from({ length: longest }, (_, index) => {
    const row: Record<string, number | null> = { day: index + 1 };
    for (const key of keys) row[key] = dailyExpenses[key]?.[index] ?? null;
    return row;
  });
}
