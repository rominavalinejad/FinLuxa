import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/900.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { getStoredSettings } from "./api/settings";
import App from "./App";
import { CompareProvider } from "./context/CompareContext";
import { PeriodProvider } from "./context/PeriodContext";
import "./index.css";
import { applyPreferences } from "./lib/theme";

// Theme and language are applied before the first paint, so a dark theme does not flash white on load.
applyPreferences(getStoredSettings().preferences);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <PeriodProvider>
        <CompareProvider>
          <App />
        </CompareProvider>
      </PeriodProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
