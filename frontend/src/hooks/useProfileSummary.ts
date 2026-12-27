import { useEffect, useState } from "react";
import { fetchSettings, subscribeSettings } from "../api/settings";

export interface ProfileSummary {
  fullName: string;
  email: string;
  avatarUrl: string | null;
}

/** Name, email and photo shown in the Header (from Settings). Follows changes made on the Settings page. */
export function useProfileSummary(fallbackName: string): ProfileSummary {
  const [profile, setProfile] = useState<ProfileSummary>({ fullName: fallbackName, email: "", avatarUrl: null });

  useEffect(() => {
    let cancelled = false;
    const sync = () =>
      fetchSettings()
        .then((settings) => {
          if (cancelled) return;
          const { fullName, email, avatarUrl } = settings.profile;
          setProfile({ fullName, email, avatarUrl });
        })
        .catch(() => undefined);

    sync();
    const unsubscribe = subscribeSettings(sync);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  return profile;
}
