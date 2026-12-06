// Header theme button: switches between the light and dark themes and saves the choice in mlmath:ui:v1.
// rail-init.js has already set data-theme on <html> before first paint; this only reacts to the button and, while
// the learner has made no choice, to the device setting changing.
import { resolveTheme, otherTheme, toggleLabel, THEME_COLOR } from "./theme-math.mjs";

const SYSTEM_DARK = "(prefers-color-scheme: dark)";
const REDUCED = "(prefers-reduced-motion: reduce)";

export function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function apply(theme, { fade = false } = {}) {
  const root = document.documentElement;
  if (fade && !window.matchMedia(REDUCED).matches) {
    root.classList.add("theme-fading");
    setTimeout(() => root.classList.remove("theme-fading"), 250);
  }
  root.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  for (const b of document.querySelectorAll("[data-theme-toggle]")) {
    b.setAttribute("aria-label", toggleLabel(theme));
    b.title = toggleLabel(theme);
  }
}

export function wireTheme({ readUi, writeUi }) {
  const system = window.matchMedia(SYSTEM_DARK);
  apply(resolveTheme(readUi().theme, system.matches));
  for (const b of document.querySelectorAll("[data-theme-toggle]")) {
    b.addEventListener("click", () => {
      const next = otherTheme(currentTheme());
      writeUi({ theme: next });
      apply(next, { fade: true });
    });
  }
  // Follow the device only until the learner chooses.
  system.addEventListener?.("change", (e) => {
    const saved = readUi().theme;
    if (saved !== "light" && saved !== "dark") apply(resolveTheme(null, e.matches), { fade: true });
  });
}
