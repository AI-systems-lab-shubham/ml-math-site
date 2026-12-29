// Module 6 (optimisation): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from optimisation-math.mjs and calculus-math.mjs (tests of the same names). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs. Losses are TOTALS unless labelled as an average.
import { DATA, missesOf, totalSquare, meanSquaredLoss } from "./optimisation-math.mjs";
import { lineLoss } from "./calculus-math.mjs";
import { svg, fmt, drawAxes, axisNames, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage, stroke, fillOf, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { MIDDLE_VIEW, spokenSlider } from "./calculus-shared.mjs";

const add = (list) => list.reduce((s, v) => s + v, 0);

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
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { loss: lossWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
