import test from "node:test";
import assert from "node:assert/strict";
import {
  WORDS, NEXT_WORD, BAG, EVENTS, totalCount, countWhere, eventProbability, unionProbability, isDistribution,
  rowTotal, columnTotal, tableTotal, conditional, joint, isIndependent, softmax,
} from "../assets/js/probability-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const near = (a, b, tol = 1e-12) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const { t, thing, animal, cat } = Object.fromEntries(Object.entries(EVENTS).map(([k, e]) => [k, e.test]));
const is = (...ws) => (w) => ws.includes(w);

/* ---------- Probability basics ---------- */
test("the bag: eight cards; cat ½, dog ¼, mat ⅛, sky ⅛, which is a distribution", () => {
  assert.equal(totalCount(BAG), 8);
  const p = WORDS.map((w) => eventProbability(BAG, is(w)));
  assert.deepEqual(p, [0.5, 0.25, 0.125, 0.125]); assert.ok(isDistribution(p));
});
test("events on the card: “t” 5 of 8, not an animal 2 of 8, both 1 of 8, either 6 of 8; dog or mat 3 of 8 with no overlap", () => {
  assert.deepEqual([t, thing, (w) => t(w) && thing(w), (w) => t(w) || thing(w)].map((e) => countWhere(BAG, e)), [5, 2, 1, 6]);
  assert.equal(unionProbability(BAG, t, thing), 0.75);
  assert.equal(1 - eventProbability(BAG, is("dog")), 0.75, "the same event, by the “not” rule");
  assert.equal(countWhere(BAG, is("dog", "mat")), 3); assert.equal(unionProbability(BAG, is("dog"), is("mat")), 0.375);
  assert.equal(countWhere(BAG, animal), 6); assert.equal(countWhere(BAG, cat), 4);
});
test("the Predict question: an animal or a “t” is 0.875, and adding without the overlap gives 11/8, more than 1", () => {
  assert.equal(unionProbability(BAG, animal, t), 0.875);
  assert.equal(eventProbability(BAG, animal) + eventProbability(BAG, t), 11 / 8);
  assert.equal(countWhere(BAG, (w) => animal(w) && t(w)), 4);
});
test("the “or” rule and the “not” rule agree with counting, for every pair of events on 100 random bags", () => {
  const r = seededRandom(61);
  for (let i = 0; i < 100; i++) {
    const bag = Object.fromEntries(WORDS.map((w) => [w, 1 + Math.floor(r() * 9)]));
    for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) {
      const A = (w) => (a >> WORDS.indexOf(w)) & 1, B = (w) => (b >> WORDS.indexOf(w)) & 1;
      near(unionProbability(bag, A, B), eventProbability(bag, (w) => A(w) || B(w)));
      near(eventProbability(bag, (w) => !A(w)), 1 - eventProbability(bag, A));
    }
  }
});
test("isDistribution: refuses a negative entry, a wrong total, an empty list and NaN", () => {
  assert.ok(isDistribution([0.2, 0.3, 0.5])); assert.ok(isDistribution([1, 0]));
  for (const bad of [[0.7, 0.5, -0.2], [0.6, 0.3, 0.3], [], [NaN, 1], [0.5, 0.4]]) assert.ok(!isDistribution(bad), String(bad));
});

/* ---------- Conditional probability ---------- */
test("the table: rows 8 and 8, columns 6, 6, 3, 1, total 16", () => {
  assert.deepEqual(["the", "a"].map((r) => rowTotal(NEXT_WORD, r)), [8, 8]);
  assert.deepEqual(WORDS.map((w) => columnTotal(NEXT_WORD, w)), [6, 6, 3, 1]); assert.equal(tableTotal(NEXT_WORD), 16);
});
test("one cell, three totals: P(cat | the) = ½, P(the | cat) = ⅔, P(the and cat) = ¼; P(cat) = ⅜", () => {
  const n = NEXT_WORD.the.cat;
  assert.equal(conditional(n, rowTotal(NEXT_WORD, "the")), 0.5); near(conditional(n, columnTotal(NEXT_WORD, "cat")), 2 / 3);
  assert.equal(joint(NEXT_WORD, "the", "cat"), 0.25); assert.equal(columnTotal(NEXT_WORD, "cat") / 16, 0.375);
  assert.equal(conditional(NEXT_WORD.a.cat, rowTotal(NEXT_WORD, "a")), 0.25);
  assert.equal(conditional(3, 0), null, "nothing to divide by");
});
test("the product rule holds for every cell; “the” and “cat” are dependent: ¼, not 3/16", () => {
  for (const r of ["the", "a"]) for (const w of WORDS) {
    near(joint(NEXT_WORD, r, w), (rowTotal(NEXT_WORD, r) / 16) * conditional(NEXT_WORD[r][w], rowTotal(NEXT_WORD, r)));
    near(joint(NEXT_WORD, r, w), (columnTotal(NEXT_WORD, w) / 16) * conditional(NEXT_WORD[r][w], columnTotal(NEXT_WORD, w)));
    assert.equal(isIndependent(NEXT_WORD, r, w), false);
  }
  assert.equal(0.5 * 0.375, 3 / 16);
  const same = { the: { cat: 4, dog: 4 }, a: { cat: 2, dog: 2 } };
  assert.ok(isIndependent(same, "the", "cat"), "rows with the same shares are independent");
  assert.equal(conditional(4, 8), conditional(2, 4));
});
test("the Predict question: 12 of the 20 spam emails contain “free”: 0.6; dividing by all 50 gives 0.24", () => {
  assert.equal(conditional(12, 20), 0.6); assert.equal(conditional(12, 50), 0.24);
});

/* ---------- Softmax ---------- */
const three = (list) => list.map((v) => v.toFixed(3));
test("softmax of (2, 1, 0, 0) is 0.610, 0.225, 0.083, 0.083; the powers are 7.389, 2.718, 1, 1 and add up to 12.107", () => {
  assert.deepEqual(three(softmax([2, 1, 0, 0])), ["0.610", "0.225", "0.083", "0.083"]);
  assert.deepEqual(three([2, 1, 0, 0].map(Math.exp)), ["7.389", "2.718", "1.000", "1.000"]);
  assert.equal([2, 1, 0, 0].map(Math.exp).reduce((s, v) => s + v).toFixed(3), "12.107");
});
test("scores (ln 4, ln 2, 0, 0) give the bag’s ½, ¼, ⅛, ⅛; (ln 3, 0) gives 0.75", () => {
  softmax([Math.log(4), Math.log(2), 0, 0]).forEach((v, i) => near(v, [0.5, 0.25, 0.125, 0.125][i]));
  near(softmax([Math.log(3), 0])[0], 0.75);
});
test("softmax always gives a distribution, keeps the order, and ignores a constant added to every score", () => {
  const r = seededRandom(62);
  for (let i = 0; i < 300; i++) {
    const s = Array.from({ length: 2 + Math.floor(r() * 6) }, () => r() * 20 - 10), p = softmax(s), shift = r() * 40 - 20;
    assert.ok(isDistribution(p)); assert.ok(p.every((v) => v > 0));
    softmax(s.map((v) => v + shift)).forEach((v, k) => near(v, p[k], 1e-12));
    for (let a = 0; a < s.length; a++) for (let b = 0; b < s.length; b++) {
      if (s[a] > s[b]) assert.ok(p[a] > p[b]);
      near(p[a] / p[b] / Math.exp(s[a] - s[b]), 1, 1e-9);   // only the gap between two scores sets their ratio
    }
  }
});
test("softmax does not overflow for very large scores, where e^score is Infinity", () => {
  assert.equal(Math.exp(1000), Infinity);
  assert.ok(isDistribution(softmax([1000, 999, -1000]))); softmax([1000, 1000]).forEach((v) => near(v, 0.5));
  softmax([5002, 5001, 5000, 5000]).forEach((v, i) => near(v, softmax([2, 1, 0, 0])[i]));
});
test("numbers quoted on the card: 0.610 ÷ 0.225 and 0.225 ÷ 0.083 are both about 2.7; the rounded shares add up to 1.001; another base only rescales the scores", () => {
  const p = softmax([2, 1, 0, 0]);
  near(p[0] / p[1], Math.E, 1e-9); near(p[1] / p[2], Math.E, 1e-9); assert.equal((0.610 / 0.225).toFixed(1), "2.7"); assert.equal((0.225 / 0.083).toFixed(1), "2.7");
  assert.equal((0.610 + 0.225 + 0.083 + 0.083).toFixed(3), "1.001");
  const two = [2, 1, 0, 0].map((s) => 2 ** s), all = two.reduce((a, b) => a + b);
  softmax([2, 1, 0, 0].map((s) => s * Math.log(2))).forEach((v, i) => near(v, two[i] / all));
});
test("raising one score takes from all the others in proportion", () => {
  const p = softmax([2, 1, 0, 0]), q = softmax([3, 1, 0, 0]);
  assert.ok(q[0] > p[0] && [1, 2, 3].every((i) => q[i] < p[i])); near(q[1] / q[2], p[1] / p[2]); near(p[1] / p[2], Math.E);
});
test("rejected ideas on the card: dividing by the total breaks on (1, −1) and (2, 1, −1); adding 1 to every score changes the shares", () => {
  const share = (s) => s.map((v) => v / s.reduce((a, b) => a + b, 0));
  assert.deepEqual(share([2, 1, -1]), [1, 0.5, -0.5]); assert.ok(!isDistribution(share([2, 1, -1])));
  assert.ok(share([1, -1]).every((v) => !Number.isFinite(v)));
});
