// Drawings shared by the calculus cards. The numbers come from calculus-math.mjs.
import { svg, drawAxes, axisNames, slider } from "./widgets.mjs";
import { stroke, fillOf, text } from "./linalg-shared.mjs";
import { secantSlope } from "./calculus-math.mjs";

const line = (plot, { sx, sy }, win, [x0, y0], slope, style) =>
  svg("line", { x1: sx(win.xMin), y1: sy(y0 + slope * (win.xMin - x0)), x2: sx(win.xMax), y2: sy(y0 + slope * (win.xMax - x0)), style }, plot);

/**
 * A curve, a fixed point on it and a second point a step h away: the run and rise between them, the straight line through both
 * (solid), and the line with the curve's own slope at the point (dashed), which is left out where there is no derivative.
 * Returns the scales and the clipped plot, to draw more on it. A step h of 0 draws the point and the dashed line only. curve: { fn, slope(x) or null }. `clear: false` adds to what is drawn.
 */
export function drawCurveWithTangent(canvas, { curve, win, x, h, names, clear = true }) {
  if (clear) canvas.replaceChildren();
  const s = drawAxes(canvas, win), { sx, sy, plot } = s;
  const y = curve.fn(x), x2 = x + h, y2 = curve.fn(x2);
  const N = 160, pts = Array.from({ length: N + 1 }, (_, i) => win.xMin + ((win.xMax - win.xMin) * i) / N);
  svg("polyline", { points: pts.map((v) => `${sx(v)},${sy(curve.fn(v))}`).join(" "), style: stroke("navy", 3) }, plot);
  const own = curve.slope(x);
  if (own !== null) line(plot, s, win, [x, y], own, stroke("teal", 2.5, "stroke-dasharray:9 7"));
  const avg = secantSlope(curve.fn, x, h);
  if (avg !== null) {
    line(plot, s, win, [x, y], avg, stroke("blue", 2.5));
    svg("line", { x1: sx(x), y1: sy(y), x2: sx(x2), y2: sy(y), style: stroke("ochre", 3.5) }, plot);
    svg("line", { x1: sx(x2), y1: sy(y), x2: sx(x2), y2: sy(y2), style: stroke("burgundy", 3.5) }, plot);
    const r = 7, cx = sx(x2), cy = sy(y2);
    svg("polygon", { points: `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`, style: "fill:var(--paper);stroke:var(--c-blue);stroke-width:2.5" }, plot);
  }
  svg("circle", { cx: sx(x), cy: sy(y), r: 6.5, style: `${fillOf("navy")};stroke:var(--paper);stroke-width:2` }, plot);
  axisNames(canvas, s, win, names);
  return s;
}

/** A slider whose value is spoken with its real minus sign, the way it is shown. */
export function spokenSlider(options) {
  const s = slider({ ...options, onInput: (v) => { say(); options.onInput(v); } });
  const say = () => s.input.setAttribute("aria-valuetext", (options.format ?? String)(Number(s.input.value)));
  say();
  return s;
}

/** Two curves side by side, or one above the other when `stacked`, each with its point and the dashed line of its own slope there. panels: [{ title, curve, win, x, names }]. */
export function drawSlices(canvas, panels, stacked = false) {
  canvas.replaceChildren();
  panels.forEach((p, i) => {
    const box = stacked ? { left: 48, right: 432, top: 34 + 230 * i, bottom: 200 + 230 * i } : { left: i === 0 ? 48 : 368, right: i === 0 ? 296 : 616, top: 80, bottom: 364 };
    drawCurveWithTangent(canvas, { ...p, win: { ...p.win, ...box }, h: 0, clear: false });
    text(canvas, (box.left + box.right) / 2, stacked ? 22 + 230 * i : 28, p.title, { "text-anchor": "middle" });
  });
}
/** The view of two stacked slices, each across the full width. widgetShell shows it while the drawing is narrower than SLICES_STACK_BELOW
 *  (its own limit for narrow views); site.css gives the drawing the matching shape at the same width. */
export const SLICES_STACKED = "0 0 448 460", SLICES_STACK_BELOW = 480;

/** What a phone shows of a drawing that uses only its middle, so the text stays readable; a computation graph gets some air above and below. */
export const MIDDLE_VIEW = "96 0 448 400", GRAPH_VIEW = "0 -12 640 424", GRAPH_NARROW = "96 -12 448 424";
const ROWS = [32, 142, 252, 362], COLS = { left: 174, mid: 320, right: 466 }, HALF_W = 52, HALF_H = 29;
/**
 * A computation graph, top to bottom. nodes: { id: { row 0-3, col, name, value, on, slope, side } }; `value` null draws an empty box,
 * `on` marks the box being worked on, `slope` is written below the box in teal, `side` is a word to its right.
 * edges: [{ from, to, label }]: straight down, or sideways into the middle column; `label` is written beside a downward arrow.
 */
export function drawGraph(canvas, { nodes, edges }) {
  canvas.replaceChildren();
  const at = (id) => ({ x: COLS[nodes[id].col ?? "mid"], y: ROWS[nodes[id].row] });
  for (const e of edges) {
    const a = at(e.from), b = at(e.to), down = a.x === b.x, s = Math.sign(b.x - a.x);
    const [x1, y1, x2, y2] = down ? [a.x, a.y + HALF_H, b.x, b.y - HALF_H - 2] : [a.x + s * HALF_W, a.y, b.x - s * (HALF_W + 2), b.y];
    svg("line", { x1, y1, x2: x2 - s * 8, y2: down ? y2 - 8 : y2, style: stroke("navy", 2) }, canvas);
    svg("polygon", { points: down ? `${x2},${y2} ${x2 - 6},${y2 - 11} ${x2 + 6},${y2 - 11}` : `${x2},${y2} ${x2 - s * 11},${y2 - 6} ${x2 - s * 11},${y2 + 6}`, style: fillOf("navy") }, canvas);
    if (e.label) text(canvas, x1 + 14, (y1 + y2) / 2 + 6, e.label, { style: "fill:var(--c-teal)" });
  }
  for (const [id, n] of Object.entries(nodes)) {
    const { x, y } = at(id);
    svg("rect", { x: x - HALF_W, y: y - HALF_H, width: 2 * HALF_W, height: 2 * HALF_H, rx: 8, style: `fill:var(--paper);stroke:var(--c-${n.on ? "burgundy" : "navy"});stroke-width:${n.on ? 4 : 1.5}` }, canvas);
    text(canvas, x, y - 6, n.name, { "text-anchor": "middle" });
    if (n.value != null) text(canvas, x, y + 20, n.value, { "text-anchor": "middle", style: "font-weight:400" });
    if (n.side) text(canvas, x + HALF_W + 10, y + 6, n.side, { style: "fill:var(--muted);font-weight:400" });
    // A side box's slope sits higher than the middle one's: on a phone the two are wide enough to meet.
    const aside = n.col && n.col !== "mid";
    if (n.slope != null) text(canvas, aside ? x : x + 14, y + HALF_H + (aside ? 20 : 44), `slope ${n.slope}`, { "text-anchor": aside ? "middle" : "start", style: "fill:var(--c-teal)" });
  }
}

/** An arrow between two points in drawing units. */
function drawnArrow(parent, [x0, y0], [x1, y1], color, width, dash = "") {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1) return;
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len, head = 14, bx = x1 - ux * head, by = y1 - uy * head;
  svg("line", { x1: x0, y1: y0, x2: bx, y2: by, style: stroke(color, width, dash && `stroke-dasharray:${dash}`) }, parent);
  svg("polygon", { points: `${x1},${y1} ${bx - uy * 6.5},${by + ux * 6.5} ${bx + uy * 6.5},${by - ux * 6.5}`, style: fillOf(color) }, parent);
}
/**
 * A contour map with one scale on both axes, so right angles look right. contours: [{ loop: [[x, y], ...], label, strong }];
 * arrows: [{ from, to, color, width, dash }] in data units; `at` is the point you stand on, `lowest` gets a small ring.
 * trail (optional): the places visited so far, joined by a line with a small dot at each. view (optional): a closer window than the usual one.
 */
export function drawContourMap(canvas, { contours, arrows, at, lowest, names, trail = [], view = {} }) {
  canvas.replaceChildren();
  const win = { xMin: -1.5, xMax: 4.5, yMin: -2, yMax: 4, left: 152, right: 488, top: 24, bottom: 360, ...view };
  const s = drawAxes(canvas, win), { sx, sy, plot } = s, pt = ([x, y]) => [sx(x), sy(y)];
  for (const c of contours) svg("polyline", { points: c.loop.map((p) => pt(p).join(",")).join(" "), style: stroke(c.strong ? "navy" : "blue", c.strong ? 3 : 1.5) }, plot);
  for (const c of contours.filter((k) => k.label)) {
    const low = c.loop.reduce((m, p) => (p[0] > lowest[0] - 0.05 && p[0] < lowest[0] + 0.05 && p[1] < m[1] ? p : m), lowest);
    text(canvas, sx(lowest[0]), sy(low[1]) + 5, c.label, { "text-anchor": "middle", style: "fill:var(--c-blue);stroke:var(--paper);stroke-width:6;paint-order:stroke" });
  }
  svg("circle", { cx: sx(lowest[0]), cy: sy(lowest[1]), r: 5, style: `${stroke("ochre", 2.5)}` }, plot);
  if (trail.length > 1) svg("polyline", { points: trail.map((p) => pt(p).join(",")).join(" "), style: stroke("burgundy", 2.5) }, plot);
  for (const [cx, cy] of trail.map(pt)) svg("circle", { cx, cy, r: 4, style: fillOf("burgundy") }, plot);
  for (const a of arrows) drawnArrow(plot, pt(a.from), pt(a.to), a.color, a.width ?? 3.5, a.dash);
  svg("circle", { cx: sx(at[0]), cy: sy(at[1]), r: 6.5, style: `${fillOf("navy")};stroke:var(--paper);stroke-width:2` }, plot);
  axisNames(canvas, s, win, names);
  // Contour lines can pass behind the two names just added: a halo keeps them readable.
  for (const t of [...canvas.children].slice(-2)) t.setAttribute("style", "stroke:var(--paper);stroke-width:6;paint-order:stroke");
}

/** Probability bars from 0 to 1, one per option, inside MIDDLE_VIEW: the value above each bar and the option's name below. items: [{ name, p, label, mark }]; `mark` (optional) is a second probability, drawn as a dashed frame around the bar. */
export function drawProbabilityBars(canvas, items) {
  canvas.replaceChildren();
  const left = 150, right = 534, floor = 346, top = 46, y = (p) => floor - (floor - top) * p, step = (right - left) / items.length;
  for (const p of [0, 0.5, 1]) {
    svg("line", { class: p === 0 ? "axis" : "grid", x1: left, x2: right, y1: y(p), y2: y(p) }, canvas);
    text(canvas, left - 8, y(p) + 5, String(p), { class: "tick-label", "text-anchor": "end" });
  }
  items.forEach(({ name, p, label, mark }, i) => {
    const mid = left + step * (i + 0.5);
    svg("rect", { x: mid - 32, y: y(p), width: 64, height: floor - y(p), style: fillOf("teal") }, canvas);
    // The frame has a light casing, so its dashes stay visible where they cross the bar.
    if (mark != null) for (const style of ["stroke:var(--paper);stroke-width:7;fill:none", stroke("ochre", 3, "stroke-dasharray:8 5")]) svg("rect", { x: mid - 40, y: y(mark), width: 80, height: floor - y(mark), style }, canvas);
    const under = mark > p && mark - p < 0.1 ? mark : p;   // a frame close above the bar would run through the number: write it above the frame
    text(canvas, mid, y(under) - 9, label, { "text-anchor": "middle", style: "stroke:var(--paper);stroke-width:6;paint-order:stroke" });
    text(canvas, mid, floor + 28, name, { "text-anchor": "middle" });
  });
}
