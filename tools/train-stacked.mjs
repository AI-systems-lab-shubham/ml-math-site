// Trains the one- and two-layer models of "Why stack layers?" (Module 10, the full picture) on task 1 of the bAbI tasks and writes the results. Run by hand, never in CI.
// The dataset is never kept in this repository: --data names a folder with train.json and test.json (lists of stories, each a list of [sentence, answer or null]).
//   node tools/train-stacked.mjs --data <folder> --facts                             sizes, overlap between training and test, and the simple guesses
//   node tools/train-stacked.mjs --data <folder> --run <setting> --starts 1-10       saved with the weights in reports/stacked-runs/ (git-ignored). Two of these at a time at most.
//   node tools/train-stacked.mjs --data <folder> --list                              what has been saved, with the blocking test on every solved two-layer model
//   node tools/train-stacked.mjs --data <folder> --write                             data/stacked-demo.json: the results, one trained model, and the few stories the page shows
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { stackedModel, questionsOf, vocabularyOf, encodeWith, textOf, placeByRule, lastPlace, sentencesAt, accuracy, mostWatched, blockingTest } from "../assets/js/stacked-math.mjs";
import { trainer, countNumbers } from "../assets/js/predictor-math.mjs";

const args = process.argv.slice(2), after = (k) => args[args.indexOf(k) + 1], has = (k) => args.includes(k), at = (f) => new URL(`../${f}`, import.meta.url), RUNS = at("reports/stacked-runs/");
const fail = (m) => { console.error(`✗ ${m}`); process.exit(1); };
if (!has("--data")) fail("say where the dataset is: --data <folder with train.json and test.json>");
const read = (f) => questionsOf(JSON.parse(readFileSync(`${after("--data")}/${f}.json`, "utf8"))), all = read("train"), allTest = read("test");
const vocabulary = vocabularyOf([...all, ...allTest]), encode = encodeWith(vocabulary), V = vocabulary.length, places = Math.max(...[...all, ...allTest].map((q) => textOf(q).length + 1));
const known = new Set(all.map((q) => textOf(q).join(" "))), test = allTest.filter((q) => !known.has(textOf(q).join(" ")));   // questions that also appear in training are left out of the scoring
const TRAINING = 9000, training = all.slice(0, TRAINING).map(encode), check = all.slice(TRAINING).map(encode), testItems = test.map(encode), STEPS = 9000, SOLVED = 0.95;
const adam = { rate: 0.005, steps: STEPS, fallFrom: 0.75 * STEPS, end: 0.0015, method: "adam" }, plain = (rate) => ({ rate, steps: STEPS, method: "plain" });
const SETTINGS = {
  // On the page: plain gradient descent at rate 0.1, chosen for the two-layer model on starts 1 to 3.
  "one-plain": [{ layers: 1, d: 24 }, plain(0.1)], "one-wide-plain": [{ layers: 1, d: 32 }, plain(0.1)], "two-plain": [{ layers: 2, d: 24 }, plain(0.1)],
  // For comparison: the same three with Adam.
  "one": [{ layers: 1, d: 24 }, adam], "one-wide": [{ layers: 1, d: 32 }, adam], "two": [{ layers: 2, d: 24 }, adam],
  ...Object.fromEntries([0.1, 0.3, 1].map((rate) => [`two-plain-${rate}`, [{ layers: 2, d: 24 }, plain(rate)]])),
};
const make = (name, seed) => stackedModel(seed, { V, places, ...SETTINGS[name][0] }), percent = (v) => `${(100 * v).toFixed(1)}%`, mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const share = (rule, list) => list.filter((q) => rule(q) === q.answer).length / list.length;
const saved = () => (existsSync(RUNS) ? readdirSync(RUNS).map((f) => JSON.parse(readFileSync(new URL(f, RUNS), "utf8"))).sort((a, b) => a.start - b.start) : []);
const load = (r) => { const m = make(r.setting, r.start); for (const k in m.P) m.P[k].set(r.tables[k]); return m; };

if (has("--facts")) console.log({ training: all.length, test: allTest.length, scored: test.length, words: V, places, "always the last place, 1000": share(lastPlace, allTest), "scored": test.length, "always the last place": share(lastPlace, test), "the rule": share(placeByRule, test) });
else if (has("--run")) {
  const name = after("--run"), [a, b = a] = after("--starts").split("-").map(Number);
  if (!SETTINGS[name]) fail(`unknown setting "${name}": ${Object.keys(SETTINGS).join(", ")}`);
  mkdirSync(RUNS, { recursive: true });
  for (let seed = a; seed <= b; seed++) {
    const model = make(name, seed), step = trainer(model, training, { seed, ...SETTINGS[name][1] }), began = performance.now(), along = []; let away = null;
    for (let i = 1; i <= STEPS && away === null; i++) { if (Number.isNaN(step())) away = i; else if (i % (STEPS / 4) === 0) along.push(accuracy(model, check)); }
    const row = { setting: name, start: seed, numbers: countNumbers(model), seconds: (performance.now() - began) / 1000, along, away, test: away ? null : accuracy(model, testItems), tables: Object.fromEntries(Object.entries(model.P).map(([k, t]) => [k, Array.from(t)])) };
    writeFileSync(new URL(`${name}-${seed}.json`, RUNS), JSON.stringify(row));
    console.log(`${name} ${seed}: ${away ? `RAN AWAY at step ${away}` : `test ${percent(row.test)}`}, along the way ${along.map(percent).join(" ")}, ${row.seconds.toFixed(0)} s`);
  }
} else if (has("--list")) {
  const runs = saved();
  for (const name of new Set(runs.map((r) => r.setting))) {
    const l = runs.filter((r) => r.setting === name); console.log(`${name}: ${l[0].numbers} numbers; ${l.filter((r) => r.test >= SOLVED).length} of ${l.length} solved it; test ${l.map((r) => (r.away ? "away" : percent(r.test))).join(" ")}; ${mean(l.map((r) => r.seconds)).toFixed(0)} s each`);
    if (SETTINGS[name][0].layers === 2) for (const r of l.filter((x) => x.test >= SOLVED)) {
      const m = load(r), top = {}; test.forEach((q, i) => { const w = ["<start>", ...textOf(q)][mostWatched(m, testItems[i])]; top[w] = (top[w] ?? 0) + 1; });
      const t = blockingTest(m, test, testItems); console.log(`  start ${r.start}: unblocked ${percent(t.open)}, person blocked ${percent(t.person)}, control ${percent(t.control)}; most watched elsewhere ${t.elsewhere}; ${JSON.stringify(top)}`);
    }
  }
} else if (has("--write")) {
  const runs = saved(), FRESH = [11, 20], of = (n, [a, b] = FRESH) => runs.filter((r) => r.setting === n && r.start >= a && r.start <= b), want = ["one-plain", "one-wide-plain", "two-plain"], other = ["one", "one-wide", "two"], missing = [...want.filter((n) => of(n).length !== 10).map((n) => `${n} --starts 11-20`), ...other.filter((n) => of(n, [1, 10]).length !== 10).map((n) => `${n} --starts 1-10`)];
  if (missing.length) fail(`missing runs: ${missing.map((n) => `--run ${n}`).join("; ")}`);
  const solved = of("two-plain").filter((r) => r.test >= SOLVED), round = (v) => Number(v.toFixed(4));
  const row = (n, range) => { const l = of(n, range).map((r) => r.test ?? 0); return { setting: n, method: SETTINGS[n][1].method, rate: SETTINGS[n][1].rate, layers: SETTINGS[n][0].layers, numbers: of(n, range)[0].numbers, starts: range, solved: l.filter((v) => v >= SOLVED).length, away: of(n, range).filter((r) => r.away).length, average: round(mean(l)), tests: l.map(round) }; };
  const results = want.map((n) => row(n, FRESH)), withAdam = other.map((n) => row(n, [1, 10]));
  const blocking = solved.map((r) => { const t = blockingTest(load(r), test, testItems); return { start: r.start, open: round(t.open), person: round(t.person), control: round(t.control), elsewhere: t.elsewhere }; });
  // The page shows the first solved start, with rounded weights, on the first four test questions after four sentences with different answers, where the last place is not the answer and the right place is named only once.
  const shown = load(solved[0]); for (const t of Object.values(shown.P)) for (let i = 0; i < t.length; i++) t[i] = Number(t[i].toPrecision(4));
  const picks = [], seen = new Set();
  test.forEach((q, i) => { if (picks.length < 4 && q.facts.length === 4 && lastPlace(q) !== q.answer && !seen.has(q.answer) && q.facts.filter((f) => f.at(-2) === q.answer).length === 1 && placeByRule(q) === q.answer) { const w = mostWatched(shown, testItems[i]), s = sentencesAt(q).find((x) => x.place === w); if (s) { seen.add(q.answer); picks.push(q); } } });
  writeFileSync(at("data/stacked-demo.json"), JSON.stringify({
    about: "Written by tools/train-stacked.mjs --write. Never edit by hand. The stories are from the bAbI tasks and keep their own licence: see data/stacked-demo.LICENSE.txt.",
    credit: "bAbI tasks, Facebook Research (Weston et al., 2015; Dodge et al., 2016), CC BY 3.0. Text lowercased and question marks removed.",
    machine: `${cpus()[0].model}, Node ${process.version}`,
    training: { questions: TRAINING, steps: STEPS, method: "plain", rate: 0.1 }, scored: test.length, leftOut: allTest.length - test.length, lastPlace: round(share(lastPlace, test)), results, withAdam, blocking,
    shown: { start: solved[0].start, model: { V, places, ...SETTINGS["two-plain"][0] }, score: round(accuracy(shown, testItems)), vocabulary, stories: picks, tables: Object.fromEntries(Object.entries(shown.P).map(([k, t]) => [k, Array.from(t)])) },
  }).replace(/("(?:about|credit|machine|training|results|blocking|shown|tables)":)/g, "\n$1") + "\n");
  console.log(`wrote data/stacked-demo.json: start ${solved[0].start}, ${picks.length} stories`);
} else fail("say what to do: --facts, --run <setting> --starts 1-10, --list or --write");
