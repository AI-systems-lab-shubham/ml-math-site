import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { attentionModel, windowModel, zerosLike, countNumbers, rateAt, adamStep, plainStep, allFinite, trainer, scoreStories, bestWord, passed, traceAnswer, averageTopShare, hidingTest } from "../assets/js/predictor-math.mjs";
import { DEMO, PLACES_KEPT } from "../assets/js/predictor-setup.mjs";
import { buildStories, fingerprint } from "../assets/js/story-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const S = buildStories(JSON.parse(readFileSync(new URL("../data/story-patterns.json", import.meta.url), "utf8"))), V = S.vocabulary.length;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);
const small = { attention: (seed) => attentionModel(seed, { V: 7, places: 8, d: 4 }), window: (seed) => windowModel(seed, { V: 7, sees: 3, d: 3, hidden: 5 }) };
const randomText = (seed) => { const r = seededRandom(seed); return [0, ...Array.from({ length: 8 }, () => 1 + Math.floor(r() * 6))]; };

/** The worst relative error of each table's slopes against a central estimate, for every weight. Slopes below 1e-3 are measured against 1e-3. */
function worst(model, ids, spoil = null) {
  const g = zerosLike(model.P); model.run(ids, g);
  if (spoil) g[spoil] = g[spoil].map((v) => v * 1.01);
  return Object.fromEntries(Object.entries(model.P).map(([name, t]) => {
    let most = 0;
    for (let i = 0; i < t.length; i++) { const was = t[i], h = 1e-5; t[i] = was + h; const up = model.run(ids).loss; t[i] = was - h; const down = model.run(ids).loss; t[i] = was; const e = (up - down) / (2 * h); most = Math.max(most, Math.abs(e - g[name][i]) / Math.max(Math.abs(e), Math.abs(g[name][i]), 1e-3)); }
    return [name, most];
  }));
}
/** Random starts whose ReLU sums keep 1e-3 away from the corner. */
const clear = (kind, seed) => { for (let s = seed; ; s += 100) { const m = small[kind](s), ids = randomText(s); if (kind === "attention" || m.run(ids).corner > 1e-3) return { m, ids }; } };

for (const kind of ["attention", "window"]) {
  test(`${kind}: every weight's slope matches a numerical estimate at 5 random starts (worst relative error under 1e-5)`, () => {
    for (const seed of [1, 2, 3, 4, 5]) { const { m, ids } = clear(kind, seed); for (const [name, e] of Object.entries(worst(m, ids))) assert.ok(e < 1e-5, `${name}: ${e}`); }
  });
  test(`${kind}: and after 50 training steps`, () => {
    const texts = Array.from({ length: 12 }, (_, i) => randomText(500 + i));
    let m, seed = 6, ids;
    do { m = small[kind](seed++); const step = trainer(m, texts, { seed, batch: 4, rate: 0.5, steps: 50 }); for (let i = 0; i < 50; i++) step(); ids = texts.find((t) => kind === "attention" || m.run(t).corner > 1e-3); } while (!ids);
    for (const [name, e] of Object.entries(worst(m, ids))) assert.ok(e < 1e-5, `${name}: ${e}`);
  });
  test(`${kind}: a gradient that is 1% wrong is caught, in each table`, () => {
    const { m, ids } = clear(kind, 9);
    for (const name of Object.keys(m.P)) { const e = worst(m, ids, name); assert.ok(e[name] > 1e-3, name); for (const [other, v] of Object.entries(e)) if (other !== name) assert.ok(v < 1e-5, other); }
  });
}
test("the mask: changing a later word changes no earlier prediction and no earlier share", () => {
  const m = attentionModel(3, { V, places: 40 }), a = S.testIds[0].slice(), b = a.slice(), at = 12; b[at] = a[at] === 5 ? 6 : 5; b[at + 1] = 7;
  const one = m.run(a), p = one.p.slice(0, at * V), shares = one.shares.slice(0, at * 40), next = one.p.slice(at * V, (at + 1) * V);
  const two = m.run(b); assert.deepEqual(two.p.slice(0, at * V), p); assert.deepEqual(two.shares.slice(0, at * 40), shares); assert.notDeepEqual(two.p.slice(at * V, (at + 1) * V), next);
});
test("the window model sees its last words and nothing else", () => {
  const m = windowModel(3, { V, sees: 3 }), a = S.testIds[0].slice(), b = a.slice(), at = 15; b[at - 3] = a[at - 3] === 5 ? 6 : 5;
  const p = m.run(a).p.slice(at * V, (at + 1) * V); assert.deepEqual(m.run(b).p.slice(at * V, (at + 1) * V), p); b[at - 2] = 9; assert.notDeepEqual(m.run(b).p.slice(at * V, (at + 1) * V), p);
});
test("chances add up to 1 at every place, and so do the shares", () => {
  const m = attentionModel(4, { V, places: 40 }), o = m.run(S.testIds[1]);
  for (let i = 0; i < o.n; i++) { near(o.p.slice(i * V, (i + 1) * V).reduce((x, y) => x + y, 0), 1, 1e-12); near(o.shares.slice(i * 40, i * 40 + i + 1).reduce((x, y) => x + y, 0), 1, 1e-12); }
});
test("how many numbers each model has", () => {
  assert.equal(countNumbers(windowModel(1, { V, sees: 3, d: 12, hidden: 24 })), 2701); assert.equal(countNumbers(windowModel(1, { V, sees: 33, d: 12, hidden: 48 })), 22045);
  assert.equal(countNumbers(attentionModel(1, { V, places: 48 })), 5281); assert.equal(countNumbers(attentionModel(1, { V, places: PLACES_KEPT, ...DEMO.attention.model })), 7793);
});
test("a smaller query table makes the first shares nearly equal", () => {
  const spread = (queryScale) => { const o = attentionModel(2, { V, places: 48, queryScale }).run(S.testIds[0]), row = o.shares.slice((o.n - 1) * 48, (o.n - 1) * 48 + o.n); return Math.max(...row) - Math.min(...row); };
  assert.ok(spread(0.1) < spread(1) / 3);
});
test("the step size: level, then a straight line down", () => {
  const plan = { rate: 0.02, steps: 1600, fallFrom: 800, end: 0.001 }; assert.equal(rateAt(1, plan), 0.02); assert.equal(rateAt(800, plan), 0.02); near(rateAt(1200, plan), 0.0105, 1e-12); near(rateAt(1600, plan), 0.001, 1e-12);
  assert.equal(rateAt(1600, { rate: 0.02, steps: 1600 }), 0.02);
});
test("Adam: the first step moves every weight by about the step size, whatever the slope's size", () => {
  const P = { a: Float64Array.from([1, 1, 1]) }, zero = () => ({ a: new Float64Array(3) }); adamStep(P, { a: [100, -0.01, 0] }, { t: 0, mean: zero(), square: zero() }, 0.02);
  near(P.a[0], 0.98, 1e-6); near(P.a[1], 1.02, 1e-6); assert.equal(P.a[2], 1);
});
test("Adam's second step on slopes 2 and then 1, worked out by hand", () => {
  const P = { a: Float64Array.from([0]) }, state = { t: 0, mean: { a: new Float64Array(1) }, square: { a: new Float64Array(1) } }; adamStep(P, { a: [2] }, state, 0.1); near(P.a[0], -0.1, 1e-8); adamStep(P, { a: [1] }, state, 0.1);
  near(P.a[0], -0.1 - 0.1 * (0.28 / 0.19) / Math.sqrt(0.004996 / 0.001999), 1e-8);
});
test("100 training steps on the real stories bring the loss down, for all three models", () => {
  for (const m of [attentionModel(1, { V, places: 48 }), windowModel(1, { V }), windowModel(1, { V, sees: 33, hidden: 48 })]) {
    const step = trainer(m, S.trainingIds, { seed: 1, rate: 1, steps: 100 }), first = step(); let last = 0; for (let i = 1; i < 100; i++) { const l = step(); if (i >= 90) last += l / 10; } assert.ok(first > 4 && last < 2.5, `${first} to ${last}`);
  }
});
test("one prediction taken apart: each part follows from the one before", () => {
  const m = attentionModel(4, { V, places: 48, d: 8 }), ids = S.testIds[0], i = ids.lastIndexOf(S.ask.place), t = traceAnswer(m, ids, i), dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0), sum = (l) => l.reduce((a, b) => a + b, 0);
  near(dot(t.query, t.key), t.scores[t.most], 1e-12); near(t.scaled[t.most], t.scores[t.most] / Math.sqrt(8), 1e-12); assert.equal(t.shares.length, i + 1); assert.equal(t.shares[t.most], Math.max(...t.shares));
  const e = t.scaled.map(Math.exp); t.shares.forEach((v, j) => near(v, e[j] / sum(e), 1e-12)); t.h.forEach((v, a) => near(v, t.x[a] + t.mix[a], 1e-12));
  const f = t.wordScores.map(Math.exp); t.p.forEach((v, w) => near(v, f[w] / sum(f), 1e-12)); assert.equal(t.right, ids[i + 1]); near(t.bits, -Math.log2(t.p[t.right]), 1e-12); near(t.gap, t.p[t.right] - 1, 1e-12);
});
test("scoring counts right answers, and one miss is allowed", () => {
  const s = scoreStories(attentionModel(1, { V, places: 48 }), S.testIds, S.ask); assert.ok(s.place <= 60 && s.colour <= 60 && s.bits > 4 && s.watched.place >= 0);
  assert.equal(bestWord(Float64Array.from([0.9, 0.05, 0.03, 0.02]), 4, 0), 1); assert.ok(passed({ place: 59, colour: 60 }, 60)); assert.ok(!passed({ place: 60, colour: 58 }, 60));
});

test("a plain step moves each weight against its slope, by the step size times the slope", () => { const P = { a: Float64Array.from([1, 2]) }; plainStep(P, { a: [4, -1] }, 0.5); assert.deepEqual([...P.a], [-1, 2.5]); });
test("steps that are far too large: the run stops with NaN before or as soon as a number is not finite, and takes no further step", () => {
  for (const m of [attentionModel(1, { V, places: 48, d: 8 }), windowModel(1, { V })]) {
    const step = trainer(m, S.trainingIds, { seed: 1, rate: 1e6, steps: 200 }); let at = 0, last = 0;
    for (let i = 1; i <= 200 && !at; i++) { const l = step(); if (Number.isNaN(l)) at = i; else { assert.ok(Number.isFinite(l) && allFinite(m.P), "every step before it was sound"); last = l; } }
    assert.ok(at > 1, `${m.kind} never ran away`); assert.ok(Number.isFinite(last)); const was = JSON.stringify([...m.P.out]); assert.ok(Number.isNaN(step())); assert.equal(JSON.stringify([...m.P.out]), was);
  }
});

/* ---------- the stored models: scored again, never trained again ---------- */
const read = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8")), stored = read("data/trained-demo.json");
test("data/trained-demo.json belongs to the present story patterns (if not: node tools/train-demo.mjs --write)", () => assert.equal(stored.patterns, fingerprint(read("data/story-patterns.json"))));
test("the stored models give the stored scores, and the one with attention passes", () => {
  const models = { window: windowModel(1, { V, ...DEMO.window.model }), attention: attentionModel(1, { V, places: PLACES_KEPT, ...DEMO.attention.model }) };
  for (const [k, m] of Object.entries(models)) {
    assert.deepEqual(Object.keys(stored.shown.tables[k]), Object.keys(m.P));
    for (const [name, t] of Object.entries(stored.shown.tables[k])) { assert.equal(t.length, m.P[name].length); m.P[name].set(t); }
    const s = scoreStories(m, S.testIds, S.ask), was = stored.shown.score[k]; assert.equal(s.place, was.place); assert.equal(s.colour, was.colour); near(s.bits, was.bits, 1e-9);
  }
  assert.ok(passed(stored.shown.score.attention, S.testIds.length));
});
test("the stored model's scores are far larger than an untrained one's, and its largest share is usually, not always, close to 1", () => {
  const model = () => attentionModel(stored.shown.start, { V, places: PLACES_KEPT, ...DEMO.attention.model }), raw = model(), done = model(); for (const [name, t] of Object.entries(stored.shown.tables.attention)) done.P[name].set(t);
  const before = averageTopShare(raw, S.testIds, S.ask), after = averageTopShare(done, S.testIds, S.ask); assert.ok(before.place < 0.06 && before.colour < 0.06); assert.ok(after.place > 0.8 && after.colour > 0.9, JSON.stringify(after));
  const at = (m, q) => traceAnswer(m, S.testIds[0], S.testIds[0].lastIndexOf(S.ask[q])), top = (t) => t.shares[t.most];
  assert.ok(at(raw, "colour").scores.every((v) => Math.abs(v) < 1)); assert.ok(at(done, "colour").scores.some((v) => v > 20)); assert.ok(top(at(done, "colour")) > 0.9, "the worked example is a typical one"); assert.ok(top(at(done, "place")) < 0.8, "and the page names this one as the exception");
});
test("a hidden look gets the share 0, the rest still add up to 1, and no other position changes", () => {
  const m = attentionModel(3, { V, places: 48 }), ids = S.testIds[0], at = 12, row = (o, i) => Array.from(o.shares.slice(i * 48, i * 48 + i + 1)), open = m.run(ids), before = ids.slice(1).map((_, i) => row(open, i)), o = m.run(ids, null, [{ at, from: 3 }]);
  assert.equal(row(o, at)[3], 0); near(row(o, at).reduce((a, b) => a + b, 0), 1, 1e-12); before.forEach((r, i) => { if (i !== at) assert.deepEqual(row(o, i), r); });
});
test("the hiding test on the stored model: without the look at the answer word it only guesses, without another word nothing changes", () => {
  const m = attentionModel(1, { V, places: PLACES_KEPT, ...DEMO.attention.model }); for (const [name, t] of Object.entries(stored.shown.tables.attention)) m.P[name].set(t);
  assert.deepEqual(hidingTest(m, S.testIds, S.ask), { place: { open: 60, answer: 11, watched: 60, other: 60 }, colour: { open: 60, answer: 13, watched: 60, other: 60 } });
});
test("the stored results: 30 fresh starts that were not used to choose a setting, and what was tried before", () => {
  const [demo, window, whole] = stored.results, fresh = 30; assert.deepEqual(stored.results.map((r) => r.setting), ["demo", "window", "whole-story-plain"]);
  for (const [r, k] of [[demo, "attention"], [window, "window"]]) { assert.deepEqual(r.starts, [61, 90]); assert.equal(r.steps, DEMO[k].training.steps); assert.equal(r.rate, DEMO[k].training.rate); }
  assert.ok(demo.passed >= 27 && demo.passed <= fresh, "plain gradient descent was kept because at least 27 of 30 fresh starts passed"); assert.deepEqual(whole.starts, [11, 20]);
  for (const [k, list] of Object.entries(stored.tried)) { assert.ok(list.length <= 4, k); for (const r of list) assert.ok(r.starts[1] <= 30); }
  assert.ok(stored.tried.attention.some((r) => r.rate === demo.rate && !r.fallFrom)); assert.ok(stored.tried.window.some((r) => r.rate === window.rate)); assert.ok(stored.tried.wholeStory.some((r) => r.rate === whole.rate));
  const best = (list, key) => list.reduce((a, b) => (key(b) > key(a) ? b : a)); assert.equal(best(stored.tried.window, (r) => -r.bits).rate, window.rate); assert.equal(best(stored.tried.wholeStory, (r) => r.place + r.colour).rate, whole.rate);
});
