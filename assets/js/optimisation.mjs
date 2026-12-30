// Module 6 (optimisation): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from optimisation-math.mjs and calculus-math.mjs (tests of the same names). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs. Losses are TOTALS unless labelled as an average.
import { DATA, missesOf, totalSquare, meanSquaredLoss, descentStep, descentPath, slice } from "./optimisation-math.mjs";
import { lineLoss, lineLossGrad, lossContour, gradLength } from "./calculus-math.mjs";
import { svg, html, fmt, drawAxes, axisNames, widgetShell, setReadoutRows, radios } from "./widgets.mjs";
import { bootPage, stroke, fillOf, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { MIDDLE_VIEW, spokenSlider, drawContourMap, drawCurveWithTangent, SLICES_STACK_BELOW } from "./calculus-shared.mjs";

const add = (list) => list.reduce((s, v) => s + v, 0);
const f3 = (x) => fmt(x, 3);

/** Buttons for a walk of up to `max` steps, with labels short enough for one row on a phone; the group is named, because the worked example has a Back button too. onChange(i) gets the number of steps taken. reset() goes back to the start without moving focus. */
function walkButtons(max, onChange) {
  const button = (label) => html("button", { type: "button", class: "button-secondary button-small", text: label });
  const next = button("Step"), back = button("Back"), first = button("Restart");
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
  const el = html("div", { class: "control", role: "group", "aria-label": "Walk" }, html("span", { class: "control-label", "aria-hidden": "true", text: "Walk" }), html("div", { class: "button-row" }, next, back, first));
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
  const contours = [0.25, 1, 4, 12, 20].map((c) => ({ loop: lossContour(DATA, LOWEST, c), label: c === 1 || c === 4 ? fmt(c) : "" }));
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

/* ---------- 3. Learning rate ---------- */
const RATE_STACKED = "0 0 448 600";   // site.css gives the drawing the same shape
const RATES = [0.01, 0.1, 0.25, 0.3], RATE_STEPS = 8;   // on the TOTAL squared miss, b held at 1, from w = 1
const rateWalk = (rate) => descentPath(([w]) => [slice.slope(w)], [FIRST[0]], rate, RATE_STEPS).map(([w]) => w);
const told = (x) => `${Math.abs(x - Number(x.toFixed(3))) < 1e-9 ? "=" : "≈"} ${f3(x)}`;   // a rounded value never reads as an exact one
const RATE_WALKS = new Map(RATES.map((r) => [r, rateWalk(r)]));
function rateWidget(host) {
  const g = widgetShell({
    title: "Four rates, one valley",
    narrowViewBox: RATE_STACKED,
    description: "Two drawings, side by side on a wide screen and one above the other on a narrow one. The first is a valley-shaped curve, the total squared miss for each w, with its lowest point at w = 2. A large point starts at w = 1, with a dashed teal line showing the slope there; every step leaves a small dot, joined to the next by a line. The second drawing is a chart of the total after each step. Small rates move down one side, larger ones jump across the valley, and the largest climbs out of it. The step number, w, the total and the distance to 2 are written below.",
  });
  let rate = 0.1, i = 0, stacked = false;
  const dots = (s, pts) => {
    if (pts.length > 1) svg("polyline", { points: pts.map(([x, y]) => `${s.sx(x)},${s.sy(y)}`).join(" "), style: stroke("burgundy", 2.5) }, s.plot);
    pts.forEach(([x, y], k) => svg("circle", { cx: s.sx(x), cy: s.sy(y), r: k === pts.length - 1 ? 6.5 : 4, style: k === pts.length - 1 ? `${fillOf("navy")};stroke:var(--paper);stroke-width:2` : fillOf("burgundy") }, s.plot));
  };
  const draw = () => {
    const c = g.canvas, ws = RATE_WALKS.get(rate).slice(0, i + 1), w = ws.at(-1);
    c.replaceChildren();
    const boxes = stacked ? [{ left: 48, right: 432, top: 44, bottom: 258 }, { left: 48, right: 432, top: 354, bottom: 568 }] : [{ left: 48, right: 296, top: 80, bottom: 364 }, { left: 368, right: 616, top: 80, bottom: 364 }];
    ["Total for each w", "Total after each step"].forEach((t, k) => text(c, (boxes[k].left + boxes[k].right) / 2, stacked ? boxes[k].top - 18 : 28, t, { "text-anchor": "middle" }));
    const tall = { yMin: -2, yMax: 20, yStep: 5 };
    dots(drawCurveWithTangent(c, { curve: slice.fn(w) > tall.yMax ? { ...slice, slope: () => null } : slice, win: { xMin: -1, xMax: 5, xStep: 1, ...tall, ...boxes[0] }, x: w, h: 0, names: { x: "w", y: "total" }, clear: false }), ws.map((v) => [v, slice.fn(v)]));
    const win = { xMin: -0.8, xMax: 8.8, xStep: 2, ...tall, ...boxes[1] }, s = drawAxes(c, win);
    dots(s, ws.map((v, k) => [k, slice.fn(v)]));
    axisNames(c, s, win, { x: "step", y: "total" });
    setReadoutRows(g.readout, [`Step ${i} of ${RATE_STEPS}`, `w ${told(w)}`, `Total ${told(slice.fn(w))}`, `Distance to 2 ${told(Math.abs(w - slice.lowest))}`]);
  };
  const walk = walkButtons(RATE_STEPS, (k) => { i = k; draw(); });
  g.controls.append(walk.el, radios({ legend: "Learning rate", name: "learning-rate", options: RATES.map((r) => ({ value: String(r), label: String(r) })), value: String(rate), columns: 2, onChange: (v) => { rate = Number(v); walk.reset(); } }));
  host.append(g.root);
  const isNarrow = () => g.figure.clientWidth > 0 && g.figure.clientWidth < SLICES_STACK_BELOW;
  stacked = isNarrow();
  walk.reset();
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => { if (isNarrow() !== stacked) { stacked = !stacked; draw(); } }).observe(g.figure);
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
      { title: "Take the first step", text: `Multiply each slope by ${STEP_SIZE} and subtract. For w: 1 − ${STEP_SIZE} × (${fmt(g0[0])}) = ${f3(p1[0])}. For b: 1 − ${STEP_SIZE} × (${fmt(g0[1])}) = ${f3(p1[1])}. Taking away a negative number adds, so both go up.`, tex: `\\begin{gathered}w=1-${STEP_SIZE}\\cdot(${g0[0]})=${f3(p1[0])}\\\\ b=1-${STEP_SIZE}\\cdot(${g0[1]})=${f3(p1[1])}\\end{gathered}` },
      { title: "Did it help?", text: `The line now predicts ${f3(p1[1])} at x = 0 and ${f3(2 * p1[0] + p1[1])} at x = 2, so the misses are ${f3(m1[0])} and ${f3(m1[1])}. The total is ${f3(m1[0] ** 2)} + ${f3(m1[1] ** 2)} = ${f3(totalAt(p1))}, down from ${f3(totalAt(p0))}. The first miss got a little worse, and the second got much better.`, tex: texOf(`${f3(m1[0])}^2+(${f3(m1[1])})^2=${f3(totalAt(p1))}`) },
      { title: "Feel again and take the second step", text: `The old gradient belongs to the old spot, so work out a new one from the new misses. For w it’s 2 × (${f3(m1[1])}) × 2 = ${fmt(g1[0])}. For b it’s 2 × ${f3(m1[0])} + 2 × (${f3(m1[1])}) = ${fmt(g1[1])}. Step: ${at(p2)}. The total is now about ${f3(totalAt(p2))}.`, tex: texOf(`\\begin{gathered}w=${f3(p1[0])}-${STEP_SIZE}\\cdot${brackets(g1[0])}=${f3(p2[0])}\\\\ b=${f3(p1[1])}-${STEP_SIZE}\\cdot${brackets(g1[1])}=${f3(p2[1])}\\end{gathered}`) },
      { title: "A third step", text: `The gradient has shrunk to (${fmt(g2[0])}, ${fmt(g2[1])}), and the step shrinks with it. We reach ${at(p3)}, with a total of about ${f3(totalAt(p3))}.`, tex: texOf(`\\begin{gathered}w=${f3(p2[0])}-${STEP_SIZE}\\cdot${brackets(g2[0])}=${f3(p3[0])}\\\\ b=${f3(p2[1])}-${STEP_SIZE}\\cdot${brackets(g2[1])}=${f3(p3[1])}\\end{gathered}`) },
      { title: "Look back along the path", text: `The totals run ${PATH.slice(0, 4).map((p) => f3(totalAt(p))).join(", ")}. The first step took off almost 3, the third less than 0.2. We’re closer to the lowest point, (2, 1), and the ground there is flatter.`, tex: PATH.slice(0, 4).map((p) => f3(totalAt(p))).join("\\;\\to\\;") },
    ];
  },
  rate() {
    const [a, b, c, d] = RATES.map((r) => RATE_WALKS.get(r)), T = (w) => f3(slice.fn(w)), S0 = slice.slope(1);
    const line = (r, ws) => `1\\to ${f3(ws[1])}\\to ${f3(ws[2])}`.replaceAll("−", "-");
    return [
      { title: "The slope at the start", text: `At w = 1 the slope is 8 × (1 − 2) = ${fmt(S0)}, and the total is 4 × (1 − 2)² = ${T(1)}. All four walks begin here.`, tex: `8(1-2)=${S0}` },
      { title: "Rate 0.01: it crawls", text: `The step is 0.01 × 8 = 0.08, so w = ${f3(a[1])}. There the slope is ${fmt(slice.slope(a[1]))}, and the second step takes us to about ${fmt(a[2])}. After two steps the total has only come down from 4 to about ${fmt(slice.fn(a[2]))}.`, tex: `1\\to ${f3(a[1])}\\to ${fmt(a[2])}` },
      { title: "Rate 0.1: it settles", text: `Now the step is 0.8, so w = ${f3(b[1])}. The slope has shrunk to ${fmt(slice.slope(b[1]))}, so the next step is only 0.16, and w = ${f3(b[2])}. The total is about ${T(b[2])}.`, tex: line(0.1, b) },
      { title: "Rate 0.25: it bounces for ever", text: `The step is 2, so we land on ${f3(c[1])}, as far to the right of the bottom as we were to the left. The slope there is +${fmt(slice.slope(c[1]))}, the same steepness the other way, and the next step brings us back to ${f3(c[2])}. The total is 4 every time.`, tex: `${line(0.25, c)}\\to\\cdots` },
      { title: "Rate 0.3: it blows up", text: `The step is 2.4, so w = ${f3(d[1])}. That’s further from 2 than we were, and the slope is steeper: ${fmt(slice.slope(d[1]))}. The next step is 3.36 long and ends at ${f3(d[2])}. The totals are 4, ${T(d[1])} and about ${fmt(slice.fn(d[2]))}.`, tex: line(0.3, d) },
      { title: "Compare", text: `After two steps the totals are about ${fmt(slice.fn(a[2]))}, ${T(b[2])}, ${T(c[2])} and ${fmt(slice.fn(d[2]))}. Same start, same slope, same rule. Of these four rates, 0.1 is the one to pick.`, tex: [a, b, c, d].map((ws) => fmt(slice.fn(ws[2]), ws === b ? 3 : 2)).join(",\\;") },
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
Object.assign(calcs, {
  lrSlope: () => fmt(slice.slope(1)),
  lrB1: () => f3(RATE_WALKS.get(0.1)[1]),
  lrB1t: () => f3(slice.fn(RATE_WALKS.get(0.1)[1])),
  lrD1: () => f3(RATE_WALKS.get(0.3)[1]),
  lrD1t: () => f3(slice.fn(RATE_WALKS.get(0.3)[1])),
  ...Object.fromEntries(["facA", "facB", "facC", "facD"].map((k, i) => [k, () => fmt(1 - slice.bend * RATES[i])])),
});
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { loss: lossWidget, descent: descentWidget, rate: rateWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
