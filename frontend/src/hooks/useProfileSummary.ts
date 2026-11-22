import { useEffect, useState } from "react";
import { fetchSettings } from "../api/settings";

export interface ProfileSummary {
  fullName: string;
  email: string;
}

/** Name + email shown in the Header's profile popup (from Settings). Falls back to the given name. */
export function useProfileSummary(fallbackName: string): ProfileSummary {
  const [profile, setProfile] = useState<ProfileSummary>({ fullName: fallbackName, email: "" });

  useEffect(() => {
    let cancelled = false;
    fetchSettings()
      .then((settings) => {
        if (!cancelled) setProfile({ fullName: settings.profile.fullName, email: settings.profile.email });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return profile;
}
