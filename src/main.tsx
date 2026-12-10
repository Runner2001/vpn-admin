import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";

/**
 * HashRouter is used so deep links and page refreshes work reliably on GitHub Pages
 * without requiring server-side fallback rewrites.
 */
const root = createRoot(document.getElementById("root")!);
root.render(
  <HashRouter>
    <App />
  </HashRouter>
);
