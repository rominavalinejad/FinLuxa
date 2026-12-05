import { lastMonths, periodKey } from "../../lib/analyticsMath";
import type { AnalyticsData, CategoryMonthAmount, MonthlyTotals } from "../../types/analytics";

const M = 1_000_000;

// [income, expense], oldest first. The last 6 rows are the Home "Monthly Overview" mock
// (current month = income 50M, expense 26.5M), the first 6 continue the same story backwards.
const TOTALS: [number, number][] = [
  [26 * M, 20 * M],
  [28 * M, 21 * M],
  [27 * M, 21.5 * M],
  [31 * M, 24 * M],
  [29 * M, 22 * M],
  [32 * M, 23 * M],
  [30 * M, 22 * M],
  [42 * M, 28 * M],
  [38 * M, 25 * M],
  [40 * M, 30 * M],
  [48 * M, 27 * M],
  [50 * M, 26.5 * M],
];

// Base shares = the current month of the Home mock (Housing 10M, Food 5M, ... = 26.5M).
const INCOME_CATEGORIES = [
  { id: "salary", name: "Salary", weight: 30 },
  { id: "freelance", name: "Freelance", weight: 20 },
];
const EXPENSE_CATEGORIES = [
  { id: "housing", name: "Housing", weight: 10 },
  { id: "food", name: "Food", weight: 5 },
  { id: "transport", name: "Transport", weight: 3 },
  { id: "entertainment", name: "Entertainment", weight: 2.5 },
  { id: "other", name: "Other", weight: 6 },
];

/** Splits `total` by weights (rounded to 10,000); the rounding remainder goes to the item at `absorb`. */
function split(total: number, weights: number[], absorb = 0): number[] {
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const parts = weights.map((weight) => Math.round((total * weight) / weightSum / 10_000) * 10_000);
  parts[absorb] += total - parts.reduce((a, b) => a + b, 0);
  return parts;
}

/** Deterministic pseudo-random number in [0, 1): the mock never changes between reloads. */
const hash = (a: number, b: number) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;

/** Day-by-day expenses that add up to `total`: some quiet days, and a rent spike on day 5. */
function dailySeries(total: number, days: number, seed: number): number[] {
  const weights = Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    if (day === 5) return 8;
    const value = hash(seed + 1, day);
    return value < 0.3 ? 0 : 0.4 + value;
  });
  return split(total, weights, 4);
}

export function getMockAnalytics(): AnalyticsData {
  const periods = lastMonths(TOTALS.length);
  const months: MonthlyTotals[] = [];
  const categories: CategoryMonthAmount[] = [];
  const dailyExpenses: Record<string, number[]> = {};

  periods.forEach((period, monthIndex) => {
    const [income, expense] = TOTALS[monthIndex];
    months.push({ period, income, expense });

    const isCurrent = monthIndex === periods.length - 1;
    // Older months vary a little around the base shares; the current month uses them exactly.
    const weigh = (base: number, categoryIndex: number) =>
      isCurrent ? base : base * (1 + (((monthIndex * 7 + categoryIndex * 3) % 5) - 2) * 0.05);

    const incomeParts = split(income, INCOME_CATEGORIES.map((item, i) => weigh(item.weight, i)));
    INCOME_CATEGORIES.forEach((item, i) =>
      categories.push({ period, type: "income", categoryId: item.id, name: item.name, amount: incomeParts[i] }),
    );

    const expenseParts = split(expense, EXPENSE_CATEGORIES.map((item, i) => weigh(item.weight, i)));
    EXPENSE_CATEGORIES.forEach((item, i) =>
      categories.push({ period, type: "expense", categoryId: item.id, name: item.name, amount: expenseParts[i] }),
    );

    const daysInMonth = new Date(period.year, period.month, 0).getDate();
    dailyExpenses[periodKey(period)] = dailySeries(expense, daysInMonth, monthIndex);
  });

  return { months, categories, dailyExpenses };
}
