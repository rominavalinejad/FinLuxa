import type { Period } from "./home";
import type { TransactionType } from "./transactions";

/** Data contract of the Analytics page (to be mirrored by FastAPI + Brain later). */

export interface MonthlyTotals {
  period: Period;
  income: number;
  expense: number;
}

/** Total of one category in one month (income and expense categories are separate lists). */
export interface CategoryMonthAmount {
  period: Period;
  type: TransactionType;
  categoryId: string;
  name: string;
  amount: number;
}

export interface AnalyticsData {
  /** Always 12 entries: the current month and the 11 before it, oldest first. */
  months: MonthlyTotals[];
  categories: CategoryMonthAmount[];
  /** Expenses per day of the month. Key = "YYYY-MM", index 0 = day 1, length = days in that month. */
  dailyExpenses: Record<string, number[]>;
}
