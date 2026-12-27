// Module 4 (vector calculus): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from calculus-math.mjs (tests/calculus-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import {
  secantSlope, oneSidedSlopes, curves, polyValue, polyDerivative, polyText, squaredMiss, lineLossGrad, sliceInW, sliceInB,
  chainSlopes, missChain,
} from "./calculus-math.mjs";
import { denoise } from "./analytic-math.mjs";
import { fmt, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { drawCurveWithTangent, drawSlices, drawGraph, GRAPH_NARROW, spokenSlider } from "./calculus-shared.mjs";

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

/* ---------- 2. Partial derivatives ---------- */
const POINT = { x: 2, y: 5 };   // the one data point; its squared miss is both the total and the average
const SLICE_WIN = { xMin: -1.4, xMax: 6.4, yMin: -6, yMax: 38, xStep: 2, yStep: 10 };
function slicesWidget(host) {
  const w = widgetShell({
    title: "Two slices through one landscape",
    description: "Two curves side by side, both showing the squared miss. In the left one b is held still and w runs across; in the right one w is held still and b runs across. Each is a valley-shaped curve with a round point at the current w and b, and a dashed teal line with the curve’s slope at that point. Moving w slides the left point along its curve and changes the right curve. The squared miss and the two slopes are written below.",
  });
  let a = 1, b = 1;
  const slice = (coeffs) => ({ fn: (v) => polyValue(coeffs, v), slope: (v) => polyValue(polyDerivative(coeffs), v) });
  const draw = () => {
    const [gw, gb] = lineLossGrad([POINT], a, b);
    drawSlices(w.canvas, [
      { title: `b held at ${fmt(b)}`, curve: slice(sliceInW(POINT, b)), win: SLICE_WIN, x: a, names: { x: "w", y: "miss²" } },
      { title: `w held at ${fmt(a)}`, curve: slice(sliceInB(POINT, a)), win: SLICE_WIN, x: b, names: { x: "b", y: "miss²" } },
    ]);
    setReadoutRows(w.readout, [
      `Predicts ${fmt(a * POINT.x + b)}, target ${POINT.y}`,
      `Squared miss ${f4(squaredMiss(POINT, a, b))}`,
      `Slope in w: ${f4(gw)}`,
      `Slope in b: ${f4(gb)}`,
    ]);
  };
  w.controls.append(
    spokenSlider({ label: "Weight, w", min: 0, max: 3, step: 0.5, value: a, format: (v) => fmt(v), onInput: (v) => { a = v; draw(); } }).el,
    spokenSlider({ label: "Intercept, b", min: -1, max: 3, step: 0.5, value: b, format: (v) => fmt(v), onInput: (v) => { b = v; draw(); } }).el,
  );
  host.append(w.root);
  draw();
}

/* ---------- 3. Chain rule ---------- */
const CHAIN = missChain(POINT, 1), throughChain = (w) => chainSlopes(CHAIN, w).values.at(-1);
function chainWidget(host) {
  const g = widgetShell({
    title: "Follow a nudge down the chain",
    narrowViewBox: GRAPH_NARROW,
    description: "Four boxes in a column, joined by arrows pointing down: the weight w, the prediction, the miss and the squared miss. Each box shows its current value. Each arrow carries the slope of its own step, written in teal. Changing w changes the values; the first two slopes stay the same and the last one changes with the miss. The three slopes, their product and the result of a small nudge are written below.",
  });
  let a = 1;
  const draw = () => {
    const { values: v, slopes: s, product } = chainSlopes(CHAIN, a);
    drawGraph(g.canvas, {
      nodes: {
        w: { row: 0, name: "w", value: fmt(v[0]), side: "weight" },
        p: { row: 1, name: "ŷ", value: fmt(v[1]), side: "prediction" },
        e: { row: 2, name: "e", value: fmt(v[2]), side: "miss" },
        L: { row: 3, name: "L", value: fmt(v[3]), side: "squared miss" },
      },
      edges: [["w", "p"], ["p", "e"], ["e", "L"]].map(([from, to], i) => ({ from, to, label: `slope ${fmt(s[i])}` })),
    });
    setReadoutRows(g.readout, [
      `Slopes ${s.map((x) => fmt(x)).join(", ")}`,
      `Multiplied: ${fmt(product)}`,
      `Nudge 0.01 gives ${f4(secantSlope(throughChain, a, 0.01))}`,
    ]);
  };
  g.controls.append(spokenSlider({ label: "Weight, w", min: 0, max: 4, step: 0.5, value: a, format: (v) => fmt(v), onInput: (v) => { a = v; draw(); } }).el);
  host.append(g.root);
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
  slices() {
    const inW = sliceInW(POINT, 1), inB = sliceInB(POINT, 1), dW = polyDerivative(inW), dB = polyDerivative(inB);
    const t = (c, v) => texOf(polyText(c, v)).replaceAll("²", "^2");
    return [
      { title: "Write down the squared miss", text: `The line predicts w × 2 + b at x = 2, and the target is 5. So the squared miss is (2w + b − 5)². At w = 1, b = 1 it’s (3 − 5)² = ${fmt(squaredMiss(POINT, 1, 1))}.`, tex: "L=(2w+b-5)^2" },
      { title: "Hold b at 1", text: `Now b isn’t an input any more. It’s the number 1, so the bracket becomes 2w − 4. Squaring it gives ${polyText(inW, "w")}: an ordinary curve with one input, w.`, tex: `(2w-4)^2=${t(inW, "w")}` },
      { title: "Take its derivative", text: `The rules from the Derivatives card do the rest. The w² term gives 8w, the w term gives −16, and the constant gives 0. At w = 1 the slope is ${fmt(polyValue(dW, 1))}.`, tex: `\\frac{\\partial L}{\\partial w}=${t(dW, "w")}=${polyValue(dW, 1)}` },
      { title: "Start again with w held at 1", text: `This time w is the number and b is free. The bracket is b − 3, and its square is ${polyText(inB, "b")}.`, tex: `(b-3)^2=${t(inB, "b")}` },
      { title: "Take that derivative", text: `The slope is ${polyText(dB, "b")}, which is ${fmt(polyValue(dB, 1))} at b = 1.`, tex: `\\frac{\\partial L}{\\partial b}=${t(dB, "b")}=${polyValue(dB, 1)}` },
      { title: "Read the pair", text: `Both slopes are negative, so raising either input a little makes the miss smaller. The slope in w is twice the slope in b: w is multiplied by x = 2 before it reaches the prediction, so a nudge to w moves the prediction twice as far.`, tex: `\\frac{\\partial L}{\\partial w}=${polyValue(dW, 1)},\\quad\\frac{\\partial L}{\\partial b}=${polyValue(dB, 1)}` },
    ];
  },
  chain() {
    const { values: v, slopes: s, product } = chainSlopes(CHAIN, 1), q = s.map((x) => fmt(x));
    const near = (h) => f4(secantSlope(throughChain, 1, h));
    return [
      { title: "Split it into steps", text: `Start at w = 1 with b held at 1. The prediction is 2 × 1 + 1 = ${fmt(v[1])}. The miss is ${fmt(v[1])} − 5 = ${fmt(v[2])}. The squared miss is ${fmt(v[3])}. Keep all of these, because the slopes will need them.`, tex: "w\\;\\to\\;\\hat y=2w+1\\;\\to\\;e=\\hat y-5\\;\\to\\;L=e^2" },
      { title: "Slope of the first step", text: `2w + 1 is a line, so its slope is ${q[0]} wherever you stand.`, tex: `\\frac{d\\hat y}{dw}=${s[0]}` },
      { title: "Slope of the second step", text: `Taking away 5 shifts the number and doesn’t stretch it. The slope is ${q[1]}: a nudge passes straight through.`, tex: `\\frac{de}{d\\hat y}=${s[1]}` },
      { title: "Slope of the third step", text: `The slope of e² is 2e. What reaches this step is the miss, ${fmt(v[2])}, so the slope is 2 × (${fmt(v[2])}) = ${q[2]}.`, tex: `\\frac{dL}{de}=2e=${s[2]}` },
      { title: "Multiply", text: `${q[0]} × ${q[1]} × (${q[2]}) = ${fmt(product)}. It’s the slope we found on the Partial derivatives card by multiplying the square out, and this time nothing had to be multiplied out.`, tex: `\\frac{dL}{dw}=${s[0]}\\cdot ${s[1]}\\cdot(${s[2]})=${product}` },
      { title: "Check it with a nudge", text: `Raise w by 0.01, run all three steps again, and divide the change by 0.01: ${near(0.01)}. With 0.001 it’s ${near(0.001)}. The nudges are heading for ${fmt(product)}, so we can trust the product.`, tex: `\\dfrac{L(1.001)-L(1)}{0.001}=${texOf(near(0.001))}` },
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
Object.assign(calcs, {
  oneMiss: () => f4(squaredMiss(POINT, 1, 1)),
  oneMissW: () => f4(squaredMiss(POINT, 1.01, 1)),
  oneMissB: () => f4(squaredMiss(POINT, 1, 1.01)),
  nudgeW: () => f4(secantSlope((v) => squaredMiss(POINT, v, 1), 1, 0.01)),
  nudgeB: () => f4(secantSlope((v) => squaredMiss(POINT, 1, v), 1, 0.01)),
  slopeW: () => f4(lineLossGrad([POINT], 1, 1)[0]),
  slopeB: () => f4(lineLossGrad([POINT], 1, 1)[1]),
  slopeWatB0: () => f4(lineLossGrad([POINT], 1, 0)[0]),
  slopeWatB3: () => f4(lineLossGrad([POINT], 1, 3)[0]),
});
Object.assign(calcs, {
  nudgePred: () => f4(0.01 * chainSlopes(CHAIN, 1).slopes[0]),
  nudgeLossGuess: () => f4(0.01 * chainSlopes(CHAIN, 1).product),
  nudgeLossTrue: () => f4(throughChain(1.01) - throughChain(1)),
  chainSlope: () => f4(chainSlopes(CHAIN, 1).product),
  chainAt2: () => f4(chainSlopes(CHAIN, 2).product),
});
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { secant: secantWidget, slices: slicesWidget, chain: chainWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
