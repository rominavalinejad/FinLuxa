import { useMemo, useState, type ComponentType } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BellIcon, type IconProps } from "../components/icons";
import { formatRelativeTime, isSameLocalDay } from "../lib/relativeTime";
import type { AppNotification, NotificationKind } from "../types/notifications";
import HeaderPopover from "./HeaderPopover";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCheckIcon,
  SparklesIcon,
  TargetIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "./headerIcons";
import { PANEL } from "./headerStyles";

const KIND_STYLES: Record<NotificationKind, { icon: ComponentType<IconProps>; tint: string }> = {
  income: { icon: TrendingUpIcon, tint: "bg-brand/15 text-brand" },
  savings: { icon: TrendingDownIcon, tint: "bg-brand/15 text-brand" },
  budget: { icon: AlertCircleIcon, tint: "bg-[#ea7a25]/15 text-[#ea7a25]" },
  ai: { icon: SparklesIcon, tint: "bg-netflow/15 text-netflow" },
  goal: { icon: TargetIcon, tint: "bg-link/10 text-link" },
};

type Filter = "all" | "unread";

interface PanelProps {
  items: AppNotification[];
  unreadCount: number;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  close: () => void;
}

function NotificationPanel({ items, unreadCount, onMarkRead, onMarkAllRead, close }: PanelProps) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");

  const sections = useMemo(() => {
    const visible = [...items]
      .filter((item) => filter === "all" || !item.read)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const now = new Date();
    const today = visible.filter((item) => isSameLocalDay(new Date(item.createdAt), now));
    const earlier = visible.filter((item) => !isSameLocalDay(new Date(item.createdAt), now));
    return [
      { label: "Today", items: today },
      { label: "Earlier", items: earlier },
    ].filter((section) => section.items.length > 0);
  }, [items, filter]);

  function handleSelect(item: AppNotification) {
    onMarkRead(item.id);
    if (!item.href) return;
    navigate(item.href);
    close();
  }

  return (
    <div className="w-[392px]">
      <div className="flex items-center justify-between gap-[12px] px-[20px] pb-[12px] pt-[18px]">
        <div className="flex items-center gap-[8px]">
          <h2 className="text-[15px] font-semibold leading-[normal]">Notifications</h2>
          {unreadCount > 0 && (
            <span className="rounded-full bg-expense/10 px-[8px] py-[2px] text-[10px] font-semibold leading-[normal] text-expense">
              {unreadCount} new
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="flex items-center gap-[5px] rounded-full px-[10px] py-[5px] text-[10px] font-semibold leading-[normal] text-link outline-none transition-colors hover:bg-link/10 focus-visible:ring-2 focus-visible:ring-netflow disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <CheckCheckIcon className="size-[13px]" />
          Mark all as read
        </button>
      </div>

      <div role="tablist" aria-label="Filter notifications" className="mx-[20px] flex rounded-full bg-ink/5 p-[3px]">
        {(
          [
            { value: "all", label: "All" },
            { value: "unread", label: "Unread" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filter === tab.value}
            onClick={() => setFilter(tab.value)}
            className={`h-[28px] flex-1 rounded-full text-[10px] font-semibold leading-[normal] outline-none transition-all focus-visible:ring-2 focus-visible:ring-netflow ${
              filter === tab.value ? "bg-white text-ink shadow-[0_1px_3px_rgba(15,30,53,0.12)]" : "text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-[8px] max-h-[360px] overflow-y-auto px-[8px] pb-[8px] [scrollbar-width:thin]">
        {sections.length === 0 ? (
          <div className="px-[24px] py-[36px] text-center">
            <span className="mx-auto flex size-[44px] items-center justify-center rounded-full bg-brand/10 text-brand">
              <CheckCheckIcon className="size-[20px]" />
            </span>
            <p className="mt-[12px] text-[12px] font-semibold leading-[normal]">
              {filter === "unread" ? "No unread notifications" : "You are all caught up"}
            </p>
            <p className="mt-[4px] text-[10px] font-normal leading-[1.6] text-muted">
              New alerts about your income, budgets and AI tips will appear here.
            </p>
          </div>
        ) : (
          sections.map((section) => (
            <section key={section.label} aria-label={section.label}>
              <h3 className="px-[12px] pb-[4px] pt-[10px] text-[9px] font-semibold uppercase leading-[normal] tracking-wide text-muted">
                {section.label}
              </h3>
              <ul className="flex flex-col gap-[2px]">
                {section.items.map((item) => {
                  const { icon: Icon, tint } = KIND_STYLES[item.kind];
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="flex w-full items-start gap-[12px] rounded-[14px] px-[12px] py-[11px] text-left outline-none transition-colors hover:bg-ink/[0.04] focus-visible:bg-ink/[0.04] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-netflow"
                      >
                        <span className={`flex size-[36px] shrink-0 items-center justify-center rounded-[11px] ${tint}`}>
                          <Icon className="size-[17px]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-[8px]">
                            <span className={`text-[11px] leading-[1.3] ${item.read ? "font-medium" : "font-semibold"}`}>
                              {item.title}
                            </span>
                            <span className="shrink-0 whitespace-nowrap text-[9px] font-normal leading-[1.5] text-muted">
                              {formatRelativeTime(item.createdAt)}
                            </span>
                          </span>
                          <span className="mt-[3px] block text-[10px] font-normal leading-[1.5] text-muted">{item.body}</span>
                        </span>
                        {!item.read && (
                          <i
                            role="img"
                            aria-label="Unread"
                            className="mt-[6px] block size-[7px] shrink-0 rounded-full bg-netflow"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>

      <div className="border-t border-ink/5 p-[8px]">
        <Link
          to="/ai-insights"
          onClick={close}
          className="flex h-[38px] items-center justify-center gap-[6px] rounded-[12px] text-[11px] font-semibold leading-[normal] outline-none transition-colors hover:bg-ink/[0.04] focus-visible:ring-2 focus-visible:ring-netflow"
        >
          <SparklesIcon className="size-[13px] text-netflow" />
          View AI Insights
          <ArrowRightIcon className="size-[12px] text-muted" />
        </Link>
      </div>
    </div>
  );
}

interface NotificationMenuProps {
  items: AppNotification[];
  unreadCount: number;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Header "Notification" button: round bell with an unread badge + a popup list of alerts. */
export default function NotificationMenu({
  items,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  open,
  onOpenChange,
}: NotificationMenuProps) {
  return (
    <HeaderPopover
      open={open}
      onOpenChange={onOpenChange}
      label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
      kind="dialog"
      triggerClassName="size-[44px] justify-center"
      panelLabel="Notifications"
      panelClassName={PANEL}
      trigger={
        <>
          <BellIcon className={`size-[20px] transition-transform duration-200 motion-reduce:transition-none ${open ? "-rotate-12" : "group-hover:-rotate-12"}`} />
          {unreadCount > 0 && (
            <span aria-hidden="true" className="absolute -right-[3px] -top-[3px] flex h-[18px] min-w-[18px]">
              {!open && (
                <span className="absolute inset-0 rounded-full bg-expense/40 motion-safe:animate-[ping_1.6s_cubic-bezier(0,0,0.2,1)_3]" />
              )}
              <span className="relative flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-expense px-[4px] text-[9px] font-bold leading-none text-white ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            </span>
          )}
        </>
      }
    >
      {(close) => (
        <NotificationPanel
          items={items}
          unreadCount={unreadCount}
          onMarkRead={onMarkRead}
          onMarkAllRead={onMarkAllRead}
          close={close}
        />
      )}
    </HeaderPopover>
  );
}
