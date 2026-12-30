// E2E: the label beside a planned module or concept ("Coming soon", "Going deeper (later)") is the one in data/course.json
// and never covers, cuts off or leaves the box of a title: in the outline (rail, phone menu, without JavaScript), the module
// switcher and the home cards, at five widths. A second pass marks Module 4's concepts as planned again, because long names
// such as Backpropagation used to run into the label (docs/IDEAS.md, 2026-12).
// Run: node tests/e2e/planned-labels.mjs   (Playwright needed; prints SKIPPED and exits 1 otherwise)
import { readFileSync } from "node:fs";
import { requirePlaywright, serveStatic, siteRoot } from "../../tools/lib/playwright.mjs";

const pw = await requirePlaywright("planned-labels e2e");
const { base, close } = await serveStatic();
const browser = await pw.chromium.launch();
const course = JSON.parse(readFileSync(`${siteRoot}/data/course.json`, "utf8"));
const half = structuredClone(course);
for (const c of half.modules.find((m) => m.id === "m04").concepts.slice(1)) c.status = "planned";
const WIDTHS = [320, 375, 900, 1100, 1280];
let checks = 0, failures = 0;
const check = (ok, label) => { checks++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };

/** Every visible label in `scope`, with what is wrong with it and the title beside it. Text is measured, not boxes, so a long word that runs out of its box counts. */
const measure = (page, scope, labelSel, titleSel) => page.evaluate(([scope, labelSel, titleSel]) => {
  const box = (el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter((q) => q.width > 1 && q.height > 1); };
  return [...document.querySelectorAll(`${scope} ${labelSel}`)].filter((l) => l.getClientRects().length).map((l) => {
    const row = l.closest("li"), title = row.querySelector(titleSel), out = [], r = row.getBoundingClientRect(), a = box(l), b = box(title);
    if (!b.length) out.push("the title is not visible");
    if (a.some((p) => b.some((q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 3 && q.top < p.bottom - 3))) out.push("label and title overlap");
    if ([...a, ...b].some((q) => q.left < r.left - 1 || q.right > r.right + 1)) out.push("text runs out of its row");
    if (l.scrollWidth > l.clientWidth + 1 && l.clientWidth > 0) out.push("the label is cut off");
    if (["hidden", "clip"].includes(getComputedStyle(title).overflowX) && title.scrollWidth > title.clientWidth + 1) out.push("the title is cut off");
    return { title: title.textContent.trim(), label: l.textContent, out };
  });
}, [scope, labelSel, titleSel]);

async function look(page, at, want, ...where) {
  const rows = await measure(page, ...where);
  check(JSON.stringify(rows.map((r) => r.label)) === JSON.stringify(want), `${at}: labels ${JSON.stringify(want)} (got ${JSON.stringify(rows.map((r) => r.label))})`);
  for (const r of rows) check(r.out.length === 0, `${at}: "${r.title}": ${r.out.join(", ")}`);
}
const words = (c) => c.modules.filter((m) => m.status !== "built").map((m) => c.plannedLabels[m.plannedLabel]);
async function open(width, url, { js = true, data = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, javaScriptEnabled: js, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  if (data) await page.route("**/data/course.json*", (r) => r.fulfill({ json: data }));
  await page.goto(base + url, { waitUntil: "networkidle" });
  return { ctx, page };
}
const showOutline = async (page, width) => { if (width < 900) await page.locator("[data-nav-toggle]").click(); await page.locator(".outline-body").waitFor({ state: "visible" }); };

const CARD = "modules/04-vector-calculus/derivatives/", ALL = words(course);
for (const w of WIDTHS) {
  { // outline and switcher on a concept page
    const { ctx, page } = await open(w, CARD);
    await showOutline(page, w);
    await look(page, `outline @${w}`, ALL, "#site-nav", ".outline-soon", ".outline-planned-title");
    if (w < 900) await page.locator("[data-nav-toggle]").click();
    if (w < 1200) await page.locator(".page-toc-toggle").click();
    await page.locator(".module-switch-btn").click();
    await look(page, `switcher @${w}`, ALL, ".module-switch-list", ".outline-soon", ".msw-soon-title");
    await ctx.close();
  }
  { // home cards
    const { ctx, page } = await open(w, "index.html");
    await look(page, `home cards @${w}`, ALL, ".module-grid", ".module-card.soon .module-card-meta", "strong");
    await ctx.close();
  }
  { // without JavaScript; below 900px the page shows no outline then (the button that opens it needs a script)
    const { ctx, page } = await open(w, CARD, { js: false });
    await look(page, `no-script outline @${w}`, w < 900 ? [] : ALL, "#site-nav", ".outline-soon", ".soon > span:first-child");
    await ctx.close();
  }
  { // a half-built module: four planned concepts with long names
    const { ctx, page } = await open(w, CARD, { data: half });
    await showOutline(page, w);
    await look(page, `half-built module, outline @${w}`, Array(4).fill(half.plannedLabels.soon), "#ol-sub-m04", ".outline-soon", ".outline-title");
    await ctx.close();
  }
}
await browser.close(); close();
console.log(`planned-labels e2e: ${checks - failures}/${checks} passed at ${WIDTHS.join(", ")} px`);
process.exit(failures ? 1 : 0);
