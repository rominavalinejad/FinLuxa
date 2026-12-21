import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_COMPARE_MODE, type CompareMode } from "../lib/compare";

interface CompareContextValue {
  /** What the Header's Compare control is set to (used by the Transactions summary cards). */
  mode: CompareMode;
  setMode: (mode: CompareMode) => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<CompareMode>(DEFAULT_COMPARE_MODE);
  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside <CompareProvider>");
  return ctx;
}
