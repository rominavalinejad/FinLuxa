import type { Period } from "../types/home";
import type { Transaction } from "../types/transactions";
import { summarize } from "./transactionFilters";

/** What the Transactions summary cards are compared against. */
export type CompareMode = "lastMonth" | "avg3" | "lastYear";

export interface CompareOption {
  value: CompareMode;
  /** Ends the sentence "Compare to ...". */
  label: string;
  description: string;
}

export const COMPARE_OPTIONS: CompareOption[] = [
  { value: "lastMonth", label: "Last Month", description: "The month right before the selected one." },
  { value: "avg3", label: "3-Month Average", description: "The average of the 3 months before the selected one." },
  { value: "lastYear", label: "Same Month Last Year", description: "The same month, 12 months earlier." },
];

export const DEFAULT_COMPARE_MODE: CompareMode = "lastMonth";

export const compareLabel = (mode: CompareMode) =>
  COMPARE_OPTIONS.find((option) => option.value === mode)?.label ?? "Last Month";

const shift = ({ year, month }: Period, months: number): Period => {
  const d = new Date(year, month - 1 + months, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
};

/** Whole-percent change per card. `null` = nothing to compare with (the baseline is zero but the current value is not). */
export interface TotalsChange {
  income: number | null;
  expense: number | null;
  netFlow: number | null;
}

function changePercent(current: number, base: number): number | null {
  if (base === 0) return current === 0 ? 0 : null;
  return Math.round(((current - base) / Math.abs(base)) * 100);
}

export function compareTotals(list: Transaction[], period: Period, mode: CompareMode): TotalsChange {
  const current = summarize(list, period);
  let base: { income: number; expense: number; netFlow: number };

  if (mode === "avg3") {
    const months = [1, 2, 3].map((back) => summarize(list, shift(period, -back)));
    base = {
      income: months.reduce((sum, item) => sum + item.income, 0) / months.length,
      expense: months.reduce((sum, item) => sum + item.expense, 0) / months.length,
      netFlow: months.reduce((sum, item) => sum + item.netFlow, 0) / months.length,
    };
  } else {
    base = summarize(list, shift(period, mode === "lastYear" ? -12 : -1));
  }

  return {
    income: changePercent(current.income, base.income),
    expense: changePercent(current.expense, base.expense),
    netFlow: changePercent(current.netFlow, base.netFlow),
  };
}
