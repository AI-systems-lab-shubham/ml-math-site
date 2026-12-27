// Maths for Module 4 (vector calculus). Pure functions, no DOM; covered by tests/calculus-math.test.mjs.
import { denoise } from "./analytic-math.mjs";

/** Average slope of f between x and x + h. A step of 0 would be 0/0, which has no answer: null. Rounding noise is removed. */
export function secantSlope(f, x, h) {
  if (h === 0) return null;
  return Math.round(denoise((f(x + h) - f(x)) / h) * 1e9) / 1e9;
}

/** Central-difference estimate of a derivative. Used to check formulas; it hides corners, so test those one side at a time. */
export const numericalDerivative = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

/** The average slopes just to the left and just to the right of x. */
export const oneSidedSlopes = (f, x, h) => ({ left: secantSlope(f, x, -h), right: secantSlope(f, x, h) });

/** Curves with their derivatives. slope(x) is null where there is no derivative. */
export const curves = {
  square: { label: "x²", fn: (x) => x * x, slope: (x) => 2 * x },
  doublePlusOne: { label: "2x + 1", fn: (x) => 2 * x + 1, slope: () => 2 },
  absolute: { label: "|x|", fn: (x) => Math.abs(x), slope: (x) => (x === 0 ? null : Math.sign(x)) },
};

/** A polynomial as its coefficients, constant first: [25, -10, 1] is 25 − 10x + x². */
export const polyValue = (c, x) => c.reduceRight((acc, a) => acc * x + a, 0);
export const polyDerivative = (c) => (c.length < 2 ? [0] : c.slice(1).map((a, i) => a * (i + 1)));

/** The polynomial as it is written, highest power first: [2, 5, 3] is "3x² + 5x + 2". Powers up to 3; `v` names the variable. */
export function polyText(c, v = "x") {
  const terms = c.map((a, i) => ({ a, power: ["", v, `${v}²`, `${v}³`][i] })).filter((t) => t.a !== 0).reverse();
  if (!terms.length) return "0";
  return terms.map(({ a, power }, k) => {
    const size = Math.abs(a) === 1 && power ? power : `${Math.abs(a)}${power}`;
    return k === 0 ? `${a < 0 ? "−" : ""}${size}` : `${a < 0 ? " − " : " + "}${size}`;
  }).join("");
}

/** The squared miss of the line y = wx + b at one data point { x, y }. */
export const squaredMiss = (p, w, b) => (w * p.x + b - p.y) ** 2;
/** TOTAL squared miss of the line over a list of data points (not the average). */
export const lineLoss = (points, w, b) => points.reduce((sum, p) => sum + squaredMiss(p, w, b), 0);
/** The two partial derivatives of that total, [for w, for b]. */
export const lineLossGrad = (points, w, b) =>
  points.reduce(([gw, gb], p) => { const miss = w * p.x + b - p.y; return [gw + 2 * miss * p.x, gb + 2 * miss]; }, [0, 0]);
/** Central-difference estimate of every partial derivative of f(v), one input moved at a time. */
export const numericalGradient = (f, v, h = 1e-5) =>
  v.map((_, i) => numericalDerivative((t) => f(v.map((a, j) => (j === i ? t : a))), v[i], h));
/** The squared miss at one data point as a polynomial in one input, the other held still (coefficients, constant first). */
export const sliceInW = (p, b) => [(b - p.y) ** 2, 2 * p.x * (b - p.y), p.x ** 2];
export const sliceInB = (p, w) => [(w * p.x - p.y) ** 2, 2 * (w * p.x - p.y), 1];
/** f(x, y) = x² + 3xy, the Partial derivatives question: its two partial derivatives, each from the polynomial with the other input held still. */
export const sample = { fn: (x, y) => x * x + 3 * x * y, byX: (x, y) => polyValue(polyDerivative([0, 3 * y, 1]), x), byY: (x, y) => polyValue(polyDerivative([x * x, 3 * x]), y) };

/** Run x through steps [{ fn, slope }], each fed by the one before. values has the input first; slopes[i] is taken at the value that reaches step i. */
export function chainSlopes(steps, x) {
  const values = [x], slopes = [];
  for (const s of steps) { const v = values.at(-1); slopes.push(s.slope(v)); values.push(s.fn(v)); }
  return { values, slopes, product: slopes.reduce((p, s) => p * s, 1) };
}
/** A line ax + b and the square, as steps for chainSlopes. */
export const lineStep = (a, b) => ({ fn: (x) => a * x + b, slope: () => a });
export const squareStep = { fn: (x) => x * x, slope: (x) => 2 * x };
/** The squared miss at the data point p as three steps from w: the prediction, the miss, the square (b held still). */
export const missChain = (p, b) => [lineStep(p.x, b), lineStep(1, -p.y), squareStep];

/** Slope of a function along a direction of length 1: the dot product of its gradient with that direction. */
export const directionalSlope = (grad, u) => denoise(grad.reduce((sum, g, i) => sum + g * u[i], 0));
/** The direction of length 1 at an angle in degrees, measured anticlockwise from "straight across". */
export const directionAt = (degrees) => [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
export const gradLength = (grad) => Math.hypot(...grad);
/** Gradient of x² + y², the Gradients question. */
export const bowlGrad = (x, y) => [2 * x, 2 * y];
/** The points where the total squared miss of a line over `points` equals `level`: a closed loop round the lowest point (two or more points). */
export function lossContour(points, [w0, b0], level, count = 120) {
  const floor = lineLoss(points, w0, b0);
  return Array.from({ length: count + 1 }, (_, i) => {
    const [p, q] = directionAt((360 * i) / count), bend = lineLoss(points, w0 + p, b0 + q) - floor, r = Math.sqrt((level - floor) / bend);
    return [w0 + r * p, b0 + r * q];
  });
}

/**
 * The two-layer example h = w1·x, ŷ = w2·h + b, L = (ŷ − y)², run forwards and then backwards. The slopes are those of L, worked out
 * from the loss back, each from the one after it. Every weight has a single path to the loss; there is no activation.
 */
export function forwardBackward({ x, y, w1, w2, b }) {
  const h = w1 * x, yhat = w2 * h + b, miss = yhat - y, loss = miss ** 2;
  const dYhat = 2 * miss, dB = dYhat, dW2 = dYhat * h, dH = dYhat * w2, dW1 = dH * x;
  return { h, yhat, miss, loss, slopes: { yhat: dYhat, b: dB, w2: dW2, h: dH, w1: dW1 } };
}
/** Multiplications to get the slope for every weight in a row of n one-weight layers, given the loss's slope for the prediction:
 *  each weight's product worked out from scratch, or one backward pass that passes its result on. */
export const productsFromScratch = (n) => (n * (n + 1)) / 2;
export const productsBackward = (n) => 2 * n - 1;
