import type { TransactionType } from "../types/transactions";
import { DEFAULT_FILTERS, type TransactionFilters } from "./transactionFilters";

/** Link to the Transactions page with some filters already applied (used by AI Insights). */
export function transactionsLink(options: { search?: string; type?: TransactionType; categoryId?: string }): string {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.type) params.set("type", options.type);
  if (options.categoryId) params.set("category", options.categoryId);
  const query = params.toString();
  return query ? `/transactions?${query}` : "/transactions";
}

/** Reads the filters back from the URL query (anything unknown is ignored). */
export function filtersFromSearch(search: string): TransactionFilters {
  const params = new URLSearchParams(search);
  const rawType = params.get("type");
  const type: TransactionType | null = rawType === "income" || rawType === "expense" ? rawType : null;
  const category = params.get("category");

  return {
    ...DEFAULT_FILTERS,
    search: params.get("search") ?? "",
    type: type ?? (category ? "expense" : "all"),
    categoryKey: category ? `${type ?? "expense"}:${category}` : "all",
  };
}
