import test from "node:test";
import assert from "node:assert/strict";
import { surprise, averageSurprise, crossEntropy, NATS_PER_BIT } from "../assets/js/information-math.mjs";
import { BAG, NEXT_WORD, WORDS, eventProbability, rowTotal, columnTotal, tableTotal, conditional, joint, isIndependent, softmax } from "../assets/js/probability-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const pOf = (w) => eventProbability(BAG, (v) => v === w);

/* ---------- Surprise ---------- */
test("the bag after “the”: cat, dog, mat and sky have surprises of 1, 2, 3 and 3 bits, exactly", () => {
  assert.deepEqual(WORDS.map((w) => surprise(pOf(w))), [1, 2, 3, 3]);
});
test("in nats: ½ gives 0.693, ¼ gives 1.386 and ⅛ gives 2.079; nats are bits times ln 2, and one nat is about 1.443 bits", () => {
  assert.deepEqual([0.5, 0.25, 0.125].map((p) => surprise(p, "nats").toFixed(3)), ["0.693", "1.386", "2.079"]);
  assert.equal(NATS_PER_BIT.toFixed(3), "0.693"); assert.equal((1 / NATS_PER_BIT).toFixed(3), "1.443");
  const r = seededRandom(81);
  for (let i = 0; i < 300; i++) { const p = 1 - r(); near(surprise(p, "nats"), surprise(p) * NATS_PER_BIT, 1e-12); }
});
test("a certain event has a surprise of 0 (not −0), an impossible one has no finite surprise, and other numbers are not probabilities", () => {
  for (const u of ["bits", "nats"]) { assert.ok(Object.is(surprise(1, u), 0)); assert.equal(surprise(0, u), Infinity); }
  for (const bad of [-0.1, 1.1, NaN]) assert.ok(Number.isNaN(surprise(bad)));
});
test("rarer means larger, and each halving of p adds exactly one bit", () => {
  const r = seededRandom(82);
  for (let i = 0; i < 300; i++) {
    const p = 1 - r(), q = 1 - r();
    if (p !== q) assert.equal(p < q, surprise(p) > surprise(q));
    near(surprise(p / 2), surprise(p) + 1, 1e-12);
  }
});
test("surprises add when probabilities multiply; two draws with the card put back, cat then dog, give ⅛ and 1 + 2 = 3 bits", () => {
  assert.equal(pOf("cat") * pOf("dog"), 0.125); assert.equal(surprise(pOf("cat") * pOf("dog")), 3);
  const r = seededRandom(83);
  for (let i = 0; i < 300; i++) { const p = 1 - r(), q = 1 - r(); near(surprise(p * q), surprise(p) + surprise(q), 1e-9); }
});
test("“the” and cat are not independent: 1 bit + 1 bit with P(cat | the) gives the true 2 bits; the plain P(cat) = 3/8 would give 1.415 and a total of 2.415", () => {
  const pThe = rowTotal(NEXT_WORD, "the") / tableTotal(NEXT_WORD), given = conditional(NEXT_WORD.the.cat, rowTotal(NEXT_WORD, "the")), plain = columnTotal(NEXT_WORD, "cat") / tableTotal(NEXT_WORD);
  assert.ok(!isIndependent(NEXT_WORD, "the", "cat"));
  assert.equal(surprise(joint(NEXT_WORD, "the", "cat")), 2); assert.equal(surprise(pThe) + surprise(given), 2);
  assert.equal(surprise(plain).toFixed(3), "1.415"); assert.equal((surprise(pThe) + surprise(plain)).toFixed(3), "2.415");
});
test("rejected recipes on cat (½) then dog (¼): 1 − p gives 0.875 against 1.25, and 1/p gives 8 against 6", () => {
  const [a, b] = [pOf("cat"), pOf("dog")];
  assert.equal(1 - a * b, 0.875); assert.equal((1 - a) + (1 - b), 1.25);
  assert.equal(1 / (a * b), 8); assert.equal(1 / a + 1 / b, 6);
});
test("the Predict question: 1/32 has a surprise of 5 bits, five halvings from 1", () => {
  assert.equal(surprise(1 / 32), 5); assert.equal(1 / 2 / 2 / 2 / 2 / 2, 1 / 32);
});
test("the Spot it messages: heads 1 bit, a six about 2.585, not the ace of spades about 0.028", () => {
  assert.equal(surprise(1 / 2), 1); assert.equal(surprise(1 / 6).toFixed(3), "2.585"); assert.equal(surprise(51 / 52).toFixed(3), "0.028");
});
test("numbers quoted on the card: ⅛ is 4 times as rare as ½ with 3 times the surprise; two uncertain questions of 1 bit pick one of 4", () => {
  assert.equal(0.5 / 0.125, 4); assert.equal(surprise(0.125) / surprise(0.5), 3); assert.equal(surprise(1 / 4), 2);
});
test("everyday numbers on the Surprise card: one PIN in 10,000 is about 13.3 bits; three heads in a row are 3 bits", () => {
  assert.equal(surprise(1 / 10000).toFixed(1), "13.3"); assert.equal(surprise(0.5 ** 3), 3 * surprise(0.5));
});
test("a memory cell you can almost guess teaches less than 1 bit on average; a fair one teaches exactly 1", () => {
  const onAverage = (p) => p * surprise(p) + (1 - p) * surprise(1 - p);
  assert.equal(onAverage(0.5), 1); for (const p of [0.01, 0.1, 0.3, 0.45, 0.9]) assert.ok(onAverage(p) < 1);
});

/* ---------- Cross-entropy ---------- */
const TRUE = WORDS.map(pOf), REVERSED = [...TRUE].reverse(), EQUAL = [0.25, 0.25, 0.25, 0.25];
const randomShares = (r, n = 4) => { const w = Array.from({ length: n }, () => r() + 1e-6), all = w.reduce((a, b) => a + b); return w.map((v) => v / all); };
test("one known answer: cross-entropy is the surprise of that answer, whatever the other options were given", () => {
  assert.equal(crossEntropy([0, 1, 0, 0], TRUE), 2); assert.equal(crossEntropy([0, 1, 0, 0], [0.25, 0.5, 0.25, 0]), 1);
  assert.equal(crossEntropy([1, 0], [0.5, 0.5]), 1); assert.equal(crossEntropy([1, ...Array(50).fill(0)], [0.5, ...Array(50).fill(0.01)]), 1);
});
test("true shares ½, ¼, ⅛, ⅛: matching predictions cost 14 bits over 8 words, 1.75 on average; reversed ones 21 and 2.625; equal ones 16 and 2", () => {
  const total = (q) => WORDS.reduce((s, w, i) => s + BAG[w] * surprise(q[i]), 0);
  assert.deepEqual([TRUE, REVERSED, EQUAL].map(total), [14, 21, 16]); assert.deepEqual([TRUE, REVERSED, EQUAL].map((q) => crossEntropy(TRUE, q)), [1.75, 2.625, 2]);
  assert.deepEqual([TRUE, REVERSED, EQUAL].map((q) => crossEntropy(TRUE, q, "nats").toFixed(3)), ["1.213", "1.820", "1.386"]);
});
test("averaging word by word gives the same as weighing by the true shares", () => {
  const words = WORDS.flatMap((w) => Array(BAG[w]).fill(w));
  for (const q of [TRUE, REVERSED, EQUAL]) assert.equal(averageSurprise(words.map((w) => q[WORDS.indexOf(w)])), crossEntropy(TRUE, q));
});
test("nothing beats the true shares: 2,000 random predictions all cost more than 1.75 bits; the best is 0 only when one option always happens", () => {
  const r = seededRandom(84);
  for (let i = 0; i < 2000; i++) assert.ok(crossEntropy(TRUE, randomShares(r)) > 1.75);
  for (let i = 0; i < 300; i++) { const p = randomShares(r), q = randomShares(r); assert.ok(crossEntropy(p, q) >= crossEntropy(p, p) - 1e-12); assert.ok(crossEntropy(p, p) > 0); }
  assert.ok(Object.is(crossEntropy([1, 0, 0], [1, 0, 0]), 0));
});
test("a probability of 0 for something that happens has no finite score; softmax never gives 0 here, so its score is finite", () => {
  assert.equal(crossEntropy(TRUE, [1, 0, 0, 0]), Infinity); assert.ok(Number.isFinite(crossEntropy(TRUE, softmax([9, -9, 0, 0]))));
});
test("the Predict question: ½, ½, ¼ and ¼ average 1.5 bits (1, 1, 2 and 2)", () => {
  assert.deepEqual([0.5, 0.5, 0.25, 0.25].map((p) => surprise(p)), [1, 1, 2, 2]); assert.equal(averageSurprise([0.5, 0.5, 0.25, 0.25]), 1.5);
});
test("the trap: for ½ and ⅛ the average surprise is 2 bits; averaging the probabilities first gives 1.678", () => {
  assert.equal(averageSurprise([0.5, 0.125]), 2); assert.equal(surprise((0.5 + 0.125) / 2).toFixed(3), "1.678");
});
test("the rejected recipe: the average probability given to what happened is 0.344 for the honest list and 0.5 for “cat, for certain”", () => {
  const avgP = (q) => TRUE.reduce((s, p, i) => s + p * q[i], 0);
  assert.equal(avgP(TRUE).toFixed(3), "0.344"); assert.equal(avgP([1, 0, 0, 0]), 0.5);
});
test("a score from squared differences rewards honesty too: the true shares have the lowest average", () => {
  const sq = (q) => TRUE.reduce((s, p, i) => s + p * q.reduce((t, v, k) => t + (v - (k === i ? 1 : 0)) ** 2, 0), 0), r = seededRandom(85);
  for (let i = 0; i < 500; i++) assert.ok(sq(randomShares(r)) > sq(TRUE));
});
test("the order matters: equal predictions against the true shares cost 2 bits, the other way round 2.25", () => {
  assert.equal(crossEntropy(TRUE, EQUAL), 2); assert.equal(crossEntropy(EQUAL, TRUE), 2.25);
});
test("the total surprise of a text is −log of the probability of the whole text", () => {
  const given = [0.5, 0.25, 0.125]; assert.equal(given.reduce((s, p) => s + surprise(p), 0), surprise(given.reduce((a, b) => a * b)));
});
test("the rain forecasts after rain: 10% costs 3.322 bits, 50% 1 bit, 80% 0.322; 1% costs 6.644 bits, more than six coin-flip guesses", () => {
  assert.deepEqual([0.1, 0.5, 0.8, 0.01].map((p) => surprise(p).toFixed(3)), ["3.322", "1.000", "0.322", "6.644"]);
});
test("perplexity: 2 to an average of 2 bits, or e to the same average in nats, is 4", () => {
  near(2 ** crossEntropy(TRUE, EQUAL), 4); near(Math.exp(crossEntropy(TRUE, EQUAL, "nats")), 4);
});
