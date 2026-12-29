// Module 6 (optimisation): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from optimisation-math.mjs and calculus-math.mjs (tests of the same names). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs. Losses are TOTALS unless labelled as an average.
import { DATA, missesOf, totalSquare, meanSquaredLoss, descentStep, descentPath } from "./optimisation-math.mjs";
import { lineLoss, lineLossGrad, lossContour, gradLength } from "./calculus-math.mjs";
import { svg, html, fmt, drawAxes, axisNames, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage, stroke, fillOf, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { MIDDLE_VIEW, spokenSlider, drawContourMap } from "./calculus-shared.mjs";

const add = (list) => list.reduce((s, v) => s + v, 0);
const f3 = (x) => fmt(x, 3);

/** Buttons for a walk of up to `max` steps. onChange(i) gets the number of steps taken. reset() goes back to the start without moving focus. */
function walkButtons(max, onChange) {
  const button = (label) => html("button", { type: "button", class: "button-secondary button-small", text: label });
  const next = button("Take a step"), back = button("Step back"), first = button("Start again");
  let i = 0;
  const show = () => {
    onChange(i);
    // Enable first, hand keyboard focus over, then disable: a disabled button cannot keep focus.
    const focused = document.activeElement;
    for (const b of [next, back, first]) b.disabled = false;
    if (i === max && focused === next) back.focus();
    if (i === 0 && (focused === back || focused === first)) next.focus();
    next.disabled = i === max; back.disabled = first.disabled = i === 0;
  };
  const go = (to) => () => { i = to(); show(); };
  next.addEventListener("click", go(() => Math.min(max, i + 1)));
  back.addEventListener("click", go(() => Math.max(0, i - 1)));
  first.addEventListener("click", go(() => 0));
  const el = html("div", { class: "control" }, html("span", { class: "control-label", text: "Walk" }), html("div", { class: "button-row" }, next, back, first));
  return { el, reset: () => { i = 0; show(); } };
}

/* ---------- 1. Loss ---------- */
const FIRST = [1, 1], SECOND = [0, 3];   // the two friends' rules, [w, b]
const TOP = 3;                           // both sliders run from 0 to 3
function lossWidget(host) {
  const g = widgetShell({
    title: "Squares on the misses",
    narrowViewBox: MIDDLE_VIEW,
    description: "Distance runs across and the fare runs up. Two round points are the receipts: 0 km for 1 coin and 2 km for 5 coins. A blue line is the rule, with a diamond on it above or below each point. A dashed burgundy line joins each point to its diamond; that is the miss. A square is built on each miss, with its area written inside, so a miss twice as long gives a square with four times the area. The two misses, their squares, the total and the average are written below.",
  });
  let [w, b] = FIRST;
  const box = { left: 167, right: 473, top: 22, bottom: 362 }, win = { xMin: -2.5, xMax: 6.5, yMin: -0.5, yMax: 9.5, xStep: 2, yStep: 2 };
  let scale = null;
  const draw = () => {
    const c = g.canvas; c.replaceChildren();
    const s = scale = drawAxes(c, { ...win, ...box }), { sx, sy, plot } = s, misses = missesOf(DATA, w, b);
    // No ride is shorter than 0 km: the room on the left is only there for the first square.
    for (const t of c.querySelectorAll(".tick-label")) if (t.textContent === "−2") t.remove();
    DATA.forEach((p, i) => {
      const guess = w * p.x + b, side = Math.abs(misses[i]), x = i === 0 ? p.x - side : p.x, y = Math.max(guess, p.y);
      if (side === 0) return;
      svg("rect", { x: sx(x), y: sy(y), width: sx(side) - sx(0), height: sy(0) - sy(side), style: "fill:var(--accent-wash-strong);stroke:var(--c-burgundy);stroke-width:1.5" }, plot);
      svg("line", { x1: sx(p.x), y1: sy(p.y), x2: sx(p.x), y2: sy(guess), style: stroke("burgundy", 4, "stroke-dasharray:7 5") }, plot);
    });
    svg("line", { x1: sx(0), y1: sy(b), x2: sx(win.xMax), y2: sy(w * win.xMax + b), style: stroke("blue", 3) }, plot);
    // The area goes on top, in the lower right of its square: the line runs through the middle when the rule is too low.
    misses.forEach((m, i) => {
      const side = Math.abs(m), right = DATA[i].x + (i === 0 ? 0 : side), low = Math.min(DATA[i].y, DATA[i].y + m);
      if (side >= 1) text(plot, sx(right - side * 0.28), sy(low + side * 0.28) + 5, fmt(side ** 2), { "text-anchor": "middle", style: "stroke:var(--paper);stroke-width:4;paint-order:stroke" });
    });
    DATA.forEach((p, i) => {
      const cx = sx(p.x), cy = sy(w * p.x + b), r = 10;
      svg("polygon", { "data-end": i, points: `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`, style: "fill:var(--paper);stroke:var(--c-blue);stroke-width:3;cursor:ns-resize;touch-action:none" }, plot);
      svg("circle", { cx, cy: sy(p.y), r: 6, style: `${fillOf("navy")};stroke:var(--paper);stroke-width:1.5;pointer-events:none` }, plot);
    });
    axisNames(c, s, { ...win, ...box }, { x: "km", y: "coins" });
    setReadoutRows(g.readout, [
      `Misses: ${misses.map((m) => fmt(m)).join(" and ")}`,
      `Squares: ${misses.map((m) => fmt(m * m)).join(" and ")}`,
      `Total: ${fmt(lineLoss(DATA, w, b))}`,
      `Average: ${fmt(meanSquaredLoss(DATA, w, b), 3)}`,
    ]);
  };
  const forKm = spokenSlider({ label: "Each kilometre, w", min: 0, max: TOP, step: 0.5, value: w, format: (v) => fmt(v), onInput: (v) => { w = v; draw(); } });
  const forStart = spokenSlider({ label: "Getting in, b", min: 0, max: TOP, step: 0.5, value: b, format: (v) => fmt(v), onInput: (v) => { b = v; draw(); } });
  g.controls.append(forKm.el, forStart.el);
  // Dragging a diamond sets the slider that moves it: the one at 0 km is b, the one at 2 km moves w.
  let held = null;
  const move = (s, v) => {
    const next = String(Math.min(TOP, Math.max(0, Math.round(v * 2) / 2)));
    if (next !== s.input.value) { s.input.value = next; s.input.dispatchEvent(new Event("input", { bubbles: true })); }
  };
  g.canvas.addEventListener("pointerdown", (ev) => {
    const end = ev.target.dataset?.end;
    if (end === undefined) return;
    held = Number(end); g.canvas.setPointerCapture(ev.pointerId); ev.preventDefault();
  });
  g.canvas.addEventListener("pointermove", (ev) => {
    if (held === null) return;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(g.canvas.getScreenCTM().inverse());
    const coins = (scale.sy(0) - pt.y) / (scale.sy(0) - scale.sy(1)), at = DATA[held].x;
    if (at === 0) move(forStart, coins); else move(forKm, (coins - b) / at);
  });
  for (const stop of ["pointerup", "pointercancel"]) g.canvas.addEventListener(stop, () => { held = null; });
  host.append(g.root);
  draw();
}

/* ---------- 2. Gradient descent ---------- */
const LOWEST = [2, 1], STEP_SIZE = 0.05, WALK = 12;   // on the TOTAL squared miss
const totalAt = ([w, b]) => lineLoss(DATA, w, b), gradAt = ([w, b]) => lineLossGrad(DATA, w, b).map((v) => v + 0);
const PATH = descentPath(gradAt, FIRST, STEP_SIZE, WALK);
function descentWidget(host) {
  const g = widgetShell({
    title: "Downhill, one step at a time",
    narrowViewBox: MIDDLE_VIEW,
    description: "A map seen from above, with w across and b up. Oval contour lines join places with the same total squared miss, and a small ring marks the lowest point, at w = 2 and b = 1. A large point starts at w = 1 and b = 1. Every step moves it against the gradient and leaves a dot behind, joined to the next by a line. The dots get closer together as they near the ring. The step number, w and b, the total and the gradient are written below.",
  });
  const view = { xMin: 0, xMax: 3, yMin: -0.75, yMax: 2.25, xStep: 0.5, yStep: 0.5 };   // closer than on the Gradients card: the later steps are short
  const contours = [0.25, 1, 4, 9, 16].map((c) => ({ loop: lossContour(DATA, LOWEST, c), label: c === 1 || c === 4 ? fmt(c) : "" }));
  const walk = walkButtons(WALK, (i) => {
    const at = PATH[i], grad = gradAt(at);
    drawContourMap(g.canvas, { contours, arrows: [], trail: PATH.slice(0, i + 1), at, lowest: LOWEST, names: { x: "w", y: "b" }, view });
    setReadoutRows(g.readout, [`Step ${i} of ${WALK}`, `w = ${f3(at[0])}, b = ${f3(at[1])}`, `Total: ${f3(totalAt(at))}`, `Gradient (${fmt(grad[0])}, ${fmt(grad[1])})`]);
  });
  g.controls.before(html("p", { class: "muted map-legend" }, ...["Large point: where you are", "Ring: the lowest point"].map((t) => html("span", { text: t }))));
  g.controls.append(walk.el);
  host.append(g.root);
  walk.reset();
}

/* ---------- worked examples (steppers) ---------- */
const stepperData = {
  loss() {
    const [a, z] = [FIRST, SECOND].map(([w, b]) => { const m = missesOf(DATA, w, b), sq = m.map((v) => v * v); return { m, sq, total: totalSquare(m), mean: meanSquaredLoss(DATA, w, b) }; });
    const sumTex = (k) => k.m.map((v) => `${v < 0 ? `(${v})` : v}^2`).join("+");
    return [
      { title: "First friend: the misses", text: `The rule is 1 coin plus 1 for each km. At 0 km it says 1 and the receipt says 1, so the miss is ${fmt(a.m[0])}. At 2 km it says 3 and the receipt says 5, so the miss is 3 − 5 = ${fmt(a.m[1])}. The minus sign tells us the rule was too low.`, tex: `1-1=${a.m[0]},\\quad 3-5=${a.m[1]}` },
      { title: "First friend: square and add", text: `${fmt(a.m[0])} squared is ${a.sq[0]}. ${fmt(a.m[1])} squared is ${a.sq[1]}, because a minus times a minus is a plus. Add the two squares, and the total is ${a.total}.`, tex: `L_{\\text{total}}=${sumTex(a)}=${a.total}` },
      { title: "Second friend: the misses", text: `This rule says 3 coins for every ride. At 0 km that’s 3 − 1 = ${fmt(z.m[0])}, too high. At 2 km it’s 3 − 5 = ${fmt(z.m[1])}, too low.`, tex: `3-1=${z.m[0]},\\quad 3-5=${z.m[1]}` },
      { title: "Second friend: square and add", text: `Both squares are ${z.sq[0]}, so the total is ${z.sq[0]} + ${z.sq[1]} = ${z.total}. That’s ${z.total / a.total} times the first friend’s total.`, tex: `L_{\\text{total}}=${sumTex(z)}=${z.total}` },
      { title: "Turn both totals into averages", text: `There are ${DATA.length} receipts, so divide each total by ${DATA.length}. The averages are ${a.mean} and ${z.mean}. Both numbers have halved, and the first friend is still ahead.`, tex: `\\tfrac{${a.total}}{${DATA.length}}=${a.mean},\\qquad\\tfrac{${z.total}}{${DATA.length}}=${z.mean}` },
    ];
  },
  descent() {
    const [p0, p1, p2, p3] = PATH, g0 = gradAt(p0), g1 = gradAt(p1), g2 = gradAt(p2), m1 = missesOf(DATA, ...p1);
    const at = (p) => `(${f3(p[0])}, ${f3(p[1])})`, brackets = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
    const texOf = (s) => String(s).replaceAll("−", "-");
    return [
      { title: "Feel the slope at the start", text: `At w = 1, b = 1 the misses are 0 and −2, and the total is ${f3(totalAt(p0))}. The gradient of the total is (${fmt(g0[0])}, ${fmt(g0[1])}), as on the Gradients card. (The gradient of the average would be half of that.)`, tex: `\\nabla L=(${g0[0]},\\,${g0[1]})` },
      { title: "Take the first step", text: `Multiply each slope by ${STEP_SIZE} and subtract. For w: 1 − ${STEP_SIZE} × (${fmt(g0[0])}) = ${f3(p1[0])}. For b: 1 − ${STEP_SIZE} × (${fmt(g0[1])}) = ${f3(p1[1])}. Taking away a negative number adds, so both go up.`, tex: `w=1-${STEP_SIZE}\\cdot(${g0[0]})=${f3(p1[0])},\\quad b=1-${STEP_SIZE}\\cdot(${g0[1]})=${f3(p1[1])}` },
      { title: "Did it help?", text: `The line now predicts ${f3(p1[1])} at x = 0 and ${f3(2 * p1[0] + p1[1])} at x = 2, so the misses are ${f3(m1[0])} and ${f3(m1[1])}. The total is ${f3(m1[0] ** 2)} + ${f3(m1[1] ** 2)} = ${f3(totalAt(p1))}, down from ${f3(totalAt(p0))}. The first miss got a little worse, and the second got much better.`, tex: texOf(`${f3(m1[0])}^2+(${f3(m1[1])})^2=${f3(totalAt(p1))}`) },
      { title: "Feel again and take the second step", text: `The old gradient belongs to the old spot, so work out a new one from the new misses. For w it’s 2 × (${f3(m1[1])}) × 2 = ${fmt(g1[0])}. For b it’s 2 × ${f3(m1[0])} + 2 × (${f3(m1[1])}) = ${fmt(g1[1])}. Step: ${at(p2)}. The total is now about ${f3(totalAt(p2))}.`, tex: texOf(`w=${f3(p1[0])}-${STEP_SIZE}\\cdot${brackets(g1[0])}=${f3(p2[0])},\\quad b=${f3(p1[1])}-${STEP_SIZE}\\cdot${brackets(g1[1])}=${f3(p2[1])}`) },
      { title: "A third step", text: `The gradient has shrunk to (${fmt(g2[0])}, ${fmt(g2[1])}), and the step shrinks with it. We reach ${at(p3)}, with a total of about ${f3(totalAt(p3))}.`, tex: texOf(`w=${f3(p2[0])}-${STEP_SIZE}\\cdot${brackets(g2[0])}=${f3(p3[0])},\\quad b=${f3(p2[1])}-${STEP_SIZE}\\cdot${brackets(g2[1])}=${f3(p3[1])}`) },
      { title: "Look back along the path", text: `The totals run ${PATH.slice(0, 4).map((p) => f3(totalAt(p))).join(", ")}. The first step took off almost 3, the third less than 0.2. We’re closer to the lowest point, (2, 1), and the ground there is flatter.`, tex: PATH.slice(0, 4).map((p) => f3(totalAt(p))).join("\\;\\to\\;") },
    ];
  },
};

/* ---------- numbers quoted in the prose ---------- */
const calcs = {
  missA0: () => fmt(missesOf(DATA, ...FIRST)[0]),
  missA1: () => fmt(missesOf(DATA, ...FIRST)[1]),
  missB0: () => fmt(missesOf(DATA, ...SECOND)[0]),
  missB1: () => fmt(missesOf(DATA, ...SECOND)[1]),
  rawB: () => fmt(add(missesOf(DATA, ...SECOND))),
  totalA: () => fmt(lineLoss(DATA, ...FIRST)),
  totalB: () => fmt(lineLoss(DATA, ...SECOND)),
  meanA: () => fmt(meanSquaredLoss(DATA, ...FIRST)),
  meanB: () => fmt(meanSquaredLoss(DATA, ...SECOND)),
  oneBig: () => fmt(totalSquare([4])),
  fourSmall: () => fmt(totalSquare([1, 1, 1, 1])),
};
const strideOf = (i) => fmt(STEP_SIZE * gradLength(gradAt(PATH[i])));
Object.assign(calcs, {
  gw: () => fmt(gradAt(FIRST)[0]),
  gb: () => fmt(gradAt(FIRST)[1]),
  w1: () => f3(PATH[1][0]),
  b1: () => f3(PATH[1][1]),
  t1: () => f3(totalAt(PATH[1])),
  wrongWay: () => f3(totalAt(descentStep(FIRST, gradAt(FIRST).map((v) => -v), STEP_SIZE))),
  len1: () => strideOf(0),
  len2: () => strideOf(1),
  len3: () => strideOf(2),
});
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { loss: lossWidget, descent: descentWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
