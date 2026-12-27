// Measures every lazy widget and writes its static placeholder and reserved height.
// Usage: node tools/measure-widgets.mjs [--write] [--pages m00-slope,m01-vectors] [--widths 375,900,1280] [--report-md <file>]
//        [--timeout ms] [--root dir]
// Without --write it only reports. Pages come from data/course.json (one per built concept) and are measured in parallel.
// --write --pages <id> updates only those pages and their rules; every other widget keeps its rules exactly. --write always sweeps every
//   width, so it cannot be combined with --widths. Run it after adding or changing a widget; tests/e2e/widgets-lazy.mjs fails if a placeholder is stale.
// A page that cannot be measured is named, the exit status is 1, and nothing is written: no page, no CSS, no report.
// --report-md <file> appends a Markdown table of the height reserved in assets/css/widget-reserve.css against the height measured on this machine,
//   per widget and width (CI runs it on failure so the job summary shows the Linux numbers). It never writes the CSS or the pages.
// --timeout: how long a page may take to register and mount its widgets (default 30000). --root: another copy of the site (used by the test).
// For each widget it mounts the real thing, then sweeps the viewport width. At each width it records the widget's own
// width and the height of everything below the drawing (controls + readout). That height is a step function of the
// widget's width (the controls wrap), written as @container rules to assets/css/widget-reserve.css.
// The title and description are copied into the page as the placeholder's visible text.
import fs from "node:fs";
import path from "node:path";
import { requirePlaywright, serveStatic, siteRoot } from "./lib/playwright.mjs";
import { defaultJobs } from "./lib/jobs.mjs";
import { bands, buildReserve, hostNames, reserveLines, withPlaceholder } from "./lib/widget-reserve.mjs";

const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const ROOT = path.resolve(arg("--root") ?? siteRoot);
const TIMEOUT = Number(arg("--timeout") ?? 30000);
const CSS_FILE = path.join(ROOT, "assets/css/widget-reserve.css");
const WRITE = process.argv.includes("--write");
const REPORT_MD = arg("--report-md");
if (REPORT_MD && WRITE) { console.error("--report-md only reports: do not combine it with --write"); process.exit(1); }
const course = JSON.parse(fs.readFileSync(path.join(ROOT, "data/course.json"), "utf8"));
const only = arg("--pages")?.split(",") ?? null;       // concept ids; default is every built concept page in course.json
const WIDTHS = arg("--widths")?.split(",").map(Number) ?? null;   // sample only these widths (checkpoint runs; cannot --write)
if (WRITE && WIDTHS) { console.error("--write needs the full sweep: do not combine it with --widths"); process.exit(1); }
const BUILT = course.modules.flatMap((m) => m.concepts.filter((c) => m.status === "built" && c.status === "built"));
const unknown = (only ?? []).filter((id) => !BUILT.some((c) => c.id === id));
if (unknown.length) { console.error(`--pages: no built concept called ${unknown.join(", ")}`); process.exit(1); }
const PAGES = BUILT.filter((c) => !only || only.includes(c.id)).map((c) => c.path);
const pageFile = (page) => path.join(ROOT, page, "index.html");
const STEP = 1; // 1px: the controls wrap at exact widths, and a coarser sweep leaves a window where the reserve is one line off
const JOBS = defaultJobs(); // pages measured at the same time (default 2, MLMATH_JOBS overrides)

const pw = await requirePlaywright("measure-widgets");
const server = await serveStatic(ROOT);
const browser = await pw.chromium.launch();

// Resolves once every widget on the page is mounted. A page with a question file registers its widgets only after its questions have
// loaded, which can be after the load event, so mounting has to wait until every host is registered (data-lazy is set).
async function mountEverything(pg) {
  const states = () => pg.evaluate(() => [...document.querySelectorAll("[data-widget]")].map((h) => [h.dataset.widget, h.dataset.lazy ?? "not registered"]));
  const listed = async (bad) => (await states()).filter(([, s]) => bad(s)).map(([n, s]) => `${n} (${s})`).join(", ");
  const waitFor = async (what, fn) => {
    try { await pg.waitForFunction(fn, null, { timeout: TIMEOUT }); } catch (err) {
      if (err.name !== "TimeoutError") throw err;
      throw new Error(`TimeoutError: widgets not ${what} after ${TIMEOUT} ms: ${await listed((s) => s !== "mounted")}`);
    }
  };
  if (!(await states()).length) throw new Error("no widget on the page");
  await waitFor("registered", () => [...document.querySelectorAll("[data-widget]")].every((h) => h.dataset.lazy));
  await pg.evaluate(async () => { (await import(new URL("assets/js/widgets.mjs", new URL(document.querySelector('meta[name="site-root"]').content, document.baseURI)).href)).mountAllLazy(); });
  await waitFor("mounted", () => [...document.querySelectorAll("[data-widget]")].every((h) => ["mounted", "failed"].includes(h.dataset.lazy)));
  const broken = await listed((s) => s === "failed");
  if (broken) throw new Error(`widget failed to mount: ${broken}`);
}

const problems = [];   // "page: what went wrong"; anything here means nothing is written
const stopped = () => WRITE && problems.length > 0;

async function measure(page) {
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 900 } });
  const pg = await ctx.newPage();
  const uncaught = [];
  pg.on("pageerror", (e) => uncaught.push(e.message));
  try {
    const res = await pg.goto(`${server.base}${page}`);
    if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
    await mountEverything(pg);
    return await sweep(pg);
  } catch (err) {
    throw new Error(`${err.message}${uncaught.length ? ` [page error: ${uncaught[0]}]` : ""}`);
  } finally { await ctx.close(); }
}

async function sweep(pg) {
  await pg.evaluate(() => document.fonts.ready);
  const info = new Map(); // name -> { title, desc, samples: [[hostWidth, reserve]] }
  const widths = [];
  if (WIDTHS) widths.push(...WIDTHS); else for (let w = 1500; w >= 320; w -= STEP) widths.push(w);
  for (const width of widths) {
    if (stopped()) return null;   // another page failed, so nothing will be written: do not finish the sweep
    await pg.setViewportSize({ width, height: 900 });
    await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const rows = await pg.evaluate(() => [...document.querySelectorAll("[data-widget]")].map((h) => {
      const fig = h.querySelector(".widget-draw");
      const last = h.querySelector(".readout") ?? h.querySelector(".widget-controls");
      return { name: h.dataset.widget, title: h.querySelector(".widget-title").textContent, desc: fig.getAttribute("aria-label"),
        hostWidth: h.getBoundingClientRect().width, reserve: last.getBoundingClientRect().bottom - fig.getBoundingClientRect().bottom };
    }));
    for (const r of rows) {
      const e = info.get(r.name) ?? { title: r.title, desc: r.desc, samples: [] };
      e.samples.push([Math.floor(r.hostWidth), Math.ceil(r.reserve), width]);   // [widget width, reserve, viewport width]
      info.set(r.name, e);
    }
  }
  return info;
}

// Pages are measured in parallel; the results are used in course order so the generated CSS does not depend on timing.
const results = new Array(PAGES.length);
let nextJob = 0;
await Promise.all(Array.from({ length: Math.min(JOBS, PAGES.length) }, async () => {
  while (nextJob < PAGES.length && !stopped()) {
    const i = nextJob++;
    try { results[i] = await measure(PAGES[i]); } catch (err) { problems.push(`${PAGES[i]}: ${err.message}`); }
  }
}));
await browser.close();
await server.close();

// Work out every file first; write only when all of them are complete.
const files = new Map();      // file -> new content
const measured = new Map();   // widget name -> CSS lines
PAGES.forEach((page, i) => {
  if (!results[i]) return;    // not measured: already in problems, or skipped because another page failed
  try {
    let html = fs.readFileSync(pageFile(page), "utf8");
    const absent = hostNames(html).filter((n) => !results[i].has(n));
    if (absent.length) throw new Error(`in the HTML but not measured: ${absent.join(", ")}`);
    for (const [name, e] of results[i]) {
      if (measured.has(name)) throw new Error(`duplicate widget name ${name}`);
      measured.set(name, reserveLines(name, e.samples));
      const heights = e.samples.map((x) => x[1]);
      console.log(`${page}${name}: ${WIDTHS ? [...e.samples].sort((a, b) => a[0] - b[0]).map(([w, h]) => `${w}px→${h}`).join(" ") : `${bands(e.samples).length} bands, ${Math.min(...heights)} to ${Math.max(...heights)}px`}`);
      html = withPlaceholder(html, name, e.title, e.desc);
    }
    files.set(pageFile(page), html);
  } catch (err) { problems.push(`${page}: ${err.message}`); }
});
if (WRITE && !problems.length) {
  try {
    files.set(CSS_FILE, buildReserve({ pages: BUILT.map((c) => ({ page: c.path, names: hostNames(fs.readFileSync(pageFile(c.path), "utf8")) })), measured, existingCss: fs.readFileSync(CSS_FILE, "utf8") }));
  } catch (err) { problems.push(err.message); }
}
if (problems.length) {
  for (const p of problems) console.error(`FAIL  ${p}`);
  console.error(`could not measure everything: ${WRITE || REPORT_MD ? "nothing was written" : "see above"}`);
  process.exit(1);
}
if (WRITE) for (const [file, text] of files) if (fs.readFileSync(file, "utf8") !== text) { fs.writeFileSync(file, text); console.log(`wrote ${path.relative(ROOT, file)}`); }
if (REPORT_MD) {
  // The reserve the page uses at a widget width: the base min-height, then the last @container rule whose min-width fits.
  const reserveCss = fs.readFileSync(CSS_FILE, "utf8");
  const reservedAt = (name, w) => {
    const q = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    let h = Number(new RegExp(`^\\[data-widget="${q}"\\] \\.widget-reserve \\{ min-height: (\\d+)px`, "m").exec(reserveCss)?.[1] ?? NaN);
    for (const m of reserveCss.matchAll(new RegExp(`@container \\(min-width: (\\d+)px\\) \\{ \\[data-widget="${q}"\\] \\.widget-reserve \\{ min-height: (\\d+)px`, "g"))) if (Number(m[1]) <= w) h = Number(m[2]);
    return h;
  };
  const rows = [];
  PAGES.forEach((page, i) => { for (const [name, e] of results[i]) for (const [host, measured, vp] of e.samples) rows.push({ name, vp, host, measured, reserved: reservedAt(name, host) }); });
  const bad = rows.filter((r) => Math.abs(r.reserved - r.measured) > 1.5);
  const lines = ["", "### Widget reserve: reserved vs measured on this runner", "",
    `${rows.length} samples (${[...new Set(rows.map((r) => r.vp))].join(", ")} px viewports); **${bad.length}** where reserved and measured differ by more than 1.5 px (the e2e-widgets tolerance).`, "",
    "| widget | viewport | widget width | reserved (px) | measured (px) | measured - reserved |", "|---|---:|---:|---:|---:|---:|"];
  for (const r of rows.filter((x) => bad.includes(x) || [320, 375, 768, 1280].includes(x.vp))) lines.push(`| ${r.name} | ${r.vp} | ${r.host} | ${r.reserved} | ${r.measured} | ${r.measured - r.reserved}${bad.includes(r) ? " **differs**" : ""} |`);
  lines.push("", "Rows shown: every difference, plus all widgets at 320, 375, 768 and 1280 px.", "");
  fs.appendFileSync(REPORT_MD, lines.join("\n"));
  console.log(`report appended to ${REPORT_MD}: ${rows.length} samples, ${bad.length} differing`);
}
