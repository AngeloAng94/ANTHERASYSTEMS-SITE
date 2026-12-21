import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Page headers start their entrance once the brand fonts are ready (max 900 ms),
// so the web-font swap never moves visible text (no layout shift).
const markFontsReady = () => document.documentElement.classList.add("fonts-ready");
if (typeof document !== "undefined" && document.fonts?.load) {
  Promise.all([document.fonts.load('700 1em "Space Grotesk"'), document.fonts.load('400 1em "Inter"')]).then(
    markFontsReady,
    markFontsReady
  );
  window.setTimeout(markFontsReady, 900);
} else {
  markFontsReady();
}

createRoot(document.getElementById("root")!).render(<App />);
