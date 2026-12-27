import test from "node:test";
import assert from "node:assert/strict";
import {
  secantSlope, numericalDerivative, oneSidedSlopes, curves, polyValue, polyDerivative, polyText,
  squaredMiss, lineLoss, lineLossGrad, numericalGradient, sliceInW, sliceInB, sample, chainSlopes, lineStep, squareStep, missChain,
  directionalSlope, directionAt, gradLength, bowlGrad, lossContour,
  forwardBackward, productsFromScratch, productsBackward,
} from "../assets/js/calculus-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);
const sq = (x) => x * x;

test("secantSlope is rise over run, and a step of 0 has no answer (null, not NaN)", () => {
  assert.deepEqual([1, 0.5, 0.1, 0.01, -1, -0.1, -0.01].map((h) => secantSlope(sq, 3, h)), [7, 6.5, 6.1, 6.01, 5, 5.9, 5.99]);
  assert.equal(secantSlope(sq, 3, 0.001), 6.001);
  assert.equal(secantSlope(sq, 2, 0.5), 4.5, "the Predict question");
  assert.equal(secantSlope(sq, 3, 0), null);
  assert.equal(secantSlope((x) => 30 * x / 2, 0, 2), 15, "30 km in 2 hours, the Spot it");
});
test("for x² the average slope from x to x + h is exactly 2x + h", () => {
  const r = seededRandom(41);
  for (let i = 0; i < 200; i++) { const x = r() * 10 - 5, h = (r() - 0.5) * 2 || 0.1; near(secantSlope(sq, x, h), 2 * x + h, 1e-9); }
});
test("the limit in plain words: for any gap, short enough steps on both sides keep the average slope inside it", () => {
  for (const gap of [1, 0.1, 0.01, 0.001]) for (const part of [0.9, 0.5, 0.1]) for (const side of [1, -1])
    assert.ok(Math.abs(secantSlope(sq, 3, side * gap * part) - 6) < gap, `gap ${gap}`);
});
test("every derivative formula in curves matches a numerical estimate at 200 seeded points; a wrong one does not", () => {
  const r = seededRandom(42);
  for (const [name, c] of Object.entries(curves)) for (let i = 0; i < 200; i++) {
    const x = r() * 6 - 3;
    if (name === "absolute" && Math.abs(x) < 1e-3) continue;   // the corner has its own test
    near(c.slope(x), numericalDerivative(c.fn, x), 1e-6, name);
  }
  assert.ok(Math.abs(3 * 2 - numericalDerivative(sq, 2)) > 1, "3x is caught as a wrong derivative of x²");
  assert.equal(curves.square.slope(3), 6);
  assert.equal(curves.square.slope(-2), -4);
  assert.equal(curves.square.slope(0), 0);
  assert.equal(curves.doublePlusOne.slope(3), 2);
});
test("|x| at 0: the right side settles on 1 and the left on −1, so there is no derivative", () => {
  for (const h of [1, 0.1, 0.01, 1e-6]) assert.deepEqual(oneSidedSlopes(Math.abs, 0, h), { left: -1, right: 1 });
  assert.equal(curves.absolute.slope(0), null);
  // a central difference would hide the corner: it reports 0
  assert.equal(numericalDerivative(Math.abs, 0), 0);
});
test("polynomials: constant, line, multiple and sum rules agree with a numerical estimate", () => {
  assert.equal(polyValue([1, 2], 3), 7);                  // 1 + 2x at 3
  assert.deepEqual(polyDerivative([7]), [0]);              // a constant
  assert.deepEqual(polyDerivative([1, 2]), [2]);           // 2x + 1
  assert.deepEqual(polyDerivative([0, 0, 5]), [0, 10]);    // 5x²
  const r = seededRandom(43);
  for (let i = 0; i < 200; i++) {
    const c = [r() * 8 - 4, r() * 8 - 4, r() * 8 - 4], x = r() * 6 - 3;
    near(polyValue(polyDerivative(c), x), numericalDerivative((v) => polyValue(c, v), x), 1e-6);
  }
});
test("the squared miss (p − 5)² = p² − 10p + 25 is 4 at p = 3, with slope −4", () => {
  const c = [25, -10, 1];
  for (const p of [-2, 0, 3, 5, 8]) assert.equal(polyValue(c, p), (p - 5) ** 2);
  assert.deepEqual(polyDerivative(c), [-10, 2]);
  assert.equal(polyValue(c, 3), 4);
  assert.equal(polyValue(polyDerivative(c), 3), -4);
  near(numericalDerivative((p) => (p - 5) ** 2, 3), -4, 1e-6);
});
test("the slope as a local forecast: at x = 3 it is close for a step of 0.1 and poor for a step of 2", () => {
  const guess = (h) => 9 + curves.square.slope(3) * h;
  near(guess(0.1), 9.6, 1e-12); near(sq(3.1), 9.61, 1e-12);
  assert.equal(guess(2), 21); assert.equal(sq(5), 25);
});
test("the numbers typed in the Derivatives card's Teach it panel: at −3 the height of x² is 9 and the slope is −6; at 3 a step of h gives 6 + h", () => {
  assert.equal(sq(-3), 9);
  assert.equal(curves.square.slope(-3), -6);
  for (const h of [1, 0.5, 0.1, 0.01, -0.1]) near(secantSlope(sq, 3, h), 6 + h, 1e-9);
});
test("the four rules together: 3x² + 5x + 2 has derivative 6x + 5, and polynomials print the way the card writes them", () => {
  const c = [2, 5, 3];
  assert.equal(polyText(c), "3x² + 5x + 2");
  assert.deepEqual(polyDerivative(c), [5, 6]);
  assert.equal(polyText(polyDerivative(c)), "6x + 5");
  assert.equal(polyText([25, -10, 1]), "x² − 10x + 25");
  assert.equal(polyText([0, -1]), "−x");
  assert.equal(polyText([0]), "0");
  for (const x of [-2, 0, 1.5, 3]) near(polyValue([5, 6], x), numericalDerivative((v) => polyValue(c, v), x), 1e-6);
});

/* ---------- Partial derivatives ---------- */
const P = { x: 2, y: 5 };
const nearAll = (a, b, tol, msg) => { assert.equal(a.length, b.length); a.forEach((v, i) => near(v, b[i], tol, msg)); };
test("one data point (2, 5) and the guess w = 1, b = 1: squared miss 4, slopes −8 in w and −4 in b", () => {
  assert.equal(squaredMiss(P, 1, 1), 4);
  assert.equal(lineLoss([P], 1, 1), 4, "one point: the total is that one squared miss");
  assert.deepEqual(lineLossGrad([P], 1, 1), [-8, -4]);
  assert.deepEqual(lineLossGrad([P], 1, 3), [0, 0]);          // a perfect answer: both slopes are 0
  assert.equal(lineLossGrad([P], 1, 0)[0], -12);               // "held still" is not "set to 0"
});
test("nudging one input at a time settles on the same slopes", () => {
  const inW = (w) => squaredMiss(P, w, 1), inB = (b) => squaredMiss(P, 1, b);
  assert.deepEqual([0.1, 0.01].map((h) => secantSlope(inW, 1, h)), [-7.6, -7.96]);
  assert.deepEqual([0.1, 0.01].map((h) => secantSlope(inB, 1, h)), [-3.9, -3.99]);
  near(inW(1.01), 3.9204, 1e-12); near(inB(1.01), 3.9601, 1e-12);
});
test("the slices are the polynomials on the card, and their slopes are the partial derivatives", () => {
  assert.deepEqual(sliceInW(P, 1), [16, -16, 4]); assert.deepEqual(sliceInB(P, 1), [9, -6, 1]);
  assert.equal(polyText(sliceInW(P, 1), "w"), "4w² − 16w + 16"); assert.equal(polyText(polyDerivative(sliceInW(P, 1)), "w"), "8w − 16");
  assert.equal(polyText(sliceInB(P, 1), "b"), "b² − 6b + 9"); assert.equal(polyText(polyDerivative(sliceInB(P, 1)), "b"), "2b − 6");
  const r = seededRandom(44);
  for (let i = 0; i < 200; i++) {
    const w = r() * 6 - 3, b = r() * 6 - 3, [gw, gb] = lineLossGrad([P], w, b);
    near(polyValue(sliceInW(P, b), w), squaredMiss(P, w, b), 1e-9); near(polyValue(sliceInB(P, w), b), squaredMiss(P, w, b), 1e-9);
    near(polyValue(polyDerivative(sliceInW(P, b)), w), gw, 1e-9); near(polyValue(polyDerivative(sliceInB(P, w)), b), gb, 1e-9);
  }
});
test("lineLossGrad matches a numerical estimate at 200 seeded points, for one, two and three data points; a wrong one does not", () => {
  const r = seededRandom(45);
  for (let i = 0; i < 200; i++) {
    const points = Array.from({ length: 1 + (i % 3) }, () => ({ x: r() * 6 - 3, y: r() * 6 - 3 })), v = [r() * 4 - 2, r() * 4 - 2];
    nearAll(lineLossGrad(points, ...v), numericalGradient(([w, b]) => lineLoss(points, w, b), v), 1e-5);
  }
  assert.ok(Math.abs(-4 - numericalGradient(([w, b]) => squaredMiss(P, w, b), [1, 1])[0]) > 1, "leaving out the factor x is caught");
});
test("x² + 3xy at (2, 1): 7 for x and 6 for y; adding y³ leaves the slope for x alone and gives 3x + 3y² for y", () => {
  assert.equal(sample.byX(2, 1), 7); assert.equal(sample.byY(2, 1), 6);
  const r = seededRandom(46);
  for (let i = 0; i < 200; i++) {
    const v = [r() * 6 - 3, r() * 6 - 3], [x, y] = v;
    nearAll([sample.byX(x, y), sample.byY(x, y)], numericalGradient(([a, b]) => sample.fn(a, b), v), 1e-6);
    nearAll([2 * x + 3 * y, 3 * x + 3 * y * y], numericalGradient(([a, b]) => sample.fn(a, b) + b ** 3, v), 1e-6);
  }
});

/* ---------- Chain rule ---------- */
const throughSteps = (steps) => (x) => steps.reduce((v, s) => s.fn(v), x);
test("from w = 1: prediction 3, miss −2, squared miss 4; slopes 2, 1 and −4 multiply to −8, as on the slice", () => {
  const c = chainSlopes(missChain(P, 1), 1);
  assert.deepEqual(c, { values: [1, 3, -2, 4], slopes: [2, 1, -4], product: -8 });
  assert.equal(c.product, polyValue(polyDerivative(sliceInW(P, 1)), 1));
  assert.equal(chainSlopes(missChain(P, 1), 2).product === 0, true, "at w = 2 the miss is 0, so the whole product is 0");
});
test("a nudge of 0.01 in w: the prediction moves 0.02, the squared miss −0.0796; nudges settle on −8 as −8 + 4h", () => {
  const L = throughSteps(missChain(P, 1));
  near(3.02 - 3, 2 * 0.01, 1e-12); near(L(1.01) - L(1), -0.0796, 1e-12); near(-4 * 0.02, -0.08, 1e-12);
  assert.deepEqual([0.01, 0.001].map((h) => secantSlope(L, 1, h)), [-7.96, -7.996]);
  for (const h of [1, 0.5, 0.01, -0.3]) near((L(1 + h) - L(1)) / h, -8 + 4 * h, 1e-9);
});
test("(3x − 1)² has slope 12 at x = 1; gears 3 and 2 give 6; slopes 2 and 5 turn 0.01 into 0.1", () => {
  assert.equal(chainSlopes([lineStep(3, -1), squareStep], 1).product, 12);
  assert.equal(chainSlopes([lineStep(3, 0), lineStep(2, 0)], 1).product, 6);
  near(chainSlopes([lineStep(2, 0), lineStep(5, 0)], 0.01).values.at(-1), 0.1, 1e-12);
});
test("the chain rule matches a numerical estimate for 200 random chains; adding the slopes, or using the wrong input, does not", () => {
  const r = seededRandom(47);
  for (let i = 0; i < 200; i++) {
    const steps = [lineStep(r() * 4 - 2, r() * 2 - 1), squareStep, lineStep(r() * 4 - 2, r() * 2 - 1), ...(i % 2 ? [squareStep] : [])], x = r() * 2 - 1;
    near(chainSlopes(steps, x).product, numericalDerivative(throughSteps(steps), x), 1e-5);
  }
  const est = numericalDerivative(throughSteps(missChain(P, 1)), 1);
  assert.ok(Math.abs(2 + 1 - 4 - est) > 1, "a sum of slopes is caught");
  assert.ok(Math.abs(2 * 1 * 2 * 1 - est) > 1, "the square's slope taken at w = 1 instead of the miss is caught");
});

/* ---------- Gradients ---------- */
const TWO = [{ x: 0, y: 1 }, { x: 2, y: 5 }];
test("both points at w = 1, b = 1: misses 0 and −2, total 4, average 2, gradient of the total (−8, −4) with length 8.94", () => {
  assert.deepEqual(TWO.map((p) => p.x * 1 + 1 - p.y), [0, -2]);
  assert.equal(lineLoss(TWO, 1, 1), 4); assert.equal(lineLoss(TWO, 1, 1) / TWO.length, 2);
  assert.deepEqual(lineLossGrad(TWO, 1, 1), [-8, -4]);
  near(gradLength([-8, -4]), Math.sqrt(80), 1e-12); assert.equal(gradLength([-8, -4]).toFixed(2), "8.94");
  assert.deepEqual(lineLossGrad(TWO, 3, 1), [8, 4]);
});
test("two points give a bowl with one lowest point, (2, 1); one point gives a trough: every (w, b) with 2w + b = 5 is perfect", () => {
  assert.equal(lineLoss(TWO, 2, 1), 0); assert.deepEqual(lineLossGrad(TWO, 2, 1).map((v) => v + 0), [0, 0]);
  const r = seededRandom(48);
  for (let i = 0; i < 200; i++) {
    const w = r() * 8 - 2, b = r() * 8 - 3;
    if (Math.hypot(w - 2, b - 1) > 1e-6) assert.ok(lineLoss(TWO, w, b) > 0);
    near(squaredMiss(P, w, 5 - 2 * w), 0, 1e-18);
  }
});
test("slope along a direction: −8.8 for (0.8, 0.6), −8.94 straight downhill, 0 along the contour; the dot product matches walking a short way", () => {
  const g = lineLossGrad(TWO, 1, 1), len = gradLength(g), down = g.map((v) => -v / len);
  assert.equal(directionalSlope(g, [0.8, 0.6]), -8.8); near(Math.hypot(0.8, 0.6), 1, 1e-12);
  near(-8 * 0.8, -6.4, 1e-12); near(-4 * 0.6, -2.4, 1e-12);
  near(directionalSlope(g, down), -len, 1e-12); assert.deepEqual(down.map((v) => v.toFixed(2)), ["0.89", "0.45"]);
  near(directionalSlope(g, [-4 / len, 8 / len]), 0, 1e-12);
  // the widget opens at 37°, which reads the same as (0.8, 0.6) at two decimals; 27° reads as straight downhill
  assert.deepEqual(directionAt(37).map((v) => v.toFixed(2)), ["0.80", "0.60"]); assert.equal(directionalSlope(g, directionAt(37)).toFixed(2), "-8.80");
  assert.equal(directionalSlope(g, directionAt(27)).toFixed(2), "-8.94"); assert.equal(directionalSlope(g, directionAt(-153)).toFixed(2), "8.94");
  assert.ok(Math.abs(directionalSlope(g, directionAt(117))) < 0.1 && Math.abs(directionalSlope(g, directionAt(-63))) < 0.1);
  const r = seededRandom(49);
  for (let i = 0; i < 200; i++) {
    const w = r() * 6 - 1, b = r() * 6 - 2, u = directionAt(r() * 360);
    near(directionalSlope(lineLossGrad(TWO, w, b), u), numericalDerivative((t) => lineLoss(TWO, w + t * u[0], b + t * u[1]), 0), 1e-5);
  }
});
test("no direction is steeper than the gradient's own: all 360 whole degrees, at 20 seeded points", () => {
  const r = seededRandom(50);
  for (let i = 0; i < 20; i++) {
    const g = lineLossGrad(TWO, r() * 6 - 1, r() * 6 - 2), len = gradLength(g);
    for (let d = 0; d < 360; d++) assert.ok(directionalSlope(g, directionAt(d)) <= len + 1e-9);
    near(directionalSlope(g, g.map((v) => v / len)), len, 1e-9);
  }
});
test("the derivation on the card: along (u₁, u₂) from (1, 1) the misses are u₂t and −2 + (2u₁ + u₂)t, so the slope at t = 0 is −8u₁ − 4u₂", () => {
  const r = seededRandom(51);
  for (let i = 0; i < 100; i++) {
    const u = directionAt(r() * 360), t = r() * 2 - 1;
    near(lineLoss(TWO, 1 + u[0] * t, 1 + u[1] * t), (u[1] * t) ** 2 + (-2 + (2 * u[0] + u[1]) * t) ** 2, 1e-9);
    near(directionalSlope([-8, -4], u), 2 * -2 * (2 * u[0] + u[1]), 1e-9);
  }
});
test("every point of a drawn contour has its level, and the gradient is perpendicular to the contour there", () => {
  for (const level of [1, 4, 9, 16]) {
    const loop = lossContour(TWO, [2, 1], level, 720);
    for (const [w, b] of loop) near(lineLoss(TWO, w, b), level, 1e-9);
    for (let i = 1; i < 720; i += 40) {
      const along = [loop[i + 1][0] - loop[i - 1][0], loop[i + 1][1] - loop[i - 1][1]], n = Math.hypot(...along), g = lineLossGrad(TWO, ...loop[i]);
      assert.ok(Math.abs(directionalSlope(g, along.map((v) => v / n))) < 0.01 * gradLength(g));
    }
  }
});
test("x² + y² at (3, 4): gradient (6, 8), steepest slope 10", () => {
  assert.deepEqual(bowlGrad(3, 4), [6, 8]); assert.equal(gradLength(bowlGrad(3, 4)), 10);
  nearAll(bowlGrad(3, 4), numericalGradient(([x, y]) => x * x + y * y, [3, 4]), 1e-6);
});

/* ---------- Backpropagation ---------- */
const NET = { x: 2, y: 5, w1: 4, w2: 0.25, b: 1 };
test("the two-layer example: forward 8, 3, −2, 4; backward −4, −4, −32, −1, −2", () => {
  assert.deepEqual(forwardBackward(NET), { h: 8, yhat: 3, miss: -2, loss: 4, slopes: { yhat: -4, b: -4, w2: -32, h: -1, w1: -2 } });
});
test("cross-check: the pair acts like one weight w = 4 × ¼ = 1, whose slope is −8, so −8 × ¼ = −2 and −8 × 4 = −32", () => {
  assert.equal(NET.w1 * NET.w2, 1);
  const [gw, gb] = lineLossGrad([P], NET.w1 * NET.w2, NET.b), { slopes } = forwardBackward(NET);
  assert.equal(gw, -8); assert.equal(slopes.w1, gw * NET.w2); assert.equal(slopes.w2, gw * NET.w1); assert.equal(slopes.b, gb);
});
test("every backward slope matches a numerical estimate, at the example and at 200 seeded points; swapping the two weights' slopes does not", () => {
  const r = seededRandom(52), close = (net) => {
    const { slopes, h, yhat } = forwardBackward(net);
    for (const k of ["w1", "w2", "b"]) near(slopes[k], numericalDerivative((v) => forwardBackward({ ...net, [k]: v }).loss, net[k]), 1e-4, k);
    near(slopes.yhat, numericalDerivative((v) => (v - net.y) ** 2, yhat), 1e-5); near(slopes.h, numericalDerivative((v) => (net.w2 * v + net.b - net.y) ** 2, h), 1e-5);
  };
  close(NET);
  for (let i = 0; i < 200; i++) close({ x: r() * 4 - 2, y: r() * 4 - 2, w1: r() * 4 - 2, w2: r() * 4 - 2, b: r() * 4 - 2 });
  assert.ok(Math.abs(forwardBackward(NET).slopes.w1 - numericalDerivative((v) => forwardBackward({ ...NET, w2: v }).loss, NET.w2)) > 1);
});
test("w₁ = 2 and w₂ = ½: h is 4, the prediction is still 3, and the slope for w₂ is −16", () => {
  const f = forwardBackward({ ...NET, w1: 2, w2: 0.5 });
  assert.equal(f.h, 4); assert.equal(f.yhat, 3); assert.equal(f.slopes.yhat, -4); assert.equal(f.slopes.w2, -16);
});
test("the count of multiplications: 100 layers need 5050 from scratch and 199 in one backward pass", () => {
  for (const n of [1, 2, 3, 10, 100]) {
    let scratch = 0, backward = 0;
    for (let k = 1; k <= n; k++) scratch += k;                    // the k-th weight from the end: the slope of ŷ, k − 1 weights, and what it multiplies
    for (let k = 1; k <= n; k++) backward += k < n ? 2 : 1;       // one for the weight, one to pass the slope back (not needed after the first layer)
    assert.equal(productsFromScratch(n), scratch); assert.equal(productsBackward(n), backward);
  }
  assert.equal(productsFromScratch(100), 5050); assert.equal(productsBackward(100), 199);
});
