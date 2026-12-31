// Module 10 (the capstone): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from network-math.mjs (tests/network-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import { NET, INPUT, TARGETS, networkForward, pathSlopes, linesFrom, nudgeSlope, pathCount, arrowCount } from "./network-math.mjs";
import { svg, fmt, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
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
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { branch: branchWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
