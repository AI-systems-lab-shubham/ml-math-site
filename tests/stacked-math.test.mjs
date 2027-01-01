import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stackedModel, questionsOf, vocabularyOf, encodeWith, textOf, placeByRule, lastPlace, sentencesAt, answerOf, accuracy, mostWatched, blockingTest } from "../assets/js/stacked-math.mjs";
import { handExample, secondLook, questionFor, TEXT } from "../assets/js/hand-layers.mjs";
import { zerosLike, countNumbers, trainer } from "../assets/js/predictor-math.mjs";

// A story of our own in the shape of the task. The task's text itself is not kept in this repository.
const STORY = [["Ann ran to the barn.", null], ["Bob went to the shop.", null], ["Where is Ann?", "barn"], ["Ann went to the lake.", null], ["Bob ran to the barn.", null], ["Where is Ann?", "lake"], ["Where is Bob?", "barn"]];
const Q = questionsOf([STORY]), WORDS = vocabularyOf(Q), items = Q.map(encodeWith(WORDS)), V = WORDS.length;
const make = (seed, layers, d = 4) => stackedModel(seed, { V, places: 30, layers, d });
function worst(m, item, spoil = null, blocked = []) {
  const g = zerosLike(m.P); m.run(item, g, blocked); if (spoil) g[spoil] = g[spoil].map((v) => v * 1.01);
  return Object.fromEntries(Object.entries(m.P).map(([name, t]) => { let most = 0; for (let i = 0; i < t.length; i++) { const was = t[i], h = 1e-5; t[i] = was + h; const up = m.run(item, null, blocked).loss; t[i] = was - h; const down = m.run(item, null, blocked).loss; t[i] = was; const e = (up - down) / (2 * h); most = Math.max(most, Math.abs(e - g[name][i]) / Math.max(Math.abs(e), Math.abs(g[name][i]), 1e-3)); } return [name, most]; }));
}
test("a story becomes one item per question, without the earlier questions", () => {
  assert.equal(Q.length, 3); assert.equal(textOf(Q[1]).join(" "), "ann ran to the barn . bob went to the shop . ann went to the lake . bob ran to the barn . where is ann");
  assert.deepEqual(Q.map(placeByRule), ["barn", "lake", "barn"]); assert.deepEqual(Q.map((q) => q.answer), ["barn", "lake", "barn"]); assert.deepEqual(Q.map(lastPlace), ["shop", "barn", "barn"]);
  const s = sentencesAt(Q[1])[2], text = ["<start>", ...textOf(Q[1])]; assert.deepEqual([s.person, s.verb, s.place, s.end].map((i) => text[i]), ["ann", "went", "lake", "."]);
});
for (const layers of [1, 2]) {
  test(`${layers} layer(s): every weight's slope matches a numerical estimate, at 4 random starts and after 50 training steps`, () => {
    for (const seed of [1, 2, 3, 4]) for (const [name, e] of Object.entries(worst(make(seed, layers), items[seed % 3]))) assert.ok(e < 1e-5, `${name}: ${e}`);
    const m = make(5, layers), step = trainer(m, items, { seed: 5, batch: 2, rate: 0.02, steps: 50, method: "adam" }); for (let i = 0; i < 50; i++) step();
    for (const [name, e] of Object.entries(worst(m, items[1]))) assert.ok(e < 1e-5, `${name}: ${e}`);
  });
  test(`${layers} layer(s): a gradient that is 1% wrong is caught, in each table`, () => {
    const m = make(9, layers); for (const row of [0, 1, 2]) for (let i = 0; i < m.P[`query${layers}`].length; i++) m.P[`query${layers}`][i] *= row ? 1 : 10;   // larger queries, so that no table's slopes are tiny
    for (const name of Object.keys(m.P)) { const e = worst(m, items[2], name); assert.ok(e[name] > 1e-3, `${name}: ${e[name]}`); for (const [other, v] of Object.entries(e)) if (other !== name) assert.ok(v < 1e-5, other); }
  });
}
test("a blocked look gets the share 0, the rest still add up to 1, and only that word's row changes", () => {
  const m = make(3, 2), at = 5, from = 1, before = m.run(items[1]).shares[0].slice(), o = m.run(items[1], null, [{ layer: 1, at, from }]), row = (t, i) => Array.from(t.slice(i * o.places, i * o.places + i + 1));
  assert.equal(row(o.shares[0], at)[from], 0); assert.ok(Math.abs(row(o.shares[0], at).reduce((a, b) => a + b, 0) - 1) < 1e-12);
  for (let i = 0; i < items[1].ids.length; i++) if (i !== at) assert.deepEqual(row(o.shares[0], i), row(before, i));
});
test("the last layer reads a word only after layer 1 has changed it: with one layer, the other words' lists do not depend on their neighbours", () => {
  // Swap the person of the first sentence. In layer 1 the key of that sentence's place is unchanged; in layer 2 it is not.
  const key = (layers, ids) => { const m = make(7, layers); m.run({ ids, answer: 1 }); return m; }, a = items[1].ids.slice(), b = a.slice(); b[1] = a[7];
  const share = (m, ids) => { const o = m.run({ ids, answer: 1 }), t = o.shares.at(-1), i = ids.length - 1; return t[i * o.places + 5] / t[i * o.places + 11]; };   // the ratio of two shares depends on those two keys only
  assert.ok(Math.abs(share(key(1, a), a) - share(key(1, b), b)) < 1e-12); assert.ok(Math.abs(share(key(2, a), a) - share(key(2, b), b)) > 1e-6);
});
test("answers, accuracy and the most-watched word", () => {
  assert.equal(answerOf([0.9, 0.02, 0.05, 0.03]), 2); const m = make(2, 2), a = accuracy(m, items); assert.ok(a >= 0 && a <= 1); assert.ok(mostWatched(m, items[0]) < items[0].ids.length);
  const t = blockingTest(m, Q, items); assert.equal(t.n, 3); assert.equal(t.open, a);
});
test("how many numbers each model has", () => { const n = (layers, d) => countNumbers(stackedModel(1, { V: 24, places: 68, layers, d })); assert.equal(n(2, 24) - n(1, 24), 3 * 24 * 24); });

/* ---------- the stored model and results: scored again on the stories the page shows, never trained again ---------- */
const stored = JSON.parse(readFileSync(new URL("../data/stacked-demo.json", import.meta.url), "utf8")), shown = () => { const m = stackedModel(1, stored.shown.model); for (const [k, t] of Object.entries(stored.shown.tables)) { assert.equal(t.length, m.P[k].length); m.P[k].set(t); } return m; };
test("the stored two-layer model answers the page's stories, which the last place would get wrong", () => {
  const m = shown(), encodeShown = encodeWith(stored.shown.vocabulary), list = stored.shown.stories; assert.equal(list.length, 4);
  for (const q of list) { const it = encodeShown(q); assert.equal(answerOf(m.run(it).p), it.answer); assert.equal(placeByRule(q), q.answer); assert.notEqual(lastPlace(q), q.answer); assert.ok(sentencesAt(q).some((s) => s.place === mostWatched(m, it))); }
});
test("hiding the person in the page's four stories: three answers flip to an earlier place of the same person, story 2 survives, and the control changes none", () => {
  const m = shown(), en = encodeWith(stored.shown.vocabulary), word = (o) => stored.shown.vocabulary[answerOf(o.p)];
  const flips = stored.shown.stories.map((q) => {
    const it = en(q), at = mostWatched(m, it), s = sentencesAt(q).find((x) => x.place === at), got = word(m.run(it, null, [{ layer: 1, at, from: s.person }]));
    assert.equal(word(m.run(it, null, [{ layer: 1, at, from: s.verb }])), q.answer); if (got !== q.answer) assert.ok(q.facts.some((f) => f[0] === q.question.at(-1) && f.at(-2) === got)); return got !== q.answer;
  });
  assert.deepEqual(flips, [true, false, true, true]);
});
test("the stored results of the stacked models: 10 starts each, and the counts follow from the scores", () => {
  const [one, wide, two] = stored.results; assert.deepEqual(stored.results.map((r) => [r.setting, r.layers]), [["one-plain", 1], ["one-wide-plain", 1], ["two-plain", 2]]);
  for (const r of [...stored.results, ...stored.withAdam]) { assert.equal(r.tests.length, 10); assert.equal(r.solved, r.tests.filter((v) => v >= 0.95).length); }
  assert.ok(stored.results.every((r) => r.method === "plain" && r.starts[0] === 11), "plain gradient descent, on starts that were not used to choose the rate"); assert.equal(one.solved + wide.solved, 0); assert.deepEqual(stored.withAdam.map((r) => [r.layers, r.solved]), [[1, 0], [1, 0], [2, 8]]); assert.ok(wide.numbers > two.numbers, "the wider model has more numbers than the two-layer one"); assert.ok(Math.max(...one.tests, ...wide.tests) < stored.lastPlace + 0.02); assert.equal(stored.scored + stored.leftOut, 1000);
});
test("the blocking test: hiding the person hurts far more than hiding the next word, in every model that learned the task", () => {
  assert.equal(stored.blocking.length, stored.results[2].solved); for (const b of stored.blocking) { assert.ok(b.open - b.person > 0.3, `start ${b.start}`); assert.ok(b.open - b.control < 0.05, `start ${b.start}`); }
});

/* ---------- the worked example with made-up numbers ---------- */
test("the hand-made example: layer 2 alone picks the last place, both layers pick garden, and with Mary hidden from garden the answer is kitchen", () => {
  const r = handExample(), near = (a, b) => assert.ok(Math.abs(a - b) < 5e-4, `${a} is not ${b}`), all = (a, b) => b.forEach((v, i) => near(a[i], v));
  const q = stored.shown.stories[0]; assert.deepEqual(TEXT, [...q.facts.flatMap((f) => [f[0], f.at(-2)]), q.question.at(-1)], "the page's first story"); assert.equal(q.answer, "garden");
  assert.deepEqual([r.alone.answer, r.both.answer, r.hidden.answer], [lastPlace(q), "garden", "kitchen"]);
  all(r.alone.scores, [4, 8, 12, 16]); near(r.looks[2].scaled[4], 5); near(r.looks[2].shares[4], Math.exp(5) / (Math.exp(5) + 5)); near(r.looks[2].shares[4], 0.967);
  all(r.lists[1], [0.007, 0.980, 0, 2]); all(r.lists[2], [0.007, 0.974, 0, 3]); all(r.lists[3], [0.006, 0.013, 0.955, 4]);
  all(r.both.scores, [4, 25.643, 29.531, 16.232]); all(r.both.shares, [0, 0.125, 0.874, 0.001]); all(r.both.mix, [0.007, 0.751, 5.243]); near(r.both.chances[2], 0.984);
  assert.equal(r.blocked.shares[4], 0); all(r.blocked.list, [0.2, 0.2, 0, 3]); near(r.hidden.scores[2], 15.6); near(r.hidden.scores[1], 25.643);
  for (const o of [...r.looks, r.both, r.alone, r.blocked, r.hidden]) near(o.shares.reduce((a, b) => a + b, 0), 1);
});
test("the hand-made example also answers for John and Daniel", () => { const { lists } = handExample(); assert.equal(secondLook(lists, "john").answer, "office"); assert.equal(secondLook(lists, "daniel").answer, "office"); assert.deepEqual(questionFor("john"), [18, 0, 0, 4]); const j = secondLook(lists, "john").shares; assert.ok(j[0] > j[3]); });
