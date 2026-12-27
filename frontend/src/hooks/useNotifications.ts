import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchNotifications } from "../api/notifications";
import { fetchSettings, subscribeSettings } from "../api/settings";
import type { AppNotification } from "../types/notifications";

/**
 * Header notifications. Read state only lives in memory for now (no backend endpoint yet).
 * Budget alerts follow the "Budget alerts" switch in Settings: switched off, they disappear from the list and the badge.
 */
export function useNotifications() {
  const [all, setAll] = useState<AppNotification[]>([]);
  const [budgetAlerts, setBudgetAlerts] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // A failing request must not break the Header: it just shows no notifications.
    fetchNotifications()
      .then((data) => !cancelled && setAll(data))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const sync = () =>
      fetchSettings()
        .then((settings) => !cancelled && setBudgetAlerts(settings.notifications.budgetAlerts))
        .catch(() => undefined);
    sync();
    const unsubscribe = subscribeSettings(sync);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const items = useMemo(
    () => (budgetAlerts ? all : all.filter((item) => item.kind !== "budget")),
    [all, budgetAlerts],
  );

  const markRead = useCallback((id: string) => {
    setAll((prev) => prev.map((item) => (item.id === id && !item.read ? { ...item, read: true } : item)));
  }, []);

  const markAllRead = useCallback(() => {
    setAll((prev) => prev.map((item) => (item.read ? item : { ...item, read: true })));
  }, []);

  const unreadCount = items.filter((item) => !item.read).length;

  return { items, unreadCount, markRead, markAllRead };
}
