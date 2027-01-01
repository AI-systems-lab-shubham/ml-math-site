// Trains the tiny predictor of Module 10 on many random starts and writes the results. Run by hand, never in CI: accuracy can differ a little between machines.
//   node tools/train-demo.mjs --run <setting> --starts 1-30     one setting on some starts, saved in reports/demo-runs/ (git-ignored). Two of these at a time at most.
//   node tools/train-demo.mjs --list                            what has been saved so far
//   node tools/train-demo.mjs --write                           data/trained-demo.json from the saved runs plus the two models the page shows; says what is missing
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { cpus } from "node:os";
import { attentionModel, windowModel, trainer, scoreStories, passed, countNumbers } from "../assets/js/predictor-math.mjs";
import { buildStories, patternProblems, fingerprint } from "../assets/js/story-math.mjs";
import { DEMO, PLACES_KEPT } from "../assets/js/predictor-setup.mjs";

const at = (f) => new URL(`../${f}`, import.meta.url), patterns = JSON.parse(readFileSync(at("data/story-patterns.json"), "utf8")), RUNS = at("reports/demo-runs/");
const fail = (m) => { console.error(`✗ ${m}`); process.exit(1); };
const problems = patternProblems(patterns);
if (problems.length) fail(`data/story-patterns.json: ${problems.join("; ")}. Nothing was written.`);
const S = buildStories(patterns), V = S.vocabulary.length, print = fingerprint(patterns);
const attention = (o) => (seed) => attentionModel(seed, { V, places: PLACES_KEPT, ...o }), fall = (steps, fallFrom) => ({ rate: 0.02, steps, fallFrom, end: 0.001, method: "adam" }), plain = (rate, steps = 1200) => ({ rate, steps, method: "plain" }), WIDE = { d: 32, queryScale: 0.1 };

const WHOLE_RATE = 1;   // chosen on starts 1 to 3
/** Every setting that was tried. `demo` and `window` are the two models on the page. */
const SETTINGS = {
  "level": [attention({}), { rate: 0.02, steps: 1600, method: "adam" }],
  "small-query": [attention({ queryScale: 0.1 }), { rate: 0.02, steps: 1600, method: "adam" }],
  "fall": [attention({}), fall(1600, 800)],
  "small-query-fall": [attention({ queryScale: 0.1 }), fall(1600, 800)],
  "small-query-fall-1200": [attention({ queryScale: 0.1 }), fall(1200, 600)],
  "small-query-fall-1200-wide": [attention({ queryScale: 0.1, d: 32 }), fall(1200, 600)],
  "small-query-fall-1200-batch-32": [attention({ queryScale: 0.1 }), { ...fall(1200, 600), batch: 32 }],
  "tiny-query-fall-1200": [attention({ queryScale: 0.01 }), fall(1200, 600)],
  "demo": [attention(DEMO.attention.model), DEMO.attention.training],
  "window": [(seed) => windowModel(seed, { V, ...DEMO.window.model }), DEMO.window.training],
  "whole-story-plain": [(seed) => windowModel(seed, { V, sees: 33, d: 12, hidden: 48 }), plain(WHOLE_RATE)],
  "whole-story": [(seed) => windowModel(seed, { V, sees: 33, d: 12, hidden: 48 }), { rate: 0.02, steps: 800, method: "adam" }],
  ...Object.fromEntries([0.3, 1, 2, 3].map((rate) => [`plain-${rate}`, [attention(WIDE), plain(rate)]])),
  "plain-3-fall": [attention(WIDE), { ...plain(3), fallFrom: 600, end: 0.3 }],
  ...Object.fromEntries([0.1, 0.3, 1, 3].map((rate) => [`window-plain-${rate}`, [(seed) => windowModel(seed, { V, ...DEMO.window.model }), plain(rate)]])),
  ...Object.fromEntries([0.3, 0.5, 1, 2, 3].map((rate) => [`whole-story-plain-${rate}`, [(seed) => windowModel(seed, { V, sees: 33, d: 12, hidden: 48 }), plain(rate)]])),
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
function train(name, seed) {
  const [make, plan] = SETTINGS[name], model = make(seed), step = trainer(model, S.trainingIds, { seed, ...clean(plan) }), began = performance.now();
  let away = null;   // the step at which the numbers ran away, if they did
  for (let i = 1; i <= plan.steps && away === null; i++) if (Number.isNaN(step())) away = i;
  return { model, away, seconds: (performance.now() - began) / 1000 };
}
const saved = () => (existsSync(RUNS) ? readdirSync(RUNS).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(new URL(f, RUNS), "utf8"))).filter((r) => r.patterns === print) : []);
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;

const args = process.argv.slice(2), after = (k) => args[args.indexOf(k) + 1];
if (args.includes("--run")) {
  const name = after("--run"), [a, b = a] = after("--starts").split("-").map(Number);
  if (!SETTINGS[name]) fail(`unknown setting "${name}": ${Object.keys(SETTINGS).join(", ")}`);
  mkdirSync(RUNS, { recursive: true });
  for (let seed = a; seed <= b; seed++) {
    const { model, seconds, away } = train(name, seed), score = away ? { place: 0, colour: 0, bits: null } : scoreStories(model, S.testIds, S.ask), row = { setting: name, plan: clean(SETTINGS[name][1]), patterns: print, start: seed, numbers: countNumbers(model), seconds, ...score, ...(away ? { away } : {}), passed: passed(score, S.testIds.length) };
    writeFileSync(new URL(`${name}-${seed}.json`, RUNS), JSON.stringify(row));
    console.log(`${name} ${seed}: place ${score.place}, colour ${score.colour}, ${away ? `RAN AWAY at step ${away}` : `${score.bits.toFixed(3)} bits`}, ${seconds.toFixed(1)} s${row.passed ? "" : "  not passed"}`);
  }
} else if (args.includes("--list")) {
  const all = saved();
  for (const name of new Set(all.map((r) => r.setting))) { const l = all.filter((r) => r.setting === name).sort((x, y) => x.start - y.start); console.log(`${name}: ${l.filter((r) => r.passed).length} of ${l.length} passed; place ${mean(l.map((r) => r.place)).toFixed(1)}, colour ${mean(l.map((r) => r.colour)).toFixed(1)} of 60; ${mean(l.filter((r) => r.bits !== null).map((r) => r.bits)).toFixed(4)} bits; ${mean(l.map((r) => r.seconds)).toFixed(1)} s; not passed: ${l.filter((r) => !r.passed).map((r) => `${r.start} (${r.away ? `ran away at step ${r.away}` : `${r.place}, ${r.colour}`})`).join(", ") || "none"}`); }
} else if (args.includes("--write")) {
  const all = saved(), fresh = [61, 90], of = (name, a, b) => all.filter((r) => r.setting === name && r.start >= a && r.start <= b).sort((x, y) => x.start - y.start);
  const TRIED = { attention: ["plain-2", "plain-3", "plain-3-fall"], window: ["window-plain-0.1", "window-plain-0.3", "window-plain-1", "window-plain-3"] }, choice = [...TRIED.attention, ...TRIED.window].map((k) => [k, 1, 30]);
  const wholeTried = ["whole-story-plain-0.3", "whole-story-plain-0.5", "whole-story-plain-1", "whole-story-plain-2"].map((k) => [k, 1, 3]);
  const want = [["demo", ...fresh], ["window", ...fresh], ["whole-story-plain", 11, 20]];
  const missing = [...want, ...choice, ...wholeTried].filter(([n, a, b]) => of(n, a, b).length !== b - a + 1);
  if (missing.length) fail(`missing runs: ${missing.map(([n, a, b]) => `--run ${n} --starts ${a}-${b}`).join("; ")}`);
  const row = ([n, a, b]) => { const l = of(n, a, b), { fallFrom, end, rate } = l[0].plan, avg = (f) => Number(mean(l.map(f)).toFixed(2)); return { setting: n, rate, ...(fallFrom ? { fallFrom, end } : {}), starts: [a, b], numbers: l[0].numbers, steps: l[0].plan.steps, passed: l.filter((r) => r.passed).length, place: avg((r) => r.place), colour: avg((r) => r.colour), worst: { place: Math.min(...l.map((r) => r.place)), colour: Math.min(...l.map((r) => r.colour)) }, bits: Number(mean(l.filter((r) => !r.away).map((r) => r.bits)).toFixed(3)), away: l.filter((r) => r.away).length, seconds: avg((r) => r.seconds), ...(l[0].watched ? { watched: { place: avg((r) => r.watched?.place ?? 0), colour: avg((r) => r.watched?.colour ?? 0) } } : {}) }; };
  // The model the page shows: the first fresh start that passed. Its weights are rounded, and scored again after rounding.
  const start = of("demo", ...fresh).find((r) => r.passed).start, models = { window: SETTINGS.window[0](start), attention: SETTINGS.demo[0](start) }, steps = Object.entries({ window: "window", attention: "demo" }).map(([k, n]) => trainer(models[k], S.trainingIds, { seed: start, ...clean(SETTINGS[n][1]) }));
  const losses = [], every = 10; let sum = [0, 0];
  for (let i = 1; i <= DEMO.attention.training.steps; i++) { steps.forEach((take, j) => { sum[j] += take(); }); if (i % every === 0) { losses.push([i, ...sum.map((v) => Number((v / every).toFixed(3)))]); sum = [0, 0]; } }
  for (const m of Object.values(models)) for (const t of Object.values(m.P)) for (let i = 0; i < t.length; i++) t[i] = Number(t[i].toPrecision(4));
  const score = Object.fromEntries(Object.entries(models).map(([k, m]) => [k, scoreStories(m, S.testIds, S.ask)]));
  if (!passed(score.attention, S.testIds.length)) fail("the rounded model no longer passes. Nothing was written.");
  const tables = Object.fromEntries(Object.entries(models).map(([k, m]) => [k, Object.fromEntries(Object.entries(m.P).map(([n, t]) => [n, Array.from(t)]))]));
  writeFileSync(at("data/trained-demo.json"), JSON.stringify({ about: "Written by tools/train-demo.mjs --write. Never edit by hand.", patterns: print, machine: `${cpus()[0].model}, Node ${process.version}`, results: want.map(row), tried: { attention: choice.filter(([k]) => TRIED.attention.includes(k)).map(row), window: choice.filter(([k]) => TRIED.window.includes(k)).map(row), wholeStory: wholeTried.map(row) }, shown: { start, losses, score, tables } }).replace(/("(?:about|patterns|machine|results|tried|shown|tables)":)/g, "\n$1") + "\n");
  console.log(`wrote data/trained-demo.json: random start ${start}, ${JSON.stringify(score)}`);
} else fail("say what to do: --run <setting> --starts 1-30, --list or --write");
