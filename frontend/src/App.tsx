import { Navigate, Route, Routes } from "react-router-dom";
import PreferencesApplier from "./components/PreferencesApplier";
import AppShell from "./layout/AppShell";
import AiInsightsPage from "./pages/AiInsights/AiInsightsPage";
import AnalyticsPage from "./pages/Analytics/AnalyticsPage";
import BudgetPage from "./pages/Budget/BudgetPage";
import HelpPage from "./pages/Help/HelpPage";
import HomePage from "./pages/Home/HomePage";
import SettingsPage from "./pages/Settings/SettingsPage";
import TransactionsPage from "./pages/Transactions/TransactionsPage";
import ComingSoon from "./pages/placeholders/ComingSoon";
import { NAV_ITEMS } from "./layout/navItems";

// Pages that have their own implementation (everything else renders the ComingSoon placeholder).
const IMPLEMENTED_PATHS = new Set(["/", "/settings", "/transactions", "/analytics", "/ai-insights", "/help", "/budget"]);

export default function App() {
  return (
    <>
      {/* Keeps the theme and language in step with Settings > Preferences. */}
      <PreferencesApplier />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/ai-insights" element={<AiInsightsPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          {NAV_ITEMS.filter((item) => !IMPLEMENTED_PATHS.has(item.path)).map((item) => (
            <Route key={item.path} path={item.path} element={<ComingSoon title={item.label} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
