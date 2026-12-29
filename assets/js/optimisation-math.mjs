// Maths for Module 6 (optimisation). Pure functions, no DOM; covered by tests/optimisation-math.test.mjs.
// Losses are TOTALS unless the name says mean. The line, its squared misses and their gradient come from calculus-math.mjs.
import { lineLoss } from "./calculus-math.mjs";

/** The two data points of the course's line, y = 2x + 1. */
export const DATA = [{ x: 0, y: 1 }, { x: 2, y: 5 }];
/** Prediction minus target at every data point. */
export const missesOf = (points, w, b) => points.map((p) => w * p.x + b - p.y);
export const totalSquare = (misses) => misses.reduce((s, m) => s + m * m, 0);
export const meanSquare = (misses) => totalSquare(misses) / misses.length;
/** AVERAGE squared miss of the line over the data: the total divided by the number of points. */
export const meanSquaredLoss = (points, w, b) => lineLoss(points, w, b) / points.length;

/** One step of gradient descent: every input moves against its own slope. */
export const descentStep = (at, grad, rate) => at.map((v, i) => v - rate * grad[i]);
/** The start and the places reached after 1, 2, ... n steps. gradAt takes a place and returns the gradient there. */
export function descentPath(gradAt, start, rate, n) {
  const path = [start];
  for (let i = 0; i < n; i++) path.push(descentStep(path.at(-1), gradAt(path.at(-1)), rate));
  return path;
}

/** The TOTAL squared miss with b held at 1 is 4(w − 2)², with slope 8(w − 2). */
export const slice = { fn: (w) => 4 * (w - 2) ** 2, slope: (w) => 8 * (w - 2), lowest: 2, bend: 8 };
/** What steps of this size do on a bowl-shaped curve whose slope is bend × (distance from the lowest point). Each step multiplies that
 *  distance by 1 − rate × bend. "crawls": less than half of the way is covered after 8 steps. */
export function rateBehaviour(rate, bend = slice.bend) {
  const factor = 1 - rate * bend, size = Math.abs(factor);
  if (Math.abs(size - 1) < 1e-12) return factor < 0 ? "bounces" : "stands still";
  if (size > 1) return "blows up";
  return size ** 8 > 0.5 ? "crawls" : "settles";
}
