// E2E for tools/measure-widgets.mjs, on temporary copies of the site (the repo itself is never written):
//   1. a page whose questions arrive late is still measured, and --write --pages updates that page and its rules only;
//   2. a page whose questions never arrive, or whose widget throws, fails, is named, and nothing at all is written.
// The two parts run at the same time, each on its own copy.
// Run: node tests/e2e/measure-widgets.mjs   (Playwright needed; prints SKIPPED and exits 1 otherwise)
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { requirePlaywright, siteRoot } from "../../tools/lib/playwright.mjs";
import { parseReserve } from "../../tools/lib/widget-reserve.mjs";

await requirePlaywright("measure-widgets e2e");
let failures = 0, checks = 0;
const check = (ok, label) => { checks++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };

// This page has a question file and its widget is far below the first screen, so nothing but the tool mounts it.
const ID = "m04-derivatives", PAGE = "modules/04-vector-calculus/derivatives/", WIDGET = "secant";
const CSS = "assets/css/widget-reserve.css";
const CHECKS = "assets/js/checks.mjs";
const START = "export async function renderChecks() {";

function makeCopy() {
  const dir = mkdtempSync(path.join(tmpdir(), "measure-widgets-"));
  for (const d of ["assets", "data", "modules", "vendor"]) cpSync(path.join(siteRoot, d), path.join(dir, d), { recursive: true });
  const at = (f) => path.join(dir, f);
  const read = (f) => readFileSync(at(f), "utf8");
  const write = (f, text) => writeFileSync(at(f), text);
  return {
    at, read, write,
    edit(f, from, to) { const s = read(f); if (!s.includes(from)) throw new Error(`${f} no longer contains: ${from}`); write(f, s.replace(from, () => to)); },
    snapshot: () => new Map(readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
      .map((e) => path.join(e.parentPath, e.name)).map((f) => [path.relative(dir, f), readFileSync(f, "latin1")])),
    run: (...args) => new Promise((done) => {
      const p = spawn("node", [path.join(siteRoot, "tools/measure-widgets.mjs"), "--root", dir, ...args]);
      let out = "";
      for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { out += d; });
      p.on("close", (status) => done({ status, out }));
    }),
    remove: () => rmSync(dir, { recursive: true, force: true }),
  };
}
const changed = (a, b) => [...new Set([...a.keys(), ...b.keys()])].filter((f) => a.get(f) !== b.get(f)).sort();

// 1: questions 1.5 s late, a stale title in the page and a stale rule in the CSS
async function updatesOnePage() {
  const c = makeCopy();
  try {
    const original = c.read(PAGE + "index.html"), originalCss = parseReserve(c.read(CSS));
    c.edit(CHECKS, START, `${START}\n  await new Promise((r) => setTimeout(r, 1500));`);
    c.edit(PAGE + "index.html", '<p class="widget-title">', '<p class="widget-title">Stale ');
    c.write(CSS, c.read(CSS).replace(originalCss.get(WIDGET).join("\n"), `[data-widget="${WIDGET}"] .widget-reserve { min-height: 9999px; }`));
    check(c.read(CSS).includes("9999px"), `setup: the ${WIDGET} rule was made stale`);
    const before = c.snapshot();
    const r = await c.run("--write", "--pages", ID);
    check(r.status === 0, `late questions: exit ${r.status}\n${r.out}`);
    const wrote = changed(before, c.snapshot());
    check(wrote.join() === [CSS, `${PAGE}index.html`].sort().join(), `--write --pages wrote: ${wrote.join(", ")}`);
    check(c.read(PAGE + "index.html") === original, "the page is not back to its measured placeholder");
    const now = parseReserve(c.read(CSS));
    check([...now.keys()].join() === [...originalCss.keys()].join(), "the widgets in the CSS, or their order, changed");
    for (const [name, lines] of originalCss) if (name !== WIDGET) check(now.get(name)?.join() === lines.join(), `${name}: its rules changed, but only ${WIDGET} was measured`);
    check(!c.read(CSS).includes("9999px"), `the stale ${WIDGET} rule was not replaced`);
  } finally { c.remove(); }
}

// 2: one good page (made stale, so a partial write would show) with one that cannot be measured
async function writesNothingOnFailure() {
  const c = makeCopy();
  try {
    const originalChecks = c.read(CHECKS);
    const pages = ["--pages", `m00-slope,${ID}`];
    const fails = async (label, reason, ...args) => {
      const before = c.snapshot();
      const r = await c.run(...args);
      check(r.status === 1, `${label}: exit ${r.status}`);
      check(r.out.includes(`FAIL  ${PAGE}: `) && reason.test(r.out), `${label}: the message does not name the page and the reason\n${r.out}`);
      const wrote = changed(before, c.snapshot());
      check(wrote.length === 0, `${label}: wrote ${wrote.join(", ")}`);
    };
    c.edit("modules/00-foundations/slope/index.html", '<p class="widget-title">', '<p class="widget-title">Stale ');
    c.edit(CHECKS, START, `${START}\n  await new Promise(() => {});`);
    await fails("questions never arrive", new RegExp(`${WIDGET} \\(not registered\\)`), "--write", ...pages, "--timeout", "3000");
    await fails("questions never arrive, report", /nothing was written/, ...pages, "--widths", "375", "--timeout", "3000", "--report-md", c.at("report.md"));
    c.write(CHECKS, originalChecks);
    c.edit("assets/js/widgets.mjs", "entry.mountFn(el);", `if (el.dataset.widget === "${WIDGET}") throw new Error("broken on purpose"); entry.mountFn(el);`);
    await fails("widget throws", new RegExp(`widget failed to mount: ${WIDGET}`), "--write", ...pages);
  } finally { c.remove(); }
}

const parts = await Promise.allSettled([updatesOnePage(), writesNothingOnFailure()]);
for (const p of parts) if (p.status === "rejected") check(false, String(p.reason?.stack ?? p.reason));

console.log(failures ? `${failures} of ${checks} checks failed` : `measure-widgets e2e: ${checks} checks passed`);
process.exit(failures ? 1 : 0);
