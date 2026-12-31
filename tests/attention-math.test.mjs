import test from "node:test";
import assert from "node:assert/strict";
import { WORDS, TABLE, PLACES, oneHot, lookup, oneHotTimes, plus, wordAt, tableSize, tableSlopes, rowStep } from "../assets/js/attention-math.mjs";
import { NET, networkForward, softmaxLoss } from "../assets/js/network-math.mjs";
import { numericalGradient } from "../assets/js/calculus-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);

/* ---------- embeddings and word order ---------- */
test("a lookup is a one-hot list times the table: every word here, and 50 random tables", () => {
  WORDS.forEach((_, i) => assert.deepEqual(oneHotTimes(oneHot(5, i), TABLE).map((v) => v + 0), lookup(TABLE, i)));
  const r = seededRandom(81);
  for (let k = 0; k < 50; k++) { const n = 1 + (k % 9), d = 1 + (k % 4), t = Array.from({ length: n }, () => Array.from({ length: d }, () => r() * 4 - 2)), i = k % n; oneHotTimes(oneHot(n, i), t).forEach((v, j) => near(v, t[i][j], 1e-12)); }
});
test("“from” is (1, 1), place 4 is (0, 1), and together they are the network's input (1, 2)", () => {
  assert.deepEqual(lookup(TABLE, 4), [1, 1]); assert.deepEqual(PLACES[3], [0, 1]); assert.deepEqual(wordAt("from", 4), [1, 2]);
  assert.deepEqual(networkForward(NET, wordAt("from", 4)).h, [2, 1]);
});
test("no two words share a row, no two places share their numbers", () => {
  for (const t of [TABLE, PLACES]) assert.equal(new Set(t.map(String)).size, t.length);
});
test("the word vectors of the attention lessons are row + place: tom, school or town, blue, from", () => {
  assert.deepEqual([["tom", 1], ["school", 2], ["town", 2], ["blue", 3], ["from", 4]].map(([w, p]) => wordAt(w, p)), [[-0.5, -1], [1, 0], [0.5, -1], [0.5, 1], [1, 2]]);
});
test("added up without place numbers, a swap of two words changes nothing; from different places the same word differs", () => {
  const sum = (ws) => ws.map((w) => lookup(TABLE, WORDS.indexOf(w))).reduce(plus); assert.deepEqual(sum(["tom", "blue"]), sum(["blue", "tom"]));
  assert.notDeepEqual(wordAt("tom", 1), wordAt("tom", 3));
});
test("one step of 0.05 on the row of “from”: slopes 2.559 and −1.097, row (0.872, 1.055), loss 1.313 → 0.955; the other rows get slope 0", () => {
  const s = rowStep("from", 4, 0, 0.05), all = tableSlopes("from", 4, 0);
  near(s.slope[0], 2.5587, 1e-4); near(s.slope[1], -1.0966, 1e-4); near(s.row[0], 0.8721, 1e-4); near(s.row[1], 1.0548, 1e-4); near(s.before, 1.3133, 1e-4); near(s.after, 0.9555, 1e-4);
  all.slice(0, 4).forEach((r) => assert.deepEqual(r, [0, 0]));
  const e = numericalGradient((v) => softmaxLoss(networkForward(NET, plus(oneHotTimes(oneHot(5, 4), [0, 1, 2, 3, 4].map((i) => v.slice(2 * i, 2 * i + 2))), PLACES[3])).s, [1, 0]), TABLE.flat());
  all.flat().forEach((v, i) => near(v, e[i], 1e-6));
});
test("the Predict question: 30 words with 8 numbers each make 240", () => { assert.equal(tableSize(30, 8), 240); assert.equal(tableSize(WORDS.length, 2), TABLE.flat().length); });
