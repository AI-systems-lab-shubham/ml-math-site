import test from "node:test";
import assert from "node:assert/strict";
import { NET, INPUT, TARGETS, relu, reluSlope, networkForward, networkBackward, scoreLoss, scoreSlopes, pathSlopes, linesFrom, nudgeSlope, pathCount, arrowCount, neuron, collapsed, bentSum, networkStep, runSquared, nudgeWeight, oneRight, softmaxLoss, pMinusY, scorePaths, runCross } from "../assets/js/network-math.mjs";
import { softmax } from "../assets/js/probability-math.mjs";
import { numericalDerivative, secantSlope, numericalGradient } from "../assets/js/calculus-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);
const flat = (n, x) => [...n.W.flat(), ...n.b, ...n.U.flat(), ...x];
const build = (v) => [{ W: [v.slice(0, 2), v.slice(2, 4)], b: v.slice(4, 6), U: [v.slice(6, 8), v.slice(8, 10)] }, v.slice(10)];
const lossOf = (targets) => (v) => { const [n, x] = build(v); return scoreLoss(networkForward(n, x).s, targets); };
const slopesOf = (n, x, targets) => { const g = networkBackward(n, x, scoreSlopes(networkForward(n, x).s, targets)); return flat(g, g.x); };

test("the running example forwards: sums (2, 1), after ReLU (2, 1), scores (1, 2), total squared miss 8", () => {
  assert.deepEqual(networkForward(NET, INPUT), { z: [2, 1], h: [2, 1], s: [1, 2] });
  assert.equal(scoreLoss([1, 2], TARGETS), 8); assert.deepEqual(scoreSlopes([1, 2], TARGETS), [-4, 4]);
});
test("the running example backwards: every slope in the plan", () => {
  const g = networkBackward(NET, INPUT, [-4, 4]);
  assert.deepEqual(g.h, [-2, 8]); assert.deepEqual(g.U, [[-8, -4], [8, 4]]); assert.deepEqual(g.W, [[-2, -4], [8, 16]]);
  assert.deepEqual(g.b, [-2, 8]); assert.deepEqual(g.x, [14, -6]);
});
test("ReLU and its slope, with the stated choice at 0; away from 0 the slope matches a nudge", () => {
  assert.deepEqual([-1, 0, 2].map(relu), [0, 0, 2]); assert.deepEqual([-1, 0, 2].map(reluSlope), [0, 0, 1]);
  for (const z of [-3, -0.4, 0.4, 3]) near(reluSlope(z), numericalDerivative(relu, z), 1e-9);
});
test("every slope matches a numerical estimate: the example, and 300 random networks away from the corners of ReLU", () => {
  const r = seededRandom(71), check = (n, x, t) => {
    const g = slopesOf(n, x, t), e = numericalGradient(lossOf(t), flat(n, x)); g.forEach((v, i) => near(v, e[i], 1e-5 * Math.max(1, Math.abs(v)), `number ${i}`)); };
  check(NET, INPUT, TARGETS);
  let off = 0, done = 0;
  while (done < 300) {
    const [n, x] = build(Array.from({ length: 12 }, () => r() * 4 - 2)), { z } = networkForward(n, x);
    if (z.some((v) => Math.abs(v) < 1e-3)) continue;
    check(n, x, [r() * 4 - 2, r() * 4 - 2]); done++; if (z.some((v) => v < 0)) off++;
  }
  assert.ok(off > 50, "many of them have a switched-off number");
});
test("a broken backward pass is caught: dropping one path, or ignoring ReLU's slope, disagrees with the nudge", () => {
  const e = numericalGradient(lossOf(TARGETS), flat(NET, INPUT)), g = networkBackward(NET, INPUT, [-4, 4]);
  assert.ok(Math.abs(-4 * NET.U[0][0] - g.h[0]) > 1, "the school path alone is not the slope for h1");
  const n = { ...NET, b: [-9, 0] }, dS = scoreSlopes(networkForward(n, INPUT).s, TARGETS), noRelu = dS[0] * n.U[0][0] + dS[1] * n.U[1][0];
  const est = numericalGradient(lossOf(TARGETS), flat(n, INPUT))[4]; near(est, 0, 1e-9); assert.ok(Math.abs(noRelu - est) > 1); near(e[4], -2, 1e-6);
});
test("the paths from h1: −4 + 2 = −2; from h2: 4 + 4 = 8; both match a nudge and the backward pass", () => {
  const one = linesFrom(NET, INPUT, 0), two = linesFrom(NET, INPUT, 1);
  assert.deepEqual(one, [{ a: 1, b: -1 }, { a: 0.5, b: 1 }]); assert.deepEqual(two, [{ a: -1, b: 2 }, { a: 1, b: 1 }]);
  const p = pathSlopes(one, TARGETS, 2), q = pathSlopes(two, TARGETS, 1);
  assert.deepEqual(p.paths.map((v) => v.product), [-4, 2]); assert.equal(p.sum, -2); assert.equal(p.loss, 8);
  assert.deepEqual(q.paths.map((v) => v.product), [4, 4]); assert.equal(q.sum, 8); assert.equal(q.loss, 8);
  near(nudgeSlope(one, TARGETS, 2), -1.9875, 1e-9); near(nudgeSlope(one, TARGETS, 2, 0.001), -1.99875, 1e-9);
  near(nudgeSlope(two, TARGETS, 1), 8.02, 1e-9);
});
test("the nudge written out: divided by h, the change is −2 + 1.25h", () => {
  const one = linesFrom(NET, INPUT, 0); for (const h of [1, 0.4, 0.1, -0.1, 0.01]) near(nudgeSlope(one, TARGETS, 2, h), -2 + 1.25 * h, 1e-9);
});
test("the two paths cancel at h1 = 2.8, where the total is lowest: 7.2", () => {
  const one = linesFrom(NET, INPUT, 0), at = pathSlopes(one, TARGETS, 2.8); near(at.sum, 0, 1e-12); near(at.loss, 7.2, 1e-12);
  near(at.paths[0].product, -2.4, 1e-12); near(at.paths[1].product, 2.4, 1e-12);
  for (let x = 0; x <= 6; x += 0.1) assert.ok(pathSlopes(one, TARGETS, x).loss >= at.loss - 1e-12);
});
test("adding the paths matches a nudge for 200 random branches with 1 to 5 paths; multiplying or averaging does not", () => {
  const r = seededRandom(72); let wrong = 0;
  for (let k = 0; k < 200; k++) {
    const n = 1 + (k % 5), lines = Array.from({ length: n }, () => ({ a: r() * 4 - 2, b: r() * 4 - 2 })), t = lines.map(() => r() * 4 - 2), x = r() * 4 - 2;
    const p = pathSlopes(lines, t, x), est = numericalDerivative((v) => pathSlopes(lines, t, v).loss, x); near(p.sum, est, 1e-5);
    if (n > 1 && Math.abs(p.paths.reduce((m, q) => m * q.product, 1) - est) > 0.01 && Math.abs(p.sum / n - est) > 0.01) wrong++;
  }
  assert.ok(wrong > 130);
});
test("the Predict question: x = 2 into 2x and x + 1, both squared, gives 22", () => {
  assert.equal(pathSlopes([{ a: 2, b: 0 }, { a: 1, b: 1 }], [0, 0], 2).sum, 22);
});
test("adding also holds when the two results are multiplied, not summed: x² · (x + 1) at 2", () => {
  // paths: slope of the product for each factor is the other factor
  const x = 2, sum = 2 * x * (x + 1) + 1 * x ** 2; near(sum, numericalDerivative((v) => v * v * (v + 1), x), 1e-6); assert.equal(sum, 16);
});
test("path and arrow counts match walking a small network; ten layers of two give 1024 paths over 40 arrows", () => {
  const walk = (w, layers) => (layers === 0 ? 1 : w * walk(w, layers - 1));
  const arrows = (w, layers) => { const sizes = [1, ...Array(layers).fill(w), 1]; let n = 0; for (let i = 1; i < sizes.length; i++) for (let a = 0; a < sizes[i - 1]; a++) for (let b = 0; b < sizes[i]; b++) n++; return n; };
  for (const w of [1, 2, 3]) for (const l of [1, 2, 5]) { assert.equal(pathCount(w, l), walk(w, l)); assert.equal(arrowCount(w, l), arrows(w, l)); }
  assert.equal(pathCount(2, 10), 1024); assert.equal(arrowCount(2, 10), 40);
});

/* ---------- a neuron and a small network ---------- */
test("one neuron: the Predict question gives 7.5; the market stall gives 2, and 0 on an empty day", () => {
  assert.deepEqual(neuron([2, -1], 1.5, [4, 2]), { z: 7.5, h: 7.5 });
  assert.deepEqual(neuron([1, 1], -1, [1, 2]), { z: 2, h: 2 }); assert.deepEqual(neuron([1, 1], -1, [0, 0]), { z: -1, h: 0 });
  assert.deepEqual(neuron([1, 1], -1, [0, 0], false), { z: -1, h: -1 });
});
test("the input (0, 2) switches the second neuron off: sums (1, −1), after ReLU (1, 0), scores (1, ½); without ReLU (2, −½)", () => {
  assert.deepEqual(networkForward(NET, [0, 2]), { z: [1, -1], h: [1, 0], s: [1, 0.5] });
  assert.deepEqual(networkForward(NET, [0, 2], { bend: false }), { z: [1, -1], h: [1, -1], s: [2, -0.5] });
});
test("without the activation the two layers are one: (−1, 1.5; 2.5, 0) and (−1, −½), for the example and 200 random networks", () => {
  assert.deepEqual(collapsed(NET), { W: [[-1, 1.5], [2.5, 0]], b: [-1, -0.5] });
  const r = seededRandom(73); let differs = 0;
  for (let k = 0; k < 200; k++) {
    const [n, x] = build(Array.from({ length: 12 }, () => r() * 4 - 2)), one = collapsed(n), s = networkForward(n, x, { bend: false }).s;
    s.forEach((v, i) => near(v, one.W[i][0] * x[0] + one.W[i][1] * x[1] + one.b[i], 1e-12));
    if (networkForward(n, x).s.some((v, i) => Math.abs(v - s[i]) > 1e-6)) differs++;
  }
  assert.ok(differs > 100, "with ReLU the network is not that one layer");
});
test("two neurons added: straight between the corners it reports, bent at them, and one straight line without ReLU", () => {
  const at = (ns, bend) => (x) => bentSum(ns, x, bend).sum, bendAt = (f, x, d = 1e-3) => (f(x + d) - 2 * f(x) + f(x - d)) / d;
  assert.deepEqual(bentSum([{ w: 1, b: -1 }, { w: -2, b: -2 }], 3), { parts: [2, 0], sum: 2, corners: [-1, 1] });
  assert.deepEqual(bentSum([{ w: 1, b: 0 }, { w: -1, b: 0 }], 0).corners, [0]); assert.deepEqual(bentSum([{ w: 0, b: 1 }, { w: 0, b: -1 }], 0).corners, []);
  for (let w1 = -2; w1 <= 2; w1 += 0.5) for (let w2 = -2; w2 <= 2; w2 += 0.5) for (const [b1, b2] of [[-1, -2], [2, -1], [0, 0]]) {
    const ns = [{ w: w1, b: b1 }, { w: w2, b: b2 }], f = at(ns, true), { corners } = bentSum(ns, 0);
    for (const c of corners) assert.ok(bendAt(f, c) > 0.4, "a real corner");
    for (let x = -4.03; x <= 4; x += 0.1) { if (corners.every((c) => Math.abs(c - x) > 2e-3)) near(bendAt(f, x), 0, 1e-9); near(at(ns, false)(x), (w1 + w2) * x + b1 + b2, 1e-12); }
  }
});

/* ---------- backpropagation through the small network ---------- */
test("one step of 0.05 on all ten weights and biases: 8 → 0.4772, scores 3.64 and 0.26, and the second neuron is off; 0.1 overshoots to 8.539", () => {
  const { slopes } = runSquared(NET, INPUT, TARGETS), small = runSquared(networkStep(NET, slopes, 0.05), INPUT, TARGETS), big = runSquared(networkStep(NET, slopes, 0.1), INPUT, TARGETS);
  near(small.loss, 0.4772, 1e-9); near(small.s[0], 3.64, 1e-9); near(small.s[1], 0.26, 1e-9); near(small.z[1], -1.4, 1e-9); assert.equal(small.h[1], 0);
  near(big.loss, 8.5392, 1e-9);
});
test("the input (0, 2): the second neuron is off, so its own weights and the weights it feeds get slope 0", () => {
  const { slopes: g, miss } = runSquared(NET, [0, 2], TARGETS);
  assert.deepEqual(miss, [-2, 0.5]); assert.deepEqual(g.s, [-4, 1]); assert.deepEqual(g.h, [-3.5, 5]);
  assert.deepEqual(g.z.map((v) => v + 0), [-3.5, 0]); assert.deepEqual(g.W, [[-0, -7], [0, 0]]); assert.deepEqual(g.b, [-3.5, 0]); assert.deepEqual(g.U, [[-4, -0], [1, 0]]);
  for (const j of [0, 1]) assert.equal(nudgeWeight(NET, [0, 2], TARGETS, 1, j, 0.01), 0, "a nudge to an off neuron's weight changes nothing");
});
test("the Predict question: town's target 0.5 gives −5 for the weight from x2 to z1", () => {
  const g = runSquared(NET, INPUT, [3, 0.5]).slopes; assert.deepEqual(g.s, [-4, 3]); assert.deepEqual(g.h, [-2.5, 7]); assert.equal(g.W[0][1], -5);
});
test("a slope table is the slopes behind the layer times the numbers in front of it; a nudge of 0.01 agrees", () => {
  const { slopes: g, h } = runSquared(NET, INPUT, TARGETS);
  g.s.forEach((d, i) => h.forEach((v, j) => assert.equal(g.U[i][j], d * v))); g.z.forEach((d, i) => INPUT.forEach((v, j) => assert.equal(g.W[i][j], d * v)));
  near(nudgeWeight(NET, INPUT, TARGETS, 0, 1, 0.01), -3.95, 1e-9); near(nudgeWeight(NET, INPUT, TARGETS, 0, 1, 1e-6), -4, 1e-4);
});

/* ---------- softmax with cross-entropy ---------- */
const Y = [1, 0];   // school is right
test("the running example with cross-entropy: chances 0.269 and 0.731, loss 1.313 nats = 1.895 bits, slopes −0.731 and 0.731, then −0.366 and 1.462", () => {
  const r = runCross(NET, INPUT, Y), g = r.slopes;
  near(r.p[0], 0.26894, 1e-5); near(r.p[1], 0.73106, 1e-5); near(r.loss, 1.31326, 1e-5); near(r.loss / Math.LN2, 1.89464, 1e-5);
  near(g.s[0], -0.73106, 1e-5); near(g.s[1], 0.73106, 1e-5); near(g.h[0], -0.36553, 1e-5); near(g.h[1], 1.46212, 1e-5); near(g.x[0], 2.55871, 1e-5); near(g.x[1], -1.09659, 1e-5);
  near(-1 + Math.log(Math.exp(1) + Math.exp(2)), r.loss, 1e-12);   // minus the right score, plus ln of the total
});
test("one step of 0.05 on cross-entropy: 1.313 → 0.562 nats, school 0.269 → 0.570", () => {
  const { slopes } = runCross(NET, INPUT, Y), after = runCross(networkStep(NET, slopes, 0.05), INPUT, Y); near(after.loss, 0.56223, 1e-5); near(after.p[0], 0.56994, 1e-5);
});
test("p − y matches a numerical estimate for 300 random score lists of 2 to 6 options, with one right answer and with spread-out shares, and adds up to 0", () => {
  const r = seededRandom(74);
  for (let k = 0; k < 300; k++) {
    const n = 2 + (k % 5), s = Array.from({ length: n }, () => r() * 8 - 4), raw = s.map(() => r()), all = raw.reduce((a, b) => a + b, 0), right = k % n;
    for (const y of [oneRight(n, right), raw.map((v) => v / all)]) {
      const g = pMinusY(softmax(s), y), e = numericalGradient((v) => softmaxLoss(v, y), s);
      g.forEach((v, i) => near(v, e[i], 1e-6)); near(g.reduce((a, b) => a + b, 0), 0, 1e-12); assert.ok(g.every((v) => Math.abs(v) < 1));
    }
    s.forEach((_, i) => near(scorePaths(s, right, i).sum, pMinusY(softmax(s), oneRight(n, right))[i], 1e-12));
  }
});
test("every weight, bias and input of the network has the right slope under cross-entropy; the wrong way round (y − p) is caught", () => {
  const e = numericalGradient((v) => { const [n, x] = build(v); return softmaxLoss(networkForward(n, x).s, Y); }, flat(NET, INPUT)), g = runCross(NET, INPUT, Y).slopes;
  flat(g, g.x).forEach((v, i) => near(v, e[i], 1e-6)); const wrong = networkBackward(NET, INPUT, g.s.map((v) => -v)); assert.ok(Math.abs(wrong.b[1] - e[5]) > 0.5);
});
test("in bits the slopes are those in nats divided by ln 2: −1.055 for school", () => {
  const bits = numericalGradient((s) => softmaxLoss(s, Y) / Math.LN2, [1, 2]); near(bits[0], -0.73106 / Math.LN2, 1e-4); near(bits[0], -1.0547, 1e-4);
});
test("the slope of e^x is e^x and that of ln x is 1/x; the factor (e^t − 1)/t settles on 1", () => {
  for (const x of [-2, 0, 1, 2]) near(numericalDerivative(Math.exp, x), Math.exp(x), 1e-6); for (const x of [0.25, 1, 2, 5]) near(numericalDerivative(Math.log, x), 1 / x, 1e-6);
  near(secantSlope(Math.exp, 0, 0.1), 1.0517, 1e-4); near(secantSlope(Math.exp, 0, 0.01), 1.005, 1e-4); near(secantSlope(Math.exp, 0, 0.001), 1.0005, 1e-6); near(secantSlope(Math.log, 2, 0.01), 0.4988, 1e-4);
});
test("the widget's opening scores 1, 2, 0 with school right; adding 1 to every score leaves the loss alone", () => {
  const g = pMinusY(softmax([1, 2, 0]), [1, 0, 0]); near(g[0], -0.7553, 1e-4); near(g[1], 0.6652, 1e-4); near(g[2], 0.09, 1e-4); near(softmaxLoss([2, 3, 1], [1, 0, 0]), softmaxLoss([1, 2, 0], [1, 0, 0]), 1e-12);
});
