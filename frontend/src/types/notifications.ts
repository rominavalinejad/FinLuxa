/** Data contract of the Header notifications (to be mirrored by FastAPI + Brain later). */
export type NotificationKind = "income" | "savings" | "budget" | "ai" | "goal";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** ISO date-time. */
  createdAt: string;
  read: boolean;
  /** Page opened when the notification is clicked. */
  href?: string;
}
