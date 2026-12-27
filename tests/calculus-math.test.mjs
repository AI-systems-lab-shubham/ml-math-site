import test from "node:test";
import assert from "node:assert/strict";
import { secantSlope, numericalDerivative, oneSidedSlopes, curves, polyValue, polyDerivative, polyText } from "../assets/js/calculus-math.mjs";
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
