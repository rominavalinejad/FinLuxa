import { useEffect, useState } from "react";
import { fetchBudgets } from "../api/budgets";
import { fetchSettings } from "../api/settings";
import { usePeriod } from "../context/PeriodContext";
import type { BudgetItem } from "../types/home";

interface State {
  data: BudgetItem[] | null;
  loading: boolean;
  error: string | null;
}

const DEFAULT_CURRENCY = "IRR";

export function useBudgets() {
  const { period } = usePeriod();
  const [state, setState] = useState<State>({ data: null, loading: true, error: null });
  /** ISO 4217 code from Settings > Preferences. */
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    fetchBudgets(period)
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((err: Error) => !cancelled && setState({ data: null, loading: false, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [period]);

  useEffect(() => {
    let cancelled = false;
    // A failing settings request must not break the page: keep the default currency.
    fetchSettings()
      .then((settings) => !cancelled && setCurrency(settings.preferences.currency))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return { ...state, currency };
}
