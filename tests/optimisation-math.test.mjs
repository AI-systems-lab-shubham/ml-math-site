import test from "node:test";
import assert from "node:assert/strict";
import { DATA, missesOf, totalSquare, meanSquare, meanSquaredLoss, descentStep, descentPath, slice, rateBehaviour } from "../assets/js/optimisation-math.mjs";
import { lineLoss, lineLossGrad, gradLength, numericalDerivative, numericalGradient, sliceInW, polyValue } from "../assets/js/calculus-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const nearAll = (a, b, tol) => a.forEach((v, i) => near(v, b[i], tol));
const total = ([w, b]) => lineLoss(DATA, w, b), grad = ([w, b]) => lineLossGrad(DATA, w, b);
const mean = ([w, b]) => meanSquaredLoss(DATA, w, b);

/* ---------- Loss ---------- */
test("the first rule, w = 1 and b = 1: misses 0 and −2, squares 0 and 4, total 4, average 2", () => {
  assert.deepEqual(missesOf(DATA, 1, 1), [0, -2]); assert.equal(total([1, 1]), 4); assert.equal(mean([1, 1]), 2);
  assert.equal(totalSquare([0, -2]), 4); assert.equal(meanSquare([0, -2]), 2);
});
test("the second rule, always 3: misses 2 and −2 add up to 0, but the total squared miss is 8 and the average 4", () => {
  const m = missesOf(DATA, 0, 3); assert.deepEqual(m, [2, -2]); assert.equal(m[0] + m[1], 0);
  assert.equal(total([0, 3]), 8); assert.equal(mean([0, 3]), 4);
});
test("the rejected recipes: raw misses give −2 and 0, so the worse rule would win; sizes without signs give 2 and 4", () => {
  const add = (l) => l.reduce((s, v) => s + v, 0), a = missesOf(DATA, 1, 1), z = missesOf(DATA, 0, 3);
  assert.deepEqual([add(a), add(z)], [-2, 0]); assert.deepEqual([add(a.map(Math.abs)), add(z.map(Math.abs))], [2, 4]);
});
test("only w = 2, b = 1 has no loss, and total and average rank any two lines the same way", () => {
  assert.equal(total([2, 1]), 0);
  const r = seededRandom(71);
  for (let i = 0; i < 300; i++) {
    const p = [r() * 6 - 2, r() * 6 - 2], q = [r() * 6 - 2, r() * 6 - 2];
    assert.ok(total(p) > 0); near(total(p), 2 * mean(p)); assert.equal(total(p) < total(q), mean(p) < mean(q));
  }
  for (let w = 0; w <= 3; w += 0.5) for (let b = 0; b <= 3; b += 0.5) assert.equal(total([w, b]) === 0, w === 2 && b === 1);
});
test("the Predict question: misses 1 and −5 have an average square of 13 (total 26); their plain average is −2", () => {
  assert.equal(meanSquare([1, -5]), 13); assert.equal(totalSquare([1, -5]), 26); assert.equal((1 - 5) / 2, -2);
});
test("squares weigh one large miss more: one miss of 4 costs 16, four misses of 1 cost 4 together, while both have the same total size", () => {
  assert.equal(totalSquare([4]), 16); assert.equal(totalSquare([1, 1, 1, 1]), 4);
});
test("the weather apps: always 3 too warm or too cold has a plain average of 0 and an average square of 9; within 1 degree gives at most 1", () => {
  const a = [3, -3, 3, -3]; assert.equal(a.reduce((s, v) => s + v, 0), 0); assert.equal(meanSquare(a), 9); assert.equal(meanSquare([1, 1, -1, 0]) <= 1, true);
});

/* ---------- Gradient descent ---------- */
test("the gradient of the total is (−8, −4) at (1, 1), that of the average is half of it, and both match a numerical estimate", () => {
  assert.deepEqual(grad([1, 1]), [-8, -4]);
  const r = seededRandom(72);
  for (let i = 0; i < 200; i++) {
    const v = [r() * 6 - 1, r() * 6 - 2];
    nearAll(grad(v), numericalGradient(total, v), 1e-5); nearAll(grad(v).map((g) => g / 2), numericalGradient(mean, v), 1e-5);
  }
  assert.ok(Math.abs(numericalGradient(mean, [1, 1])[0] - -8) > 1, "the average does not have the total's gradient");
});
test("steps of 0.05 on the total from (1, 1): (1.4, 1.2), (1.6, 1.28), (1.704, 1.304); total 4, 1.04, 0.349, 0.175", () => {
  const path = descentPath(grad, [1, 1], 0.05, 3);
  [[1, 1], [1.4, 1.2], [1.6, 1.28], [1.704, 1.304]].forEach((p, i) => nearAll(path[i], p, 1e-12));
  assert.deepEqual(path.map((p) => total(p).toFixed(3)), ["4.000", "1.040", "0.349", "0.175"]);
  nearAll(missesOf(DATA, 1.4, 1.2), [0.2, -1], 1e-12); nearAll(grad(path[1]), [-4, -1.6], 1e-12); nearAll(grad(path[2]), [-2.08, -0.48], 1e-12);
  assert.deepEqual([0, 1, 2].map((i) => (0.05 * gradLength(grad(path[i]))).toFixed(2)), ["0.45", "0.22", "0.11"], "each step is about half as long");
});
test("the total falls at every one of 12 steps of 0.05, and 200 steps end at (2, 1); going with the gradient climbs", () => {
  const path = descentPath(grad, [1, 1], 0.05, 200);
  for (let i = 1; i <= 12; i++) assert.ok(total(path[i]) < total(path[i - 1]));
  nearAll(path.at(-1), [2, 1], 1e-4);
  assert.ok(total(descentStep([1, 1], grad([1, 1]).map((g) => -g), 0.05)) > 4, "the minus sign matters");
  near(total([0.6, 0.8]), 0.2 ** 2 + 3 ** 2);   // that uphill step: misses −0.2 and −3
});
test("the total first falls below 0.1 at step 5; the first step takes off 2.96 and the third less than 0.2", () => {
  const t = descentPath(grad, [1, 1], 0.05, 12).map(total);
  assert.equal(t.findIndex((v) => v < 0.1), 5); near(t[0] - t[1], 2.96); assert.ok(t[2] - t[3] < 0.2 && t[2] - t[3] > 0.1);
});
test("a stride of a fixed length 0.5 passes the bottom again and again", () => {
  let w = 1.9; const seen = [];
  for (let i = 0; i < 6; i++) { w -= 0.5 * Math.sign(slice.slope(w)); seen.push(w > 2); }
  assert.deepEqual(seen, [true, false, true, false, true, false]);
});
test("at the lowest point the gradient is 0 and a step goes nowhere", () => {
  nearAll(grad([2, 1]), [0, 0], 0); nearAll(descentStep([2, 1], grad([2, 1]), 0.05), [2, 1], 0);
});
test("the Predict question: one step of 0.1 on the total from w = 3 with b held at 1 gives w = 2.2", () => {
  assert.equal(grad([3, 1])[0], 8); near(descentStep([3], [grad([3, 1])[0]], 0.1)[0], 2.2, 1e-12);
});

/* ---------- Learning rate ---------- */
const walk = (rate, n) => descentPath(([w]) => [slice.slope(w)], [1], rate, n).map((p) => p[0]);
test("with b held at 1 the total is 4(w − 2)², with slope 8(w − 2); both agree with the line and with a numerical estimate", () => {
  const r = seededRandom(73);
  for (let i = 0; i < 200; i++) {
    const w = r() * 8 - 2;
    near(slice.fn(w), total([w, 1])); near(slice.slope(w), grad([w, 1])[0]); near(slice.fn(w), polyValue(sliceInW(DATA[1], 1), w));
    near(slice.slope(w), numericalDerivative(slice.fn, w), 1e-5);
  }
});
test("the four rates from w = 1: 0.01 crawls, 0.1 settles, 0.25 bounces for ever, 0.3 blows up", () => {
  nearAll(walk(0.01, 2), [1, 1.08, 1.1536], 1e-12); nearAll(walk(0.1, 2), [1, 1.8, 1.96], 1e-12);
  assert.deepEqual(walk(0.25, 4), [1, 3, 1, 3, 1]); nearAll(walk(0.3, 3), [1, 3.4, 0.04, 4.744], 1e-12);
  assert.deepEqual([0.01, 0.1, 0.25, 0.3].map((r) => rateBehaviour(r)), ["crawls", "settles", "bounces", "blows up"]);
  nearAll(walk(0.3, 2).map(slice.fn), [4, 7.84, 15.3664], 1e-9); assert.equal(walk(0.01, 8).at(-1).toFixed(2), "1.49"); assert.equal(walk(0.1, 8).at(-1).toFixed(2), "2.00");
});
test("the distance to 2 is multiplied by 1 − 8 × rate at every step, so rateBehaviour agrees with walking for 400 steps", () => {
  const r = seededRandom(74);
  for (let i = 0; i < 300; i++) {
    const rate = r() * 0.4, w = walk(rate, 400), kind = rateBehaviour(rate);
    near(w[1] - 2, (1 - 8 * rate) * (w[0] - 2), 1e-12);
    if (Math.abs(rate - 0.25) > 0.002) assert.equal(kind === "blows up", Math.abs(w.at(-1) - 2) > 1);
  }
  assert.equal(rateBehaviour(0), "stands still");
});
test("the Predict question and the reveal: a rate of 0.2 gives w = 2.6; a rate of 0.125 lands on 2 in one step, from anywhere", () => {
  near(walk(0.2, 1)[1], 2.6, 1e-12); assert.equal(walk(0.125, 1)[1], 2);
  for (const w of [-3, 0, 5.5]) assert.equal(descentStep([w], [slice.slope(w)], 0.125)[0], 2);
});
test("the limit belongs to the curve: for the average the slope halves, so 0.3 settles and 0.5 bounces; a curve bent twice as much blows up at 0.2", () => {
  assert.equal(rateBehaviour(0.3, 4), "settles"); assert.equal(rateBehaviour(0.5, 4), "bounces"); assert.equal(rateBehaviour(0.2, 16), "blows up"); assert.equal(rateBehaviour(0.2), "settles");
});
test("with b moving too, a rate of 0.2 blows up on the total although it settles on the slice", () => {
  const grad = ([w, b]) => lineLossGrad(DATA, w, b), end = descentPath(grad, [1, 1], 0.2, 60).at(-1);
  assert.ok(lineLoss(DATA, ...end) > 1000);
  assert.ok(Math.abs(walk(0.2, 60).at(-1) - 2) < 1e-9);
});
test("the Transformer schedule: rises in equal amounts to step 4,000, and has halved by step 16,000", () => {
  const rate = (step) => Math.min(step ** -0.5, step * 4000 ** -1.5);
  near(rate(2000), rate(4000) / 2, 1e-12); near(rate(16000), rate(4000) / 2, 1e-12);
  assert.ok(rate(3999) < rate(4000) && rate(4001) < rate(4000));
});
