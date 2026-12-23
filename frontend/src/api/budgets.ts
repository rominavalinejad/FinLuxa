import type { BudgetItem, Period } from "../types/home";
import { USE_MOCK, apiGet } from "./client";
import { getMockBudgets, setMockBudget } from "./mock/homeMock";

/**
 * Single entry point for the Budget page ("View all" on Home) and for budget changes.
 * The real endpoints do not exist yet in api/main.py (Brain has check_budget_status and
 * BudgetAllocationRepository), so the paths below are placeholders and only the mock mode works for now.
 */
const NOT_READY = "Budget endpoints are not implemented in the backend yet.";

export async function fetchBudgets(period: Period): Promise<BudgetItem[]> {
  if (USE_MOCK) return getMockBudgets(period);
  return apiGet<BudgetItem[]>(`/budgets?year=${period.year}&month=${period.month}`);
}

/** Sets the monthly spending limit of one category (used by "Apply Spending Cap" in AI Insights). */
export async function setBudgetLimit(categoryId: string, limit: number): Promise<void> {
  if (!USE_MOCK) throw new Error(NOT_READY);
  if (!Number.isFinite(limit) || limit <= 0) throw new Error("The limit must be greater than zero.");
  setMockBudget(categoryId, limit);
}
