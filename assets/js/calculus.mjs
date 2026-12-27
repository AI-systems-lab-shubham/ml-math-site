// Module 4 (vector calculus): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from calculus-math.mjs (tests/calculus-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import { secantSlope, oneSidedSlopes, curves, polyValue, polyDerivative, polyText } from "./calculus-math.mjs";
import { denoise } from "./analytic-math.mjs";
import { fmt, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { drawCurveWithTangent, spokenSlider } from "./calculus-shared.mjs";

const f4 = (x) => fmt(x, 4);

/* ---------- 1. Derivatives ---------- */
const FLAT_WIN = { xMin: -4, xMax: 4, yMin: -8, yMax: 8, xStep: 1, yStep: 2 };
const WINDOWS = { square: { xMin: -4.4, xMax: 4.4, yMin: -4, yMax: 18, xStep: 1, yStep: 4 }, doublePlusOne: FLAT_WIN, absolute: FLAT_WIN };
function secantWidget(host) {
  const w = widgetShell({
    title: "Slide the second point in",
    description: "A curve with a round point on it and a diamond a short step away. The step across is drawn in ochre and the rise in burgundy. A solid blue line runs through the two points; its slope is the average slope. A dashed teal line shows the slope the curve has at the round point itself. As the step shrinks, the blue line turns until it lies on the teal one. At the corner of |x| there is no teal line. The step, the rise, the average slope and the number it settles on are written below.",
  });
  let name = "square", x = 3, h = 1;   // the first average slope in the text
  const draw = () => {
    const c = curves[name], avg = secantSlope(c.fn, x, h), own = c.slope(x);
    drawCurveWithTangent(w.canvas, { curve: c, win: WINDOWS[name], x, h, names: { x: "x", y: c.label } });
    // Four rows, each short enough for one line on the narrowest phone, so the readout never changes height.
    setReadoutRows(w.readout, [
      `From x = ${fmt(x)} to ${fmt(x + h)}`,
      `Rise ${f4(c.fn(x + h) - c.fn(x))}, run ${fmt(h)}`,
      avg === null ? "0 ÷ 0 has no answer" : `Average slope ${f4(avg)}`,
      own === null ? "Two sides disagree" : `Settles on ${f4(own)}`,
    ]);
  };
  w.controls.append(
    spokenSlider({ label: "Step to the second point", min: -1, max: 1, step: 0.01, value: h, format: (v) => fmt(v), onInput: (v) => { h = v; draw(); } }).el,
    spokenSlider({ label: "Point, x", min: -3, max: 3, step: 1, value: x, format: (v) => fmt(v), onInput: (v) => { x = v; draw(); } }).el,
    radios({ legend: "Curve", name: "secant-curve", value: name, onChange: (v) => { name = v; draw(); },
      options: Object.entries(curves).map(([value, c]) => ({ value, label: c.label })) }),
  );
  host.append(w.root);
  draw();
}

/* ---------- worked examples (steppers) ---------- */
const sq = curves.square.fn;
const at3 = (h) => {
  const x2 = denoise(3 + h), y2 = denoise(sq(x2)), rise = denoise(y2 - sq(3));
  return { x2: f4(x2), y2: f4(y2), rise: f4(rise), h: f4(h), slope: f4(secantSlope(sq, 3, h)) };
};
const texOf = (s) => String(s).replaceAll("−", "-");
const stepTex = (s) => texOf(`\\dfrac{${s.y2}-9}{${s.x2}-3}=\\dfrac{${s.rise}}{${s.h}}=${s.slope}`);
const stepperData = {
  secant() {
    const a = at3(1), b = at3(0.5), c = at3(0.1), d = at3(0.01), l = at3(-0.1), m = at3(-0.01);
    return [
      { title: "Pick the point", text: `The function is f(x) = x² and we want its slope at x = 3. The height there is 3² = ${sq(3)}. That's the height, not the slope: one point gives us no rise and no run yet.`, tex: `f(3)=${sq(3)}` },
      { title: "Take a step of 1", text: `So we borrow a second point, at x = ${a.x2}, where the height is ${a.y2}. The rise is ${a.y2} − 9 = ${a.rise} and the run is ${a.h}, so the average slope is ${a.slope}.`, tex: stepTex(a) },
      { title: "Halve the step", text: `The curve bends within that step, so ${a.slope} is only an average. A shorter step leaves less room for bending. At x = ${b.x2} the height is ${b.y2}, and the average slope drops to ${b.slope}.`, tex: stepTex(b) },
      { title: "Keep shrinking", text: `A step of ${c.h} gives ${c.slope}. A step of ${d.h} gives ${d.slope}. The changes are getting smaller, and the numbers are closing in on something.`, tex: stepTex(d) },
      { title: "Come from the other side", text: `Now step to the left, because the answer shouldn't depend on which way we walk. A step of ${l.h} gives ${l.slope}, and ${m.h} gives ${m.slope}. These climb towards the same place.`, tex: stepTex(m) },
      { title: "Read off the limit", text: `From the right the slopes come down to 6, and from the left they climb to 6. So the derivative of x² at x = 3 is ${curves.square.slope(3)}: at that point, the output is rising 6 times as fast as the input.`, tex: `f'(3)=${curves.square.slope(3)}` },
    ];
  },
};

/* ---------- numbers quoted in the prose ---------- */
const missCurve = [25, -10, 1];            // (p − 5)² written out, constant first
const forecast = (h) => sq(3) + curves.square.slope(3) * h;
const calcs = {
  avg1: () => at3(1).slope,
  avg05: () => at3(0.5).slope,
  avg01: () => at3(0.1).slope,
  avg001: () => at3(0.01).slope,
  avg0001: () => f4(secantSlope(sq, 3, 0.001)),
  height3: () => f4(sq(3)),
  slope3: () => f4(curves.square.slope(3)),
  slopeNeg2: () => f4(curves.square.slope(-2)),
  slope0: () => f4(curves.square.slope(0)),
  cornerRight: () => f4(oneSidedSlopes(Math.abs, 0, 0.01).right),
  cornerLeft: () => f4(oneSidedSlopes(Math.abs, 0, 0.01).left),
  nearGuess: () => f4(forecast(0.1)),
  nearTrue: () => f4(sq(3.1)),
  farGuess: () => f4(forecast(2)),
  farTrue: () => f4(sq(5)),
  rulesFn: () => polyText([2, 5, 3]),
  rulesSlope: () => polyText(polyDerivative([2, 5, 3])),
  miss3: () => f4(polyValue(missCurve, 3)),
  missSlope3: () => f4(polyValue(polyDerivative(missCurve), 3)),
};
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { secant: secantWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
