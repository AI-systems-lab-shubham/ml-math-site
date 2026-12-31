// Module 10 (the capstone): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from network-math.mjs (tests/network-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import { NET, INPUT, TARGETS, networkForward, pathSlopes, linesFrom, nudgeSlope, pathCount, arrowCount, neuron, reluSlope, bentSum } from "./network-math.mjs";
import { svg, html, fmt, radios, widgetShell, setReadoutRows, drawAxes } from "./widgets.mjs";
import { bootPage, stroke, fillOf, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { GRAPH_VIEW, GRAPH_NARROW, spokenSlider } from "./calculus-shared.mjs";

const f4 = (x) => fmt(x, 4);
const br = (x) => (x < 0 ? `(${fmt(x)})` : fmt(x));   // a negative number inside a product
const texOf = (s) => String(s).replaceAll("−", "-");

/**
 * Boxes joined by arrows that may branch and meet again. nodes: { id: { x, y, name, value } } in drawing units;
 * edges: [{ from, to, label, lit }]: a lit arrow is thick and solid, the others are thin and dashed. The label stands on the outer side of a slanted arrow.
 */
const HALF_W = 52, HALF_H = 29;
function drawBranches(canvas, { nodes, edges }) {
  canvas.replaceChildren();
  for (const e of edges) {
    const a = nodes[e.from], b = nodes[e.to], x1 = a.x, y1 = a.y + HALF_H, x2 = b.x, y2 = b.y - HALF_H - 3;
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, bx = x2 - ux * 13, by = y2 - uy * 13, color = e.lit ? "burgundy" : "navy";
    svg("line", { x1, y1, x2: bx, y2: by, style: stroke(color, e.lit ? 4 : 1.5, e.lit ? "" : "stroke-dasharray:5 5") }, canvas);
    svg("polygon", { points: `${x2},${y2} ${bx - uy * 7},${by + ux * 7} ${bx + uy * 7},${by - ux * 7}`, style: fillOf(color) }, canvas);
    // Outward, and away from the middle row, so that a slanted arrow does not run through its label on a phone.
    const left = Math.min(a.x, b.x) < 320, spreads = Math.abs(b.x - 320) > Math.abs(a.x - 320);
    text(canvas, (x1 + x2) / 2 + (left ? -24 : 24), (y1 + y2) / 2 + (spreads ? -4 : 18), e.label, { "text-anchor": left ? "end" : "start", style: `fill:var(--c-teal);font-weight:${e.lit ? 600 : 400}` });
  }
  for (const n of Object.values(nodes)) {
    svg("rect", { x: n.x - HALF_W, y: n.y - HALF_H, width: 2 * HALF_W, height: 2 * HALF_H, rx: 8, style: "fill:var(--paper);stroke:var(--c-navy);stroke-width:1.5" }, canvas);
    text(canvas, n.x, n.y - 6, n.name, { "text-anchor": "middle" });
    text(canvas, n.x, n.y + 20, n.value, { "text-anchor": "middle", style: "font-weight:400" });
  }
}

/* ---------- 1. Slopes over several paths ---------- */
const MIDDLE = networkForward(NET, INPUT).h;                         // h₁ = 2, h₂ = 1
const FROM_H1 = linesFrom(NET, INPUT, 0), FROM_H2 = linesFrom(NET, INPUT, 1);
const atH1 = (x = MIDDLE[0]) => pathSlopes(FROM_H1, TARGETS, x), atH2 = (x = MIDDLE[1]) => pathSlopes(FROM_H2, TARGETS, x);
const LIT = { school: [0], town: [1], both: [0, 1] };
function branchWidget(host) {
  const g = widgetShell({
    title: "Light up the paths",
    viewBox: GRAPH_VIEW, narrowViewBox: GRAPH_NARROW,
    description: "Four boxes in a diamond, joined by arrows pointing down. The number h₁ is at the top. One arrow leads from it to the school score on the left, another to the town score on the right, and from each score an arrow leads to the loss L at the bottom. Each box shows its current value, and each arrow carries the slope of its own step. The arrows of the path you choose are thick and solid; the others are thin and dashed. What the chosen paths add up to, and the slope from a real nudge, are written below.",
  });
  let h1 = MIDDLE[0], follow = "school";
  const draw = () => {
    const { paths: [school, town], loss } = atH1(h1), lit = LIT[follow], on = (i) => lit.includes(i), p = [school, town].map((v) => v.product);
    drawBranches(g.canvas, {
      nodes: {
        h: { x: 320, y: 32, name: "h₁", value: fmt(h1) },
        school: { x: 178, y: 197, name: "school", value: fmt(school.score) },
        town: { x: 462, y: 197, name: "town", value: fmt(town.score) },
        L: { x: 320, y: 362, name: "L", value: fmt(loss) },
      },
      edges: [["school", school, 0], ["town", town, 1]].flatMap(([id, v, i]) => [
        { from: "h", to: id, label: `slope ${fmt(v.first)}`, lit: on(i) }, { from: id, to: "L", label: `slope ${fmt(v.second)}`, lit: on(i) }]),
    });
    setReadoutRows(g.readout, [
      follow === "both" ? `Paths: ${p.map((v) => fmt(v)).join(" and ")}` : `Path: ${[school, town].filter((_, i) => on(i)).map((v) => `${fmt(v.first)} × ${br(v.second)}`)}`,
      `Lit paths give ${fmt(lit.reduce((s, i) => s + p[i], 0))}`,
      `Real nudge gives ${fmt(nudgeSlope(FROM_H1, TARGETS, h1))}`,
    ]);
  };
  g.controls.append(
    radios({ legend: "Light up", name: "branch-path", value: follow, options: [{ value: "school", label: "the school path" }, { value: "town", label: "the town path" }, { value: "both", label: "both paths" }], onChange: (v) => { follow = v; draw(); } }),
    spokenSlider({ label: "The number h₁", min: 0, max: 6, step: 0.4, value: h1, format: (v) => fmt(v), onInput: (v) => { h1 = v; draw(); } }).el);
  host.append(g.root);
  draw();
}

/* ---------- 2. A neuron and a small network ---------- */
function bendWidget(host) {
  const g = widgetShell({
    title: "Two neurons, two corners",
    description: "A flat plot with the input x across and the output up. A teal dashed line shows what the first neuron gives, an ochre dotted line shows the second, and a thick navy line shows the two added together. With ReLU on, each neuron is flat at 0 on one side and straight on the other, so the navy line can bend at two places, each marked with a small diamond. With ReLU off, all three are straight lines and there is nothing to mark. Where the output bends is written below.",
  });
  const legend = html("p", { class: "muted map-legend" }, ...["Teal, dashed: neuron 1", "Ochre, dotted: neuron 2", "Navy, thick: the two added"].map((t) => html("span", { text: t })));
  g.controls.before(legend);
  const ns = [{ w: 1, b: -1 }, { w: -2, b: -2 }], win = { xMin: -4, xMax: 4, yMin: -4, yMax: 8, yStep: 2 };
  let bend = true;
  const draw = () => {
    g.canvas.replaceChildren();
    const { sx, sy, plot } = drawAxes(g.canvas, win), at = (x) => bentSum(ns, x, bend), { corners } = at(0);
    const xs = [win.xMin, ...corners.filter((c) => c > win.xMin && c < win.xMax), win.xMax];
    const curve = (y, style) => svg("polyline", { points: xs.map((x) => `${sx(x)},${sy(y(x))}`).join(" "), style }, plot);
    curve((x) => at(x).sum, stroke("navy", 5));
    curve((x) => at(x).parts[0], stroke("teal", 2.5, "stroke-dasharray:10 6"));
    curve((x) => at(x).parts[1], stroke("ochre", 3, "stroke-dasharray:2 6;stroke-linecap:round"));
    for (const c of corners) { const cx = sx(c), cy = sy(at(c).sum), r = 8; svg("polygon", { points: `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`, style: "fill:var(--paper);stroke:var(--c-burgundy);stroke-width:3" }, plot); }
    text(g.canvas, 610, sy(0) - 8, "x", { "text-anchor": "end" });
    const slope = ns[0].w + ns[1].w, up = ns[0].b + ns[1].b;
    setReadoutRows(g.readout, [
      corners.length ? `Bends at x = ${corners.map((c) => fmt(c)).join(" and ")}` : "No bend anywhere",
      bend ? `At x = 0: ${at(0).parts.map((v) => fmt(v)).join(" + ")} = ${fmt(at(0).sum)}` : `One line: ${fmt(slope)}x ${up < 0 ? "−" : "+"} ${fmt(Math.abs(up))}`,
    ]);
  };
  const dial = (i, key, label, size) => spokenSlider({ label, min: -size, max: size, step: 0.5, value: ns[i][key], format: (v) => fmt(v), onInput: (v) => { ns[i][key] = v; draw(); } }).el;
  g.controls.append(
    dial(0, "w", "Neuron 1: weight", 2), dial(0, "b", "Neuron 1: bias", 3), dial(1, "w", "Neuron 2: weight", 2), dial(1, "b", "Neuron 2: bias", 3),
    radios({ legend: "Activation", name: "bend-activation", value: "on", options: [{ value: "on", label: "ReLU" }, { value: "off", label: "none" }], onChange: (v) => { bend = v === "on"; draw(); } }));
  host.append(g.root);
  draw();
}

/* ---------- worked examples (steppers) ---------- */
const stepperData = {
  paths() {
    const one = atH1(), two = atH2(), [a, b] = one.paths, [c, d] = two.paths, [s1, s2] = [a.score, b.score], [t1, t2] = TARGETS;
    const near = (h) => f4(nudgeSlope(FROM_H1, TARGETS, MIDDLE[0], h));
    return [
      { title: "Run it forwards", text: `h₁ is ${fmt(MIDDLE[0])} and h₂ is ${fmt(MIDDLE[1])}. The school score is ${fmt(MIDDLE[0])} − ${fmt(MIDDLE[1])} = ${fmt(s1)}. The town score is ½ × ${fmt(MIDDLE[0])} + ${fmt(MIDDLE[1])} = ${fmt(s2)}. The misses are ${fmt(s1 - t1)} and ${fmt(s2 - t2)}, so the total squared miss is ${fmt((s1 - t1) ** 2)} + ${fmt((s2 - t2) ** 2)} = ${fmt(one.loss)}.`, tex: `L=(${s1}-${t1})^2+(${s2}-${t2})^2=${one.loss}` },
      { title: "Slopes at the loss", text: `Each score has its own square, so its slope is 2 × its miss: 2 × (${fmt(s1 - t1)}) = ${fmt(a.second)} for school, and 2 × ${fmt(s2 - t2)} = ${fmt(b.second)} for town. Raising the school score helps. Raising the town score hurts.`, tex: `\\frac{\\partial L}{\\partial s_1}=${a.second},\\quad\\frac{\\partial L}{\\partial s_2}=${b.second}` },
      { title: "The school path from h₁", text: `h₁ counts once in the school score, so that step has slope ${fmt(a.first)}. Multiply along the path: ${fmt(a.first)} × (${fmt(a.second)}) = ${fmt(a.product)}.`, tex: `${a.first}\\cdot(${a.second})=${a.product}` },
      { title: "The town path from h₁", text: `h₁ counts half in the town score, so that step has slope ½. Multiply again: ½ × ${fmt(b.second)} = ${fmt(b.product)}.`, tex: `\\tfrac12\\cdot ${b.second}=${b.product}` },
      { title: "Add the two paths", text: `${fmt(a.product)} + ${fmt(b.product)} = ${fmt(one.sum)}. Raising h₁ lowers the loss through school and raises it through town. School wins, but only by ${fmt(-one.sum)}.`, tex: `\\frac{\\partial L}{\\partial h_1}=${a.product}+${b.product}=${one.sum}` },
      { title: "Check it with a nudge", text: `Raise h₁ by 0.01, work out both scores and the loss again, and divide the change by 0.01: ${near(0.01)}. With 0.001 it’s ${near(0.001)}. They’re closing in on ${fmt(one.sum)}.`, tex: `\\dfrac{L(2.001)-L(2)}{0.001}=${texOf(near(0.001))}` },
      { title: "Now h₂, with h₁ held still", text: `h₂ is taken away in the school score, so that step has slope ${fmt(c.first)}. In the town score it counts once: slope ${fmt(d.first)}. The paths give (${fmt(c.first)}) × (${fmt(c.second)}) = ${fmt(c.product)} and ${fmt(d.first)} × ${fmt(d.second)} = ${fmt(d.product)}. This time they pull the same way, and the slope is ${fmt(two.sum)}.`, tex: `\\frac{\\partial L}{\\partial h_2}=(${c.first})(${c.second})+${d.first}\\cdot ${d.second}=${two.sum}` },
    ];
  },
};

const OTHER = [0, 2];   // switches the second neuron off
const matTex = (M) => `\\begin{bmatrix}${M.map((r) => r.join("&")).join("\\\\")}\\end{bmatrix}`, colTex = (v) => matTex(v.map((n) => [n]));
stepperData.network = () => {
  const [x1, x2] = INPUT, f = networkForward(NET, INPUT), o = networkForward(NET, OTHER), flat = networkForward(NET, OTHER, { bend: false }), [y1, y2] = OTHER;
  const layer = (x, z) => `${matTex(NET.W)}${colTex(x)}+${colTex(NET.b)}=${colTex(z)}`;
  return [
    { title: "The first neuron", text: `The inputs are ${x1} and ${x2}. Its weights are 1 and 1 and its bias is −1, so z₁ = 1 × ${x1} + 1 × ${x2} − 1 = ${fmt(f.z[0])}. That’s above 0, so ReLU lets it through: h₁ = ${fmt(f.h[0])}.`, tex: `h_1=\\max(0,\\,${f.z[0]})=${f.h[0]}` },
    { title: "The second neuron", text: `The same inputs, other weights: z₂ = 2 × ${x1} − ½ × ${x2} + 0 = ${fmt(f.z[1])}. Above 0 again, so h₂ = ${fmt(f.h[1])}.`, tex: `h_2=\\max(0,\\,${f.z[1]})=${f.h[1]}` },
    { title: "Both at once", text: `Put each neuron’s weights in a row of a table. Then a matrix times a vector, plus the list of biases, gives both sums in one go. After that, ReLU works on each entry by itself.`, tex: layer(INPUT, f.z) },
    { title: "The scores", text: `The next layer starts from h₁ and h₂. School gets ${fmt(f.h[0])} − ${fmt(f.h[1])} = ${fmt(f.s[0])}, and town gets ½ × ${fmt(f.h[0])} + ${fmt(f.h[1])} = ${fmt(f.s[1])}. Town is ahead.`, tex: `${matTex(NET.U)}${colTex(f.h)}=${colTex(f.s)}` },
    { title: "Now a different input", text: `Try ${y1} and ${y2}. The sums are ${y1} + ${y2} − 1 = ${fmt(o.z[0])} and 2 × ${y1} − ½ × ${y2} = ${fmt(o.z[1])}. ReLU keeps the ${fmt(o.h[0])} and turns ${fmt(o.z[1])} into ${fmt(o.h[1])}. The second neuron is off.`, tex: `${layer(OTHER, o.z)}\\;\\to\\;${colTex(o.h)}` },
    { title: "Its scores", text: `School gets ${fmt(o.h[0])} − ${fmt(o.h[1])} = ${fmt(o.s[0])}, and town gets ½ × ${fmt(o.h[0])} + ${fmt(o.h[1])} = ${fmt(o.s[1])}. This time school is ahead, and h₂ had no part in it.`, tex: `${matTex(NET.U)}${colTex(o.h)}=${colTex(o.s)}` },
    { title: "The same input without ReLU", text: `Leave the bend out, and the ${fmt(flat.h[1])} goes on to the next layer. School gets ${fmt(flat.h[0])} − (${fmt(flat.h[1])}) = ${fmt(flat.s[0])}, and town gets ½ × ${fmt(flat.h[0])} + (${fmt(flat.h[1])}) = ${fmt(flat.s[1])}. So the bend does change the result, but only when a sum is negative.`, tex: `${matTex(NET.U)}${colTex(flat.h)}=${colTex(flat.s)}` },
  ];
};

/* ---------- numbers quoted in the prose ---------- */
const DEEP = 10;   // layers of two numbers
const calcs = {
  pathSchool: () => f4(atH1().paths[0].product),
  pathTown: () => f4(atH1().paths[1].product),
  pathSum: () => f4(atH1().sum),
  pathSumH2: () => f4(atH2().sum),
  twoLoss: () => f4(atH1().loss),
  nudgeSchool: () => f4(0.01 * atH1().paths[0].product),
  nudgeTown: () => f4(0.01 * atH1().paths[1].product),
  nudgeBoth: () => f4(0.01 * atH1().sum),
  nudgeReal: () => fmt(nudgeSlope(FROM_H1, TARGETS, MIDDLE[0])),
  pathsDeep: () => String(pathCount(2, DEEP)),
  arrowsDeep: () => String(arrowCount(2, DEEP)),
};
Object.assign(calcs, {
  stallDay: () => fmt(neuron(NET.W[0], NET.b[0], INPUT).z),
  stallEmpty: () => fmt(neuron(NET.W[0], NET.b[0], [0, 0]).z),
  h2: () => fmt(MIDDLE[1]),
  scoreSchool: () => fmt(networkForward(NET, INPUT).s[0]),
  scoreTown: () => fmt(networkForward(NET, INPUT).s[1]),
  slopeOn: () => fmt(reluSlope(MIDDLE[0])),
  slopeOff: () => fmt(reluSlope(-MIDDLE[0])),
});
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { branch: branchWidget, bend: bendWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
