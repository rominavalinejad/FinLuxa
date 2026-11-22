import type { AppNotification } from "../types/notifications";
import { USE_MOCK, apiGet } from "./client";
import { getMockNotifications } from "./mock/notificationsMock";

/**
 * Single entry point for the Header notifications.
 * The real endpoint does not exist yet in api/main.py (Brain will generate the alerts),
 * so the path below is a placeholder and only the mock mode works for now.
 */
export async function fetchNotifications(): Promise<AppNotification[]> {
  if (USE_MOCK) return getMockNotifications();
  return apiGet<AppNotification[]>("/notifications");
}
