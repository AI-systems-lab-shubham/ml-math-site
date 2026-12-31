// One command for the module checklist: unit tests, course, glossary, claims, e2e, ui-verify, email hygiene.
// Usage: node tools/verify.mjs [--fast | --changed | --full] [--timings] [--plan] [--only a,b,c] [--skip-e2e] [--skip-ui]
//   --fast     unit, course, lesson-top, page-chrome, glossary, claims, numbers-static, markup-static, fonts. No browser. Use after every change.
//   --changed  the --fast steps, then the e2e tests and ui-verify (375, 900, 1280 px) for the pages that depend on the files
//              changed since the last passing --full (reports/last-full-pass), plus uncommitted and untracked files.
//              A shared, core, unused or unclassifiable file, a missing or unusable marker: runs --full instead.
//              --base <ref> diffs from that ref instead of the marker (for example origin/main).
//   --full     everything (the default). On a clean tree where nothing failed it records HEAD in reports/last-full-pass.
//   --timings  print the time of every step.   --plan  print what would run and exit.
// Parallelism: ui-verify, measure-widgets and node --test run 2 at a time; MLMATH_JOBS=N overrides.
// Exit 0 only if nothing failed. Browser and email steps that could not run are listed as SKIPPED.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir, platform } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defaultJobs, isTimeout } from "./lib/jobs.mjs";
import { buildGraph, changedSince, classify, e2eFor, listFiles } from "./lib/deps.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const opt = (n) => (flag(n) ? argv[argv.indexOf(n) + 1] : null);
const MARKER = join(root, "reports/last-full-pass");
const CHANGED_WIDTHS = "375,900,1280";

// Node 24 treats a directory argument as a file, so the test files are listed explicitly (tests/e2e is not included).
const ALL_STEPS = [
  { name: "unit", fast: true, cmd: ["node", "--test", `--test-concurrency=${defaultJobs()}`, ...readdirSync(join(root, "tests")).filter((f) => f.endsWith(".test.mjs")).map((f) => `tests/${f}`)] },
  { name: "course", fast: true, cmd: ["node", "tools/check-course.mjs"] },
  { name: "lesson-top", fast: true, cmd: ["node", "tools/lesson-top.mjs", "--check"] },
  { name: "page-chrome", fast: true, cmd: ["node", "tools/page-chrome.mjs", "--check"] },
  { name: "glossary", fast: true, cmd: ["node", "tools/check-glossary.mjs"] },
  { name: "fonts", fast: true, cmd: ["node", "tools/check-fonts.mjs"] },
  { name: "claims", fast: true, cmd: ["node", "tools/check-claims.mjs"] },
  { name: "numbers-static", fast: true, cmd: ["node", "tools/check-numbers.mjs", "--static"] },
  { name: "markup-static", fast: true, cmd: ["node", "tools/check-markup.mjs", "--static"] },
  { name: "markup", cmd: ["node", "tools/check-markup.mjs", "--browser"], browser: true },
  { name: "numbers", cmd: ["node", "tools/check-numbers.mjs", "--browser"], browser: true },
  { name: "e2e-nav", cmd: ["node", "tests/e2e/nav-reachable.mjs"], browser: true },
  { name: "e2e-symbols", cmd: ["node", "tests/e2e/symbols.mjs"], browser: true },
  { name: "e2e-progress-menu", cmd: ["node", "tests/e2e/progress-menu.mjs"], browser: true },
  { name: "e2e-lesson-nav", cmd: ["node", "tests/e2e/lesson-nav.mjs"], browser: true },
  { name: "e2e-first-hint", cmd: ["node", "tests/e2e/first-hint.mjs"], browser: true },
  { name: "e2e-a11y-names", cmd: ["node", "tests/e2e/a11y-names.mjs"], browser: true },
  { name: "e2e-widget-inputs", cmd: ["node", "tests/e2e/widget-inputs.mjs"], browser: true, pagesArg: true },
  { name: "e2e-structure", cmd: ["node", "tests/e2e/structure.mjs"], browser: true },
  { name: "e2e-redirects", cmd: ["node", "tests/e2e/redirects.mjs"], browser: true },
  { name: "e2e-glossary-links", cmd: ["node", "tests/e2e/glossary-links.mjs"], browser: true },
  { name: "e2e-switcher", cmd: ["node", "tests/e2e/module-switcher.mjs"], browser: true },
  { name: "e2e-planned-labels", cmd: ["node", "tests/e2e/planned-labels.mjs"], browser: true },
  { name: "e2e-readout", cmd: ["node", "tests/e2e/widget-readout.mjs"], browser: true },
  { name: "e2e-widgets", cmd: ["node", "tests/e2e/widgets-lazy.mjs"], browser: true, pagesArg: true },
  { name: "e2e-measure", cmd: ["node", "tests/e2e/measure-widgets.mjs"], browser: true },
  { name: "e2e-checks", cmd: ["node", "tests/e2e/checks.mjs"], browser: true },
  { name: "e2e-quiz", cmd: ["node", "tests/e2e/quiz.mjs"], browser: true },
  { name: "e2e-answer-boxes", cmd: ["node", "tests/e2e/answer-boxes.mjs"], browser: true },
  { name: "e2e-404", cmd: ["node", "tests/e2e/404.mjs"], browser: true },
  { name: "e2e-predictor", cmd: ["node", "tests/e2e/predictor.mjs"], browser: true },
  { name: "e2e-theme", cmd: ["node", "tests/e2e/theme.mjs"], browser: true },
  { name: "ui", cmd: ["node", "tools/ui-verify.mjs"], browser: true, ui: true },
  // Dark theme at three widths (its own --widths comes first, so --changed's appended widths do not override it).
  { name: "ui-dark", cmd: ["node", "tools/ui-verify.mjs", "--scheme", "dark", "--widths", "375,900,1280"], browser: true, ui: true },
  { name: "email", cmd: ["node", "tools/check-email.mjs"], skipWhen: (out) => /^skipped:/m.test(out) },
];
const only = opt("--only")?.split(",").filter(Boolean) ?? null;   // step names; they run in the order given
const unknown = (only ?? []).filter((n) => !ALL_STEPS.some((s) => s.name === n));
if (unknown.length) { console.error(`--only: unknown step(s) ${unknown.join(", ")}. Known: ${ALL_STEPS.map((s) => s.name).join(", ")}`); process.exit(2); }

const git = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8" });
const treeClean = () => { const r = git("status", "--porcelain"); return r.status === 0 && r.stdout.trim() === ""; };

const tiers = ["--fast", "--changed", "--full"].filter(flag);
if (tiers.length > 1) { console.error(`Choose one tier, got ${tiers.join(" ")}`); process.exit(2); }
let tier = (tiers[0] ?? "--full").slice(2);

// --changed: pick a base, list the changed files, and either select pages or escalate.
let plan = null;   // { base, changed, pages, ignored } when --changed stays partial
const notes = [];
if (tier === "changed") {
  let base = opt("--base"), baseNote;
  if (base) {
    const ok = git("rev-parse", "--verify", "--quiet", `${base}^{commit}`);
    if (ok.status !== 0) { notes.push(`--base ${base} is not a commit`); tier = "full"; }
    else baseNote = `${base} (--base)`;
  } else {
    let sha = "";
    try { sha = readFileSync(MARKER, "utf8").trim(); } catch { /* missing or unreadable */ }
    if (!/^[0-9a-f]{40}$/.test(sha)) notes.push("no usable reports/last-full-pass marker");
    else if (git("cat-file", "-e", `${sha}^{commit}`).status !== 0) notes.push(`marker commit ${sha.slice(0, 9)} does not exist`);
    else if (git("merge-base", "--is-ancestor", sha, "HEAD").status !== 0) notes.push(`marker commit ${sha.slice(0, 9)} is not an ancestor of HEAD`);
    else { base = sha; baseNote = `${sha.slice(0, 9)} (last passing --full)`; }
    if (!base) tier = "full";
  }
  if (tier === "changed") {
    const files = listFiles(root);
    const changed = changedSince(root, base);
    const cls = classify(changed, buildGraph(root, files));
    if (cls.escalate.length) {
      notes.push(`base ${baseNote}`, ...cls.escalate.map((e) => `${e.file}: ${e.reason}`));
      tier = "full";
    } else plan = { baseNote, changed, pages: [...cls.pages], ignored: cls.ignored, why: cls.why };
  }
}
if (notes.length && tier === "full" && tiers.includes("--changed")) console.log(`--changed -> running --full\n  ${notes.join("\n  ")}\n`);

// Choose the steps for the tier.
let steps = ALL_STEPS.map((s) => ({ ...s }));
if (tier === "fast") steps = steps.filter((s) => s.fast);
if (plan) {
  console.log(`--changed: base ${plan.baseNote}; ${plan.changed.length} changed file(s)${plan.ignored.length ? `, ${plan.ignored.length} ignored (docs and settings)` : ""}`);
  for (const [f, w] of plan.why) console.log(`  ${f} -> ${w}`);
  const want = e2eFor(new Set(plan.pages));
  const m1 = plan.pages.filter((k) => /^m01-/.test(k));
  steps = steps.filter((s) => s.fast || want.has(s.name) || (s.ui && plan.pages.length));
  steps = steps.filter((s) => !s.pagesArg || m1.length);
  for (const s of steps) {
    if (s.pagesArg) s.cmd = [...s.cmd, "--pages", m1.join(",")];
    if (s.ui) s.cmd = [...s.cmd, "--pages", plan.pages.join(","), "--widths", CHANGED_WIDTHS];
  }
  console.log(plan.pages.length ? `  pages: ${plan.pages.join(", ")}` : "  no page affected: only the --fast steps run");
}
if (only) steps = only.map((n) => steps.find((s) => s.name === n)).filter(Boolean);   // in the order given
console.log(`tier: ${tier}${plan ? " (partial)" : ""}; steps: ${steps.map((s) => s.name).join(", ")}\n`);
if (flag("--plan")) process.exit(0);

// macOS only: show swap and memory pressure first, because a busy machine makes browser steps time out.
if (platform() === "darwin") {
  const sh = (c, a) => { const r = spawnSync(c, a, { encoding: "utf8" }); return r.status === 0 ? r.stdout : ""; };
  const sw = sh("sysctl", ["-n", "vm.swapusage"]).match(/total = ([\d.]+)M\s+used = ([\d.]+)M/);
  const free = sh("memory_pressure", ["-Q"]).match(/free percentage: (\d+)%/);
  const usedPct = sw ? (Number(sw[2]) / Number(sw[1])) * 100 : null;
  const freePct = free ? Number(free[1]) : null;
  console.log(`memory: swap ${sw ? `${Math.round(sw[2])} of ${Math.round(sw[1])} MB used (${Math.round(usedPct)}%)` : "unknown"}; memory free ${freePct ?? "unknown"}%; jobs ${defaultJobs()}`);
  if ((usedPct ?? 0) > 75 || (freePct ?? 100) < 15) console.log("WARNING: memory pressure is high. Close apps before the browser steps, or expect TimeoutErrors (reported as 'environment busy').\n");
  else console.log("");
}

// axe-core for ui-verify: AXE_PATH if set, else the copy in ~/.dev-tools/axe, else /tmp/axe. Missing means ui-verify reports SKIPPED, which fails.
const axePath = [process.env.AXE_PATH, join(homedir(), ".dev-tools/axe/node_modules/axe-core/axe.min.js"), "/tmp/axe/node_modules/axe-core/axe.min.js"].find((p) => p && existsSync(p));

// Browser processes started by Playwright (its own downloaded browsers live under ms-playwright) that are still running between steps.
// A step that leaves some behind can slow or break the next one, so the count is logged after every step.
const browsersRunning = () => { const r = spawnSync("pgrep", ["-f", "ms-playwright"], { encoding: "utf8" }); return r.status === 0 ? r.stdout.split("\n").filter(Boolean).length : 0; };
const startedClean = treeClean();
const results = [];
const t0 = performance.now();
for (const step of steps) {
  if (flag("--skip-e2e") && step.browser) { results.push({ name: step.name, status: "SKIPPED", note: "--skip-e2e", ms: 0 }); continue; }
  if (flag("--skip-ui") && step.ui) { results.push({ name: step.name, status: "SKIPPED", note: "--skip-ui (counts as a failure)", ms: 0 }); continue; }
  const t = performance.now();
  const r = spawnSync(step.cmd[0], step.cmd.slice(1), { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: step.ui && axePath ? { ...process.env, AXE_PATH: axePath } : process.env });
  const ms = performance.now() - t;
  const out = `${r.stdout}${r.stderr}`;
  let status = r.status === 0 ? "PASS" : "FAIL";
  let note = "";
  if (r.status !== 0 && /SKIPPED:/.test(out)) { status = "SKIPPED"; note = "did not run; counts as a failure"; }
  else if (r.status === 0 && step.skipWhen?.(out)) { status = "SKIPPED"; note = out.trim().split("\n")[0]; }
  else if (r.status !== 0) {
    note = out.trim().split("\n").slice(-6).join("\n    ");
    if (isTimeout(out)) note = `environment busy: TimeoutError (still a failure; free memory or rerun)\n    ${note}`;
  }
  results.push({ name: step.name, status, note, ms, browsers: step.browser ? browsersRunning() : null });
}
const total = performance.now() - t0;

const secs = (ms) => `${(ms / 1000).toFixed(1)}s`;
const showTimes = flag("--timings");
const orphaned = results.filter((r) => r.browsers > 0);
for (const r of results) console.log(`${r.status.padEnd(8)} ${r.name}${showTimes ? `  ${secs(r.ms)}` : ""}${showTimes && r.browsers !== null ? `  browsers left: ${r.browsers}` : ""}${r.note ? `\n    ${r.note}` : ""}`);
if (showTimes) console.log(`\ntotal    ${secs(total)}`);
const failed = results.filter((r) => r.status === "FAIL" || (r.status === "SKIPPED" && r.note.includes("counts as a failure")));
if (orphaned.length) console.log(`\nbrowser processes left running after: ${orphaned.map((r) => `${r.name} (${r.browsers})`).join(", ")}`);
console.log(failed.length ? `\n${failed.length} step(s) failed` : "\nAll steps that ran passed" + (results.some((r) => r.status === "SKIPPED") ? " (some were SKIPPED, see above)" : ""));

// Record the commit of a complete, passing --full run on a clean tree (a skipped e2e or ui step never qualifies).
const complete = tier === "full" && !only && !flag("--skip-e2e") && !flag("--skip-ui") && results.length === ALL_STEPS.length;
if (complete && !failed.length) {
  const head = git("rev-parse", "HEAD").stdout.trim();
  if (startedClean && treeClean() && /^[0-9a-f]{40}$/.test(head)) {
    mkdirSync(dirname(MARKER), { recursive: true });
    writeFileSync(MARKER, `${head}\n`);
    console.log(`recorded ${head.slice(0, 9)} in reports/last-full-pass`);
  } else console.log("marker not updated: the working tree was not clean");
}
process.exit(failed.length ? 1 : 0);
