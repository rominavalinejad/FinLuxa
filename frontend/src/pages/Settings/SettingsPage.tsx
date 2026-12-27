import { useEffect, useState } from "react";
import { useSettings } from "../../hooks/useSettings";
import type { PreferencesSettings, NotificationSettings, ProfileUpdate } from "../../types/settings";
import Toast, { type ToastMessage } from "../Transactions/cards/Toast";
import DataCard from "./cards/DataCard";
import NotificationCard from "./cards/NotificationCard";
import PreferencesCard from "./cards/PreferencesCard";
import ProfileCard from "./cards/ProfileCard";

/**
 * Figma Settings frame: three full-width cards (1002px) stacked under the Header, plus a "Data" card
 * (not in Figma). Vertical offsets are measured from the screenshot (Figma access was not available), about +-2px:
 * first card starts 160px from the top (24px lower than on Home), gaps of 29px and 19px between cards.
 */
export default function SettingsPage() {
  const {
    data,
    loading,
    error,
    actionError,
    updateProfile,
    updatePreferences,
    resetPreferences,
    updateNotifications,
  } = useSettings();
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (error) return <p role="alert">{error}</p>;
  if (loading && !data) return <p>Loading…</p>;
  if (!data) return null;

  async function handleProfileSave(update: ProfileUpdate) {
    await updateProfile(update); // throws on failure: the card stays in edit mode and shows the message
    setToast({ message: "Profile updated" });
  }

  async function handlePreferences(update: Partial<PreferencesSettings>) {
    if (await updatePreferences(update)) setToast({ message: "Preferences saved" });
  }

  async function handleNotifications(update: Partial<NotificationSettings>) {
    if (await updateNotifications(update)) {
      setToast({ message: update.budgetAlerts ? "Budget alerts are on" : "Budget alerts are off" });
    }
  }

  return (
    <div className="pt-[24px]">
      <ProfileCard profile={data.profile} onSave={handleProfileSave} />
      <div className="mt-[29px]">
        <PreferencesCard preferences={data.preferences} onChange={handlePreferences} />
      </div>
      <div className="mt-[19px]">
        <NotificationCard notifications={data.notifications} onChange={handleNotifications} />
      </div>
      <div className="mt-[19px]">
        <DataCard onResetPreferences={resetPreferences} onToast={setToast} />
      </div>
      {actionError && (
        <p role="alert" className="mt-[12px] text-[10px] text-expense">
          {actionError}
        </p>
      )}
      {toast && <Toast message={toast.message} tone={toast.tone} />}
    </div>
  );
}
