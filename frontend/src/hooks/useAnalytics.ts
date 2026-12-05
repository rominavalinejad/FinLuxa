import { useEffect, useState } from "react";
import { fetchAnalytics } from "../api/analytics";
import { fetchSettings } from "../api/settings";
import type { AnalyticsData } from "../types/analytics";

interface State {
  data: AnalyticsData | null;
  loading: boolean;
  error: string | null;
}

const DEFAULT_CURRENCY = "IRR";

export function useAnalytics() {
  const [state, setState] = useState<State>({ data: null, loading: true, error: null });
  /** ISO 4217 code from Settings > Preferences. */
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);

  useEffect(() => {
    let cancelled = false;
    fetchAnalytics()
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((err: Error) => !cancelled && setState({ data: null, loading: false, error: err.message }));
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
