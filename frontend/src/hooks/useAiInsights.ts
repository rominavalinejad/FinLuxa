import { useCallback, useEffect, useState } from "react";
import { fetchAiInsights } from "../api/aiInsights";
import { fetchSettings } from "../api/settings";
import type { AiInsightsData } from "../types/aiInsights";

interface State {
  data: AiInsightsData | null;
  loading: boolean;
  error: string | null;
}

const DEFAULT_CURRENCY = "IRR";
/** The analysis is instant in mock mode; this keeps the "Refreshing…" state visible long enough to be noticed. */
const MIN_REFRESH_MS = 900;

export function useAiInsights() {
  const [state, setState] = useState<State>({ data: null, loading: true, error: null });
  const [refreshing, setRefreshing] = useState(false);
  /** ISO 4217 code from Settings > Preferences. */
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);

  useEffect(() => {
    let cancelled = false;
    fetchAiInsights()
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

  /**
   * "Refresh Insights": runs the analysis again. Keeps the old data on screen if it fails.
   * Resolves to true when the new analysis is on screen, false when it failed.
   */
  const refresh = useCallback(async (): Promise<boolean> => {
    setRefreshing(true);
    try {
      const [data] = await Promise.all([
        fetchAiInsights(),
        new Promise<void>((resolve) => window.setTimeout(resolve, MIN_REFRESH_MS)),
      ]);
      setState({ data, loading: false, error: null });
      return true;
    } catch {
      return false;
    } finally {
      setRefreshing(false);
    }
  }, []);

  return { ...state, currency, refreshing, refresh };
}
