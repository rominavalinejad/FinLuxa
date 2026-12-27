import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { navSettingsIcon } from "../assets";
import { HeadsetIcon, LogOutIcon, UserIcon } from "../components/icons";
import MaskIcon from "../components/MaskIcon";
import HeaderPopover from "./HeaderPopover";
import { ChevronDownIcon, ChevronRightIcon } from "./headerIcons";
import { PANEL } from "./headerStyles";

type MenuKey = "profile" | "settings" | "help" | "signout";

interface MenuItem {
  key: MenuKey;
  label: string;
  icon: ReactNode;
  /** Route to open. Items without one are visual demos for now (Notion: designed later). */
  to?: string;
  /** Sign Out gets a red tone. */
  danger?: boolean;
}

const ICON = "size-[16px]";
const ITEMS: MenuItem[] = [
  // Profile opens Settings, where the profile (name, email, photo) is edited.
  { key: "profile", label: "Profile", icon: <UserIcon className={ICON} />, to: "/settings" },
  { key: "settings", label: "Settings", icon: <MaskIcon src={navSettingsIcon} width={16} height={16} />, to: "/settings" },
  { key: "help", label: "Help Center", icon: <HeadsetIcon className={ICON} />, to: "/help" },
  { key: "signout", label: "Sign Out", icon: <LogOutIcon className={ICON} />, danger: true },
];

/** How long the clicked item stays visibly purple before the page opens (so the click is seen). */
const NAVIGATE_DELAY_MS = 200;

const AVATAR_GRADIENT = "bg-[linear-gradient(135deg,#9672f9_0%,#6d42e0_100%)]";

interface PanelProps {
  name: string;
  email: string;
  initial: string;
  avatarUrl: string | null;
  close: () => void;
}

function ProfilePanel({ name, email, initial, avatarUrl, close }: PanelProps) {
  const navigate = useNavigate();
  const [active, setActive] = useState<MenuKey | null>(null);
  const timer = useRef<number | undefined>(undefined);

  // If the popup closes before the delay is over, the pending navigation is cancelled.
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function select(item: MenuItem) {
    setActive(item.key);
    const to = item.to;
    if (!to) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      navigate(to);
      close();
    }, NAVIGATE_DELAY_MS);
  }

  const renderItem = (item: MenuItem) => {
    const isActive = active === item.key;
    const tone = item.danger
      ? "text-expense hover:bg-expense/10 focus-visible:bg-expense/10"
      : `hover:bg-netflow/10 focus-visible:bg-netflow/10 ${isActive ? "text-netflow" : "text-ink"}`;
    const iconTone = item.danger
      ? "bg-expense/10 text-expense"
      : `group-hover:bg-netflow/15 group-hover:text-netflow group-focus-visible:bg-netflow/15 group-focus-visible:text-netflow ${
          isActive ? "bg-netflow/15 text-netflow" : "bg-ink/5"
        }`;
    return (
      <button
        key={item.key}
        type="button"
        role="menuitem"
        onClick={() => select(item)}
        className={`group flex h-[44px] w-full items-center gap-[12px] rounded-[12px] pl-[8px] pr-[12px] text-left text-[12px] font-semibold leading-[normal] outline-none transition-colors ${tone}`}
      >
        <span className={`flex size-[32px] shrink-0 items-center justify-center rounded-[10px] transition-colors ${iconTone}`}>
          {item.icon}
        </span>
        {item.label}
        {item.to && (
          <ChevronRightIcon className="ml-auto size-[14px] text-muted/60 transition-transform group-hover:translate-x-[2px] motion-reduce:transition-none" />
        )}
      </button>
    );
  };

  return (
    <div className="w-[300px] p-[8px]">
      <div className="flex items-center gap-[12px] rounded-[16px] bg-[linear-gradient(120deg,rgba(150,114,249,0.14),rgba(27,183,123,0.10))] p-[12px]">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="size-[44px] shrink-0 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className={`flex size-[44px] shrink-0 items-center justify-center rounded-full text-[17px] font-semibold leading-none text-white ${AVATAR_GRADIENT}`}
          >
            {initial}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold leading-[normal]">{name}</p>
          {email && <p className="mt-[2px] truncate text-[10px] font-normal leading-[normal] text-muted">{email}</p>}
        </div>
      </div>

      <div className="mt-[6px] flex flex-col gap-[2px]">
        {ITEMS.slice(0, 3).map(renderItem)}
        <div role="separator" className="mx-[8px] my-[6px] h-px bg-ink/5" />
        {ITEMS.slice(3).map(renderItem)}
      </div>
    </div>
  );
}

interface ProfileMenuProps {
  /** Full name (popup) — the pill shows the first name only. */
  name: string;
  email: string;
  /** Photo from Settings; without one the first letter of the name is shown. */
  avatarUrl: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Header "Profile Menu": avatar pill + popup (Profile, Settings, Help Center, Sign Out).
 * Arrow keys move between the items. Profile and Settings open Settings, Help Center opens Help; Sign Out is a demo.
 */
export default function ProfileMenu({ name, email, avatarUrl, open, onOpenChange }: ProfileMenuProps) {
  const initial = name.trim().charAt(0).toUpperCase();
  const firstName = name.trim().split(/\s+/)[0] ?? name;

  return (
    <HeaderPopover
      open={open}
      onOpenChange={onOpenChange}
      label="Profile"
      kind="menu"
      panelLabel="Profile menu"
      panelClassName={PANEL}
      trigger={
        <>
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="ml-[5px] size-[34px] shrink-0 rounded-full object-cover" />
          ) : (
            <span
              aria-hidden="true"
              className={`ml-[5px] flex size-[34px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold leading-none text-white ${AVATAR_GRADIENT}`}
            >
              {initial}
            </span>
          )}
          <span className="ml-[10px] max-w-[84px] truncate text-[13px] font-semibold leading-[normal]">{firstName}</span>
          <ChevronDownIcon
            className={`ml-[10px] mr-[14px] size-[14px] shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${
              open ? "rotate-180" : ""
            }`}
          />
        </>
      }
    >
      {(close) => <ProfilePanel name={name} email={email} initial={initial} avatarUrl={avatarUrl} close={close} />}
    </HeaderPopover>
  );
}
