import type { BudgetItem, Period } from "../types/home";
import { USE_MOCK, apiGet } from "./client";
import { getMockBudgets } from "./mock/homeMock";

/**
 * Single entry point for the Budget page ("View all" on Home).
 * The real endpoint does not exist yet in api/main.py (Brain has check_budget_status), so the
 * path below is a placeholder and only the mock mode works for now.
 */
export async function fetchBudgets(period: Period): Promise<BudgetItem[]> {
  if (USE_MOCK) return getMockBudgets(period);
  return apiGet<BudgetItem[]>(`/budgets?year=${period.year}&month=${period.month}`);
}
