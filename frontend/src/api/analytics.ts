import type { AnalyticsData } from "../types/analytics";
import { USE_MOCK, apiGet } from "./client";
import { getMockAnalytics } from "./mock/analyticsMock";

/**
 * Single entry point for Analytics data.
 * The real endpoint does not exist yet in api/main.py (Brain already has the building blocks:
 * trend_last_months, group_by_category for expenses and incomes, daily_totals), so the path below
 * is a placeholder and only the mock mode works for now.
 */
export async function fetchAnalytics(): Promise<AnalyticsData> {
  if (USE_MOCK) return getMockAnalytics();
  return apiGet<AnalyticsData>("/analytics");
}
