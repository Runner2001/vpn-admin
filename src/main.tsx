import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import { LanguageProvider } from "./i18n/LanguageProvider";

/**
 * HashRouter is used so deep links and page refreshes work reliably on GitHub Pages
 * without requiring server-side fallback rewrites.
 */
const root = createRoot(document.getElementById("root")!);
root.render(
  <LanguageProvider>
    <HashRouter>
      <App />
    </HashRouter>
  </LanguageProvider>
);
