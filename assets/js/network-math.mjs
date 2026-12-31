// Maths for Module 10 (the capstone): the small network that runs through its first lessons. Pure functions, no DOM; covered by tests/network-math.test.mjs.
import { secantSlope } from "./calculus-math.mjs";

/** Two inputs, two weighted sums that pass through ReLU, two scores: "school" and "town". All the numbers are invented. */
export const NET = { W: [[1, 1], [2, -0.5]], b: [-1, 0], U: [[1, -1], [0.5, 1]] };
export const INPUT = [1, 2];
/** What the two scores should be. A stand-in until scores are turned into chances. */
export const TARGETS = [3, 0];

export const relu = (z) => Math.max(0, z);
/** The slope of ReLU. At exactly 0 there is no derivative; like most programs, we use 0 there. */
export const reluSlope = (z) => (z > 0 ? 1 : 0);
const times = (M, v) => M.map((row) => row.reduce((s, m, i) => s + m * v[i], 0));

export function networkForward(net, x) {
  const z = times(net.W, x).map((v, i) => v + net.b[i]), h = z.map(relu);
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
