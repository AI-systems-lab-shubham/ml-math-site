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
const attention = (o) => (seed) => attentionModel(seed, { V, places: PLACES_KEPT, ...o }), fall = (steps, fallFrom) => ({ rate: 0.02, steps, fallFrom, end: 0.001 });

/** Every setting that was tried. `demo` and `window` are the two models on the page. */
const SETTINGS = {
  "level": [attention({}), { rate: 0.02, steps: 1600 }],
  "small-query": [attention({ queryScale: 0.1 }), { rate: 0.02, steps: 1600 }],
  "fall": [attention({}), fall(1600, 800)],
  "small-query-fall": [attention({ queryScale: 0.1 }), fall(1600, 800)],
  "small-query-fall-1200": [attention({ queryScale: 0.1 }), fall(1200, 600)],
  "small-query-fall-1200-wide": [attention({ queryScale: 0.1, d: 32 }), fall(1200, 600)],
  "small-query-fall-1200-batch-32": [attention({ queryScale: 0.1 }), { ...fall(1200, 600), batch: 32 }],
  "tiny-query-fall-1200": [attention({ queryScale: 0.01 }), fall(1200, 600)],
  "demo": [attention(DEMO.attention.model), DEMO.attention.training],
  "window": [(seed) => windowModel(seed, { V, ...DEMO.window.model }), DEMO.window.training],
  "whole-story": [(seed) => windowModel(seed, { V, sees: 33, d: 12, hidden: 48 }), { rate: 0.02, steps: 800 }],
  ...Object.fromEntries([0.3, 1, 3].map((rate) => [`plain-${rate}`, [attention(DEMO.attention.model), { ...DEMO.attention.training, rate, fallFrom: undefined, end: undefined, method: "plain" }]])),
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
function train(name, seed) {
  const [make, plan] = SETTINGS[name], model = make(seed), step = trainer(model, S.trainingIds, { seed, ...clean(plan) }), began = performance.now();
  for (let i = 0; i < plan.steps; i++) step();
  return { model, seconds: (performance.now() - began) / 1000 };
}
const saved = () => (existsSync(RUNS) ? readdirSync(RUNS).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(new URL(f, RUNS), "utf8"))).filter((r) => r.patterns === print) : []);
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;

const args = process.argv.slice(2), after = (k) => args[args.indexOf(k) + 1];
if (args.includes("--run")) {
  const name = after("--run"), [a, b = a] = after("--starts").split("-").map(Number);
  if (!SETTINGS[name]) fail(`unknown setting "${name}": ${Object.keys(SETTINGS).join(", ")}`);
  mkdirSync(RUNS, { recursive: true });
  for (let seed = a; seed <= b; seed++) {
    const { model, seconds } = train(name, seed), score = scoreStories(model, S.testIds, S.ask), row = { setting: name, plan: clean(SETTINGS[name][1]), patterns: print, start: seed, numbers: countNumbers(model), seconds, ...score, passed: passed(score, S.testIds.length) };
    writeFileSync(new URL(`${name}-${seed}.json`, RUNS), JSON.stringify(row));
    console.log(`${name} ${seed}: place ${score.place}, colour ${score.colour}, ${score.bits.toFixed(3)} bits, ${seconds.toFixed(1)} s${row.passed ? "" : "  STUCK"}`);
  }
} else if (args.includes("--list")) {
  const all = saved();
  for (const name of new Set(all.map((r) => r.setting))) { const l = all.filter((r) => r.setting === name).sort((x, y) => x.start - y.start); console.log(`${name}: ${l.filter((r) => r.passed).length} of ${l.length} passed; place ${mean(l.map((r) => r.place)).toFixed(1)}, colour ${mean(l.map((r) => r.colour)).toFixed(1)} of 60; ${mean(l.map((r) => r.seconds)).toFixed(1)} s; not passed: ${l.filter((r) => !r.passed).map((r) => `${r.start} (${r.place}, ${r.colour})`).join(", ") || "none"}`); }
} else if (args.includes("--write")) {
  const all = saved(), of = (name, a, b) => all.filter((r) => r.setting === name && r.start >= a && r.start <= b).sort((x, y) => x.start - y.start);
  const want = [["demo", 31, 60], ["window", 1, 10], ["whole-story", 1, 10], ...Object.keys(SETTINGS).filter((k) => k.startsWith("plain-")).map((k) => [k, 1, 10])];
  const missing = want.filter(([n, a, b]) => of(n, a, b).length !== b - a + 1);
  if (missing.length) fail(`missing runs: ${missing.map(([n, a, b]) => `--run ${n} --starts ${a}-${b}`).join("; ")}`);
  const row = ([n, a, b]) => { const l = of(n, a, b), avg = (f) => Number(mean(l.map(f)).toFixed(2)); return { setting: n, starts: [a, b], numbers: l[0].numbers, steps: l[0].plan.steps, passed: l.filter((r) => r.passed).length, place: avg((r) => r.place), colour: avg((r) => r.colour), worst: { place: Math.min(...l.map((r) => r.place)), colour: Math.min(...l.map((r) => r.colour)) }, bits: avg((r) => r.bits), seconds: avg((r) => r.seconds), ...(l[0].watched ? { watched: { place: avg((r) => r.watched.place), colour: avg((r) => r.watched.colour) } } : {}) }; };
  // The model the page shows: the first fresh start that passed. Its weights are rounded, and scored again after rounding.
  const start = of("demo", 31, 60).find((r) => r.passed).start, models = { window: SETTINGS.window[0](start), attention: SETTINGS.demo[0](start) }, steps = Object.entries({ window: "window", attention: "demo" }).map(([k, n]) => trainer(models[k], S.trainingIds, { seed: start, ...clean(SETTINGS[n][1]) }));
  const losses = [], every = 10; let sum = [0, 0];
  for (let i = 1; i <= DEMO.attention.training.steps; i++) { steps.forEach((take, j) => { sum[j] += take(); }); if (i % every === 0) { losses.push([i, ...sum.map((v) => Number((v / every).toFixed(3)))]); sum = [0, 0]; } }
  for (const m of Object.values(models)) for (const t of Object.values(m.P)) for (let i = 0; i < t.length; i++) t[i] = Number(t[i].toPrecision(4));
  const score = Object.fromEntries(Object.entries(models).map(([k, m]) => [k, scoreStories(m, S.testIds, S.ask)]));
  if (!passed(score.attention, S.testIds.length)) fail("the rounded model no longer passes. Nothing was written.");
  const tables = Object.fromEntries(Object.entries(models).map(([k, m]) => [k, Object.fromEntries(Object.entries(m.P).map(([n, t]) => [n, Array.from(t)]))]));
  writeFileSync(at("data/trained-demo.json"), JSON.stringify({ about: "Written by tools/train-demo.mjs --write. Never edit by hand.", patterns: print, machine: `${cpus()[0].model}, Node ${process.version}`, results: want.map(row), shown: { start, losses, score, tables } }).replace(/("(?:about|patterns|machine|results|shown|tables)":)/g, "\n$1") + "\n");
  console.log(`wrote data/trained-demo.json: random start ${start}, ${JSON.stringify(score)}`);
} else fail("say what to do: --run <setting> --starts 1-30, --list or --write");
