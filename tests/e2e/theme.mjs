// E2E for the light and dark themes (DESIGN.md section 2).
//  - with nothing saved the page follows the device setting; a saved choice wins over it;
//  - the header button switches theme, names its action, keeps focus, and saves `theme` in mlmath:ui:v1;
//  - rail-init.js applies the saved theme before any module script runs (no flash);
//  - with storage blocked the page still loads, follows the device, and the button works for the visit;
//  - every kind of page (home, overview, concept, 404) has one toggle and honours the saved choice.
// Run: node tests/e2e/theme.mjs   (Playwright needed; prints SKIPPED and exits 1 otherwise)
import { readFileSync } from "node:fs";
import { requirePlaywright, serveStatic, siteRoot } from "../../tools/lib/playwright.mjs";

const pw = await requirePlaywright("theme e2e");
const { base, close } = await serveStatic();
const browser = await pw.chromium.launch();
const course = JSON.parse(readFileSync(`${siteRoot}/data/course.json`, "utf8"));
const built = course.modules.filter((m) => m.status === "built");
const overview = built[0].path;
const concept = built[1].concepts.find((c) => c.status === "built").path;
const UI = "mlmath:ui:v1";
const DARK_BG = "rgb(28, 26, 23)", LIGHT_BG = "rgb(246, 241, 231)";

let failures = 0, checks = 0;
const check = (ok, label) => { checks++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };
const save = (ui) => `try { localStorage.setItem(${JSON.stringify(UI)}, ${JSON.stringify(JSON.stringify(ui))}); } catch (e) {}`;
const BLOCK_STORAGE = `Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });`;

async function open(url, { scheme = "light", init, width = 1280, block } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  if (block) await page.route(block, (r) => r.abort());
  await page.goto(base + url, { waitUntil: "networkidle" });
  return { ctx, page, errors };
}
const state = (page) => page.evaluate(() => {
  const b = document.querySelector("[data-theme-toggle]");
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem("mlmath:ui:v1"))?.theme ?? null; } catch { saved = "blocked"; }
  return {
    theme: document.documentElement.getAttribute("data-theme"),
    bg: getComputedStyle(document.body).backgroundColor,
    meta: document.querySelector('meta[name="theme-color"]')?.content,
    label: b?.getAttribute("aria-label"),
    moon: b ? getComputedStyle(b.querySelector(".icon-moon")).display : null,
    sun: b ? getComputedStyle(b.querySelector(".icon-sun")).display : null,
    toggles: document.querySelectorAll("[data-theme-toggle]").length,
    saved,
  };
});

// 1. Nothing saved: follow the device.
for (const scheme of ["light", "dark"]) {
  const { ctx, page, errors } = await open("index.html", { scheme });
  const s = await state(page);
  check(s.theme === scheme, `device ${scheme}, nothing saved: data-theme is ${s.theme}`);
  check(s.bg === (scheme === "dark" ? DARK_BG : LIGHT_BG), `device ${scheme}: body background ${s.bg}`);
  check(s.meta === (scheme === "dark" ? "#1C1A17" : "#F6F1E7"), `device ${scheme}: theme-color ${s.meta}`);
  check(s.label === `Switch to ${scheme === "dark" ? "light" : "dark"} theme`, `device ${scheme}: button label "${s.label}"`);
  check(s.moon === (scheme === "dark" ? "none" : "block") && s.sun === (scheme === "dark" ? "block" : "none"), `device ${scheme}: icon moon=${s.moon} sun=${s.sun}`);
  check(errors.length === 0, `device ${scheme}: console errors ${errors.join(" | ")}`);
  await ctx.close();
}

// 2. The button switches, saves, keeps focus and works from the keyboard; the choice beats the device.
{
  const { ctx, page, errors } = await open(concept, { scheme: "light" });
  await page.click("[data-theme-toggle]");
  let s = await state(page);
  check(s.theme === "dark" && s.saved === "dark", `click: theme ${s.theme}, saved ${s.saved}`);
  check(s.label === "Switch to light theme", `click: label "${s.label}"`);
  await page.waitForTimeout(300); // let the 200ms colour fade finish
  s = await state(page);
  check(s.bg === DARK_BG, `click: background ${s.bg}`);
  check(await page.evaluate(() => !document.documentElement.classList.contains("theme-fading")), "fade class removed after the fade");
  check(await page.evaluate(() => document.activeElement?.hasAttribute("data-theme-toggle")), "focus stays on the button");
  await page.keyboard.press("Enter");
  s = await state(page);
  check(s.theme === "light" && s.saved === "light", `Enter: theme ${s.theme}, saved ${s.saved}`);
  await page.keyboard.press("Space");
  s = await state(page);
  check(s.theme === "dark", `Space: theme ${s.theme}`);
  // The rail preference sharing the key survives a theme write.
  await page.evaluate(() => { const ui = JSON.parse(localStorage.getItem("mlmath:ui:v1")); ui.railHidden = true; localStorage.setItem("mlmath:ui:v1", JSON.stringify(ui)); });
  await page.click("[data-theme-toggle]");
  const ui = await page.evaluate(() => JSON.parse(localStorage.getItem("mlmath:ui:v1")));
  check(ui.railHidden === true && ui.theme === "light", `rail state kept beside theme: ${JSON.stringify(ui)}`);
  // A device change does not override a saved choice.
  await page.emulateMedia({ colorScheme: "dark" });
  s = await state(page);
  check(s.theme === "light", `saved light, device turns dark: theme ${s.theme}`);
  check(errors.length === 0, `toggle: console errors ${errors.join(" | ")}`);
  await ctx.close();
}

// 3. With nothing saved, a device change is followed live.
{
  const { ctx, page } = await open("index.html", { scheme: "light" });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 2000 }).catch(() => {});
  const s = await state(page);
  check(s.theme === "dark", `nothing saved, device turns dark: theme ${s.theme}`);
  await ctx.close();
}

// 4. No flash: the saved theme is applied by rail-init.js alone (module scripts blocked).
for (const [saved, scheme] of [["dark", "light"], ["light", "dark"]]) {
  const { ctx, page } = await open(concept, { scheme, init: save({ theme: saved }), block: "**/*.mjs" });
  const s = await state(page);
  check(s.theme === saved && s.bg === (saved === "dark" ? DARK_BG : LIGHT_BG), `pre-paint, saved ${saved} on ${scheme} device: theme ${s.theme}, bg ${s.bg}`);
  await ctx.close();
}

// 5. Storage blocked: page loads, follows the device, button still works for this visit.
{
  const { ctx, page, errors } = await open(concept, { scheme: "dark", init: BLOCK_STORAGE });
  let s = await state(page);
  check(s.theme === "dark", `storage blocked: follows device, theme ${s.theme}`);
  await page.click("[data-theme-toggle]");
  s = await state(page);
  check(s.theme === "light", `storage blocked: click switches to ${s.theme}`);
  check(errors.length === 0, `storage blocked: console errors ${errors.join(" | ")}`);
  await ctx.close();
}

// 6. Every kind of page: one toggle, saved choice honoured. 404 is self-contained and has no toggle.
for (const url of ["index.html", overview, concept]) {
  const { ctx, page } = await open(url, { scheme: "light", init: save({ theme: "dark" }) });
  const s = await state(page);
  check(s.toggles === 1, `${url}: ${s.toggles} theme toggles`);
  check(s.theme === "dark" && s.bg === DARK_BG, `${url}: saved dark gives ${s.theme}, ${s.bg}`);
  await ctx.close();
}
{
  const { ctx, page } = await open("404.html", { scheme: "light", init: save({ theme: "dark" }) });
  const s = await state(page);
  check(s.theme === "dark" && s.bg === DARK_BG && s.meta === "#1C1A17", `404: saved dark gives ${s.theme}, ${s.bg}, ${s.meta}`);
  await ctx.close();
}

// 7. Header fits at narrow widths in dark too: one row, no horizontal scroll, toggle at least 44px.
for (const width of [320, 375]) {
  const { ctx, page } = await open(concept, { scheme: "dark", width });
  const r = await page.evaluate(() => {
    const b = document.querySelector("[data-theme-toggle]").getBoundingClientRect();
    const h = document.getElementById("site-header").getBoundingClientRect();
    return { w: b.width, hgt: b.height, right: b.right, headerH: h.height, hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  check(r.w >= 44 && r.hgt >= 44, `${width}px: toggle ${r.w}x${r.hgt}`);
  check(r.right <= width, `${width}px: toggle inside the viewport (right ${r.right})`);
  check(r.headerH <= 62, `${width}px: header stays one row (${r.headerH}px)`);
  check(!r.hscroll, `${width}px: no horizontal scroll`);
  await ctx.close();
}

await browser.close();
await close();
console.log(`theme e2e: ${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
