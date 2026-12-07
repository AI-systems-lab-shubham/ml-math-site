// Classic script, loaded in <head>: applies saved interface choices before first paint, so nothing flashes.
// Same key as UI_KEY in shell.mjs. Storage may be blocked or empty; then the rail starts shown and the theme follows
// the device setting.
// Theme: same rule as resolveTheme in theme-math.mjs (a saved "light" or "dark" wins, else the device setting) and the
// same colours as THEME_COLOR there; keep them in step.
(function () {
  var ui = null;
  try { ui = JSON.parse(localStorage.getItem("mlmath:ui:v1")); } catch (e) { /* no saved state */ }
  var root = document.documentElement;
  if (ui && ui.railHidden === true) root.classList.add("rail-collapsed");
  var theme = ui && (ui.theme === "light" || ui.theme === "dark") ? ui.theme : null;
  if (!theme) {
    try { theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch (e) { theme = "light"; }
  }
  root.setAttribute("data-theme", theme);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#1C1A17" : "#F6F1E7");
})();
