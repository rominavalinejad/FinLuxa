import { useCallback, useEffect, useState } from "react";
import { fetchNotifications } from "../api/notifications";
import type { AppNotification } from "../types/notifications";

/** Header notifications. Read state only lives in memory for now (no backend endpoint yet). */
export function useNotifications() {
  const [items, setItems] = useState<AppNotification[]>([]);

  useEffect(() => {
    let cancelled = false;
    // A failing request must not break the Header: it just shows no notifications.
    fetchNotifications()
      .then((data) => !cancelled && setItems(data))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const markRead = useCallback((id: string) => {
    setItems((prev) => prev.map((item) => (item.id === id && !item.read ? { ...item, read: true } : item)));
  }, []);

  const markAllRead = useCallback(() => {
    setItems((prev) => prev.map((item) => (item.read ? item : { ...item, read: true })));
  }, []);

  const unreadCount = items.filter((item) => !item.read).length;

  return { items, unreadCount, markRead, markAllRead };
}
