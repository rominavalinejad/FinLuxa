import type { AppNotification } from "../../types/notifications";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

// Numbers match the Home / AI Insights mocks (income 50M vs 48M, expense 26.5M vs 27M, Food 5M of 6M, goal 12M of 20M).
export function getMockNotifications(): AppNotification[] {
  return [
    {
      id: "n1",
      kind: "ai",
      title: "AI suggestion for this month",
      body: "You spend 18% more on dining out than last month. Cutting it by 15% could save about 750,000.",
      createdAt: minutesAgo(12),
      read: false,
      href: "/ai-insights",
    },
    {
      id: "n2",
      kind: "budget",
      title: "Food budget at 83%",
      body: "You have used 5,000,000 of your 6,000,000 limit. 1,000,000 is left for the rest of the month.",
      createdAt: minutesAgo(45),
      read: false,
      href: "/budget",
    },
    {
      id: "n3",
      kind: "income",
      title: "Income up 4.2% vs last month",
      body: "50,000,000 this month compared with 48,000,000 in the previous one.",
      createdAt: minutesAgo(90),
      read: false,
      href: "/transactions",
    },
    {
      id: "n4",
      kind: "savings",
      title: "Spending down 1.9% vs last month",
      body: "26,500,000 so far versus 27,000,000 last month. Nice work.",
      createdAt: minutesAgo(60 * 26),
      read: true,
      href: "/transactions",
    },
    {
      id: "n5",
      kind: "goal",
      title: "Saving goal is 60% complete",
      body: "12,000,000 saved of your 20,000,000 target. You are on track.",
      createdAt: minutesAgo(60 * 72),
      read: true,
      href: "/",
    },
  ];
}
