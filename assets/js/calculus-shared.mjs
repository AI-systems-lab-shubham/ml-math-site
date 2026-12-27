// Drawings shared by the calculus cards. The numbers come from calculus-math.mjs.
import { svg, drawAxes, axisNames, slider } from "./widgets.mjs";
import { stroke, fillOf } from "./linalg-shared.mjs";
import { secantSlope } from "./calculus-math.mjs";

const line = (plot, { sx, sy }, win, [x0, y0], slope, style) =>
  svg("line", { x1: sx(win.xMin), y1: sy(y0 + slope * (win.xMin - x0)), x2: sx(win.xMax), y2: sy(y0 + slope * (win.xMax - x0)), style }, plot);

/**
 * A curve, a fixed point on it and a second point a step h away: the run and rise between them, the straight line through both
 * (solid), and the line with the curve's own slope at the point (dashed), which is left out where there is no derivative.
 * curve: { fn, slope(x) or null }.
 */
export function drawCurveWithTangent(canvas, { curve, win, x, h, names }) {
  canvas.replaceChildren();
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
}

/** A slider whose value is spoken with its real minus sign, the way it is shown. */
export function spokenSlider(options) {
  const s = slider({ ...options, onInput: (v) => { say(); options.onInput(v); } });
  const say = () => s.input.setAttribute("aria-valuetext", (options.format ?? String)(Number(s.input.value)));
  say();
  return s;
}
