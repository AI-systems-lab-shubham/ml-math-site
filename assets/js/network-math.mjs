// Maths for Module 10 (the capstone): the small network that runs through its first lessons. Pure functions, no DOM; covered by tests/network-math.test.mjs.
import { secantSlope } from "./calculus-math.mjs";
import { softmax } from "./probability-math.mjs";
import { crossEntropy } from "./information-math.mjs";

/** Two inputs, two weighted sums that pass through ReLU, two scores: "school" and "town". All the numbers are invented. */
export const NET = { W: [[1, 1], [2, -0.5]], b: [-1, 0], U: [[1, -1], [0.5, 1]] };
export const INPUT = [1, 2];
/** What the two scores should be. A stand-in until scores are turned into chances. */
export const TARGETS = [3, 0];

export const relu = (z) => Math.max(0, z);
/** The slope of ReLU. At exactly 0 there is no derivative; like most programs, we use 0 there. */
export const reluSlope = (z) => (z > 0 ? 1 : 0);
const times = (M, v) => M.map((row) => row.reduce((s, m, i) => s + m * v[i], 0));

/** One neuron: multiply each input by its weight, add the bias, then the activation (unless `bend` is false). */
export function neuron(w, b, x, bend = true) {
  const z = w.reduce((s, v, i) => s + v * x[i], b);
  return { z, h: bend ? relu(z) : z };
}
/** `bend: false` leaves the activation out, to show what it is for. */
export function networkForward(net, x, { bend = true } = {}) {
  const z = times(net.W, x).map((v, i) => v + net.b[i]), h = bend ? z.map(relu) : z;
  return { z, h, s: times(net.U, h) };
}
/** The total of the squared misses of the scores, and its slope for each score. */
export const scoreLoss = (s, targets) => s.reduce((sum, v, i) => sum + (v - targets[i]) ** 2, 0);
export const scoreSlopes = (s, targets) => s.map((v, i) => 2 * (v - targets[i]));

/** Slopes of a loss for every number in the network, given its slope for each score. A number that feeds several others adds up what comes back from each. */
export function networkBackward(net, x, dS) {
  const { z, h } = networkForward(net, x);
  const back = (M, d) => M[0].map((_, i) => M.reduce((s, row, j) => s + d[j] * row[i], 0));
  const dH = back(net.U, dS), dZ = dH.map((d, i) => d * reluSlope(z[i]));
  return { s: dS, h: dH, z: dZ, x: back(net.W, dZ), b: dZ, U: dS.map((d) => h.map((v) => d * v)), W: dZ.map((d) => x.map((v) => d * v)) };
}

/** One number that feeds several lines [{ a, b }], each ax + b, whose results go into the squared misses. One entry per path: the two slopes met on the way and their product. */
export function pathSlopes(lines, targets, x) {
  const s = lines.map(({ a, b }) => a * x + b), dS = scoreSlopes(s, targets);
  const paths = lines.map(({ a }, i) => ({ score: s[i], first: a, second: dS[i], product: a * dS[i] }));
  return { paths, sum: paths.reduce((t, p) => t + p.product, 0), loss: scoreLoss(s, targets) };
}
/** The lines from one of the network's middle numbers (0 or 1) to the two scores, with the other one held still. */
export function linesFrom(net, x, i) {
  const { h } = networkForward(net, x), other = 1 - i;
  return net.U.map((row) => ({ a: row[i], b: row[other] * h[other] }));
}
/** The slope of the same loss from a small nudge, without the path rule. */
export const nudgeSlope = (lines, targets, x, h = 0.01) => secantSlope((v) => pathSlopes(lines, targets, v).loss, x, h);

/** From one number, through `layers` layers of `width` numbers that are fully joined, to one loss: how many different paths, and how many arrows. */
export const pathCount = (width, layers) => width ** layers;
export const arrowCount = (width, layers) => 2 * width + (layers - 1) * width ** 2;

/** Without the activation the two layers are one: the scores are Wx + b with these numbers. */
export const collapsed = (net) => ({ W: net.U.map((u) => net.W[0].map((_, j) => u.reduce((s, v, i) => s + v * net.W[i][j], 0))), b: times(net.U, net.b) });

/** Neurons [{ w, b }] with one input, added up. `corners`: where the graph bends (sorted, each place once); with no activation there are none. */
export function bentSum(neurons, x, bend = true) {
  const parts = neurons.map(({ w, b }) => neuron([w], b, [x], bend).h);
  const corners = bend ? [...new Set(neurons.filter(({ w }) => w !== 0).map(({ w, b }) => (b === 0 ? 0 : -b / w)))].sort((p, q) => p - q) : [];
  return { parts, sum: parts.reduce((s, v) => s + v, 0), corners };
}

/** Every weight and bias takes one step downhill. `g` is what networkBackward returns. */
export function networkStep(net, g, rate) {
  const down = (M, G) => M.map((row, i) => row.map((v, j) => v - rate * G[i][j]));
  return { W: down(net.W, g.W), b: net.b.map((v, i) => v - rate * g.b[i]), U: down(net.U, g.U) };
}
/** One run on the squared misses, forwards and backwards. */
export function runSquared(net, x, targets) {
  const f = networkForward(net, x), miss = f.s.map((v, i) => v - targets[i]);
  return { ...f, miss, loss: scoreLoss(f.s, targets), slopes: networkBackward(net, x, scoreSlopes(f.s, targets)) };
}
/** The loss when one first-layer weight is nudged, minus the loss before, divided by the nudge. */
export function nudgeWeight(net, x, targets, i, j, t) {
  const W = net.W.map((row, a) => row.map((v, c) => (a === i && c === j ? v + t : v)));
  return (runSquared({ ...net, W }, x, targets).loss - runSquared(net, x, targets).loss) / t;
}

/** Scores through softmax, then cross-entropy in nats. `y` holds the true shares: 1 for the right option and 0 for the others, or any shares that add up to 1. */
export const oneRight = (n, right) => Array.from({ length: n }, (_, i) => (i === right ? 1 : 0));
export const softmaxLoss = (s, y) => crossEntropy(y, softmax(s), "nats");
/** The slope of that loss for each score: the predicted chance minus the target. */
export const pMinusY = (p, y) => p.map((v, i) => v - y[i]);
/** The slope for one score, path by path: through the total of the powers (p), and, for the right option only, straight to the loss (−1). */
export function scorePaths(s, right, i) {
  const total = s.reduce((t, v) => t + Math.exp(v), 0), throughTotal = Math.exp(s[i]) * (1 / total);
  return { throughTotal, direct: i === right ? -1 : 0, sum: throughTotal + (i === right ? -1 : 0) };
}
/** One run on cross-entropy, forwards and backwards. */
export function runCross(net, x, y) {
  const f = networkForward(net, x), p = softmax(f.s);
  return { ...f, p, loss: softmaxLoss(f.s, y), slopes: networkBackward(net, x, pMinusY(p, y)) };
}
