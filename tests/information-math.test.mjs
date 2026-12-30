import test from "node:test";
import assert from "node:assert/strict";
import { surprise, NATS_PER_BIT } from "../assets/js/information-math.mjs";
import { BAG, NEXT_WORD, WORDS, eventProbability, rowTotal, columnTotal, tableTotal, conditional, joint, isIndependent } from "../assets/js/probability-math.mjs";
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
