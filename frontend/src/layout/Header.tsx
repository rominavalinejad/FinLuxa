import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { heartIcon } from "../assets";
import { usePeriod } from "../context/PeriodContext";
import { useNotifications } from "../hooks/useNotifications";
import { useProfileSummary } from "../hooks/useProfileSummary";
import { greetingPeriod } from "../lib/date";
import CompareMenu from "./CompareMenu";
import DateMenu from "./DateMenu";
import NotificationMenu from "./NotificationMenu";
import { getHeaderContent } from "./pageHeaders";
import ProfileMenu from "./ProfileMenu";

// TODO: replace with the signed-in user's name once authentication exists (Figma demo name).
const PLACEHOLDER_NAME = "Romina";

/** Width of the Sidebar: the blur covers everything to its right, never the Sidebar itself. */
const SIDEBAR_WIDTH = 272;

type MenuKey = "date" | "compare" | "notifications" | "profile";

/**
 * Header: title block (left) + Date / Compare / Notification / Profile controls (right).
 * The title block and which controls appear depend on the route (see pageHeaders.ts).
 * Only one popup is open at a time; while one is open the page behind it blurs and the active control stays sharp.
 * The look of the controls is intentionally more modern than the Figma Header (approved by the owner;
 * Figma still has to be updated to match).
 */
export default function Header() {
  const { period, setPeriod } = usePeriod();
  const { pathname } = useLocation();
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const notifications = useNotifications();
  const profile = useProfileSummary(PLACEHOLDER_NAME);

  const greeting = greetingPeriod() === "morning" ? "Good Morning" : "Good Evening";
  // The greeting uses the first name from Settings > Profile (the placeholder is only the first-load fallback).
  const firstName = profile.fullName.trim().split(/\s+/)[0] || PLACEHOLDER_NAME;
  const content = getHeaderContent(pathname, { greeting, userName: firstName, period });

  // A popup never survives a page change.
  useEffect(() => {
    setOpenMenu(null);
  }, [pathname]);

  const controlFor = (key: MenuKey) => ({
    open: openMenu === key,
    onOpenChange: (open: boolean) => setOpenMenu((prev) => (open ? key : prev === key ? null : prev)),
  });

  return (
    <header className="flex items-start justify-between">
      <div className="pt-[1px]">
        <div className="flex items-center gap-[6px]">
          <h1 className="text-[25px] font-semibold leading-[normal]">{content.title}</h1>
          {content.showHeart && <img src={heartIcon} alt="" className="h-[20px] w-[22px]" />}
        </div>
        <p className="mt-[5.74px] text-[15px] font-normal leading-[normal]">{content.subtitle}</p>
      </div>

      <div className="flex items-start gap-[10px]">
        {content.showDateSelector && <DateMenu period={period} onSelect={setPeriod} {...controlFor("date")} />}

        {/* Compare (Transactions): picks what the summary cards are compared against (see CompareContext). */}
        {content.showCompare && <CompareMenu {...controlFor("compare")} />}

        <NotificationMenu
          items={notifications.items}
          unreadCount={notifications.unreadCount}
          onMarkRead={notifications.markRead}
          onMarkAllRead={notifications.markAllRead}
          {...controlFor("notifications")}
        />

        <ProfileMenu name={profile.fullName} email={profile.email} avatarUrl={profile.avatarUrl} {...controlFor("profile")} />
      </div>

      {openMenu && (
        // Blur layer: click anywhere on it to close the popup.
        <div
          aria-hidden="true"
          onClick={() => setOpenMenu(null)}
          style={{ left: SIDEBAR_WIDTH }}
          className="fixed inset-y-0 right-0 z-40 animate-fade-in bg-[#0C254B]/20 backdrop-blur-[10px] motion-reduce:animate-none"
        />
      )}
    </header>
  );
}
