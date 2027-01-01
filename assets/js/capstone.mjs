// Module 10 (the capstone): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from network-math.mjs (tests/network-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import { NET, INPUT, TARGETS, networkForward, pathSlopes, linesFrom, nudgeSlope, pathCount, arrowCount, neuron, reluSlope, bentSum, networkStep, runSquared, nudgeWeight, oneRight, softmaxLoss, pMinusY, runCross } from "./network-math.mjs";
import { svg, html, fmt, radios, widgetShell, setReadoutRows, drawAxes } from "./widgets.mjs";
import { bootPage, stroke, fillOf, text, tup } from "./linalg-shared.mjs";
import { softmax } from "./probability-math.mjs";
import { secantSlope } from "./calculus-math.mjs";
import { WORDS, TABLE, PLACES as SPOTS, lookup, wordAt, rowStep, VECTORS, STORIES, IDEAS, tryIdea, shareSlope, orderSums, SENTENCES, rowsOf, ROW_TABLES, selfAttention, chancesFor } from "./attention-math.mjs";
import { renderChecks } from "./checks.mjs";
import { GRAPH_VIEW, GRAPH_NARROW, MIDDLE_VIEW, spokenSlider } from "./calculus-shared.mjs";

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

/* ---------- 3. Backpropagation through a small network ---------- */
/** A small table of numbers with a caption. rows: [[name, ...values]]; an empty value shows a dot until it is known. `picked` marks one row. */
function numberTable(caption, heads, rows, picked = -1) {
  return html("table", { class: heads.length > 2 ? "number-table is-wide" : "number-table" }, html("caption", { text: caption }),
    html("thead", {}, html("tr", {}, html("td", {}), ...heads.map((t) => html("th", { scope: "col", text: t })))),
    html("tbody", {}, ...rows.map(([name, ...vals], i) => html("tr", i === picked ? { class: "picked" } : {}, html("th", { scope: "row", text: name }), ...vals.map((v) => html("td", { text: v ?? "·" }))))));
}
const OTHER = [0, 2];   // switches the second neuron off
function networkBackpropWidget(host) {
  const g = widgetShell({
    title: "Values down, slopes back",
    viewBox: GRAPH_VIEW, narrowViewBox: GRAPH_NARROW,
    description: "The network as four rows of boxes joined by arrows pointing down: the two inputs, the two middle numbers, the two scores and the loss L. Every box is joined to every box in the next row. Going forwards, the empty boxes fill with values from the top down. Going backwards, the slope of the loss appears in teal beside one row after another, starting at the scores. Below the drawing, each layer has two tables of the same shape, one with its weights and one with their slopes, which fills in as you go. The calculation of each step is written below.",
  });
  const tables = html("div", { class: "number-tables" });
  g.controls.before(tables);
  const back = html("button", { type: "button", class: "button-secondary button-small", text: "Back" }), next = html("button", { type: "button", class: "button-secondary button-small", text: "Next step" });
  let i = 0, x = INPUT;
  const LAST = 8;
  const draw = () => {
    const r = runSquared(NET, x, TARGETS), d = r.slopes, pair = ([a, b]) => `${fmt(a)} and ${fmt(b)}`, from = (k, v) => (i >= k ? fmt(v) : null);
    const NOTES = [
      ["Inputs in, nothing worked out yet", "Forward pass next"],
      [`Sums ${pair(r.z)}`, `After ReLU: ${pair(r.h)}`],
      [`Scores ${pair(r.s)}`, `Targets ${pair(TARGETS)}`],
      [`Misses ${pair(r.miss)}`, `Loss ${fmt(r.loss)}`],
      [`At the scores: ${pair(d.s)}`, "2 × each miss"],
      ["Score weights: 4 slopes", "Slope at the score × h"],
      [`At h: ${pair(d.h)}`, "Two paths each, added"],
      [`Before ReLU: ${pair(d.z)}`, r.z[1] > 0 ? "Both neurons are on" : "Neuron 2 is off: 0"],
      ["First layer: 6 slopes", "Slope at the sum × input"],
    ];
    const ROW = [32, 142, 252, 362], COL = [178, 462], c = g.canvas;
    c.replaceChildren();
    const box = (cx, cy, name, value, on, slope, right) => {
      svg("rect", { x: cx - HALF_W, y: cy - HALF_H, width: 2 * HALF_W, height: 2 * HALF_H, rx: 8, style: `fill:var(--paper);stroke:var(--c-${on ? "burgundy" : "navy"});stroke-width:${on ? 4 : 1.5}` }, c);
      text(c, cx, cy - 6, name, { "text-anchor": "middle" });
      if (value != null) text(c, cx, cy + 20, value, { "text-anchor": "middle", style: "font-weight:400" });
      if (slope != null) text(c, cx + (right ? -1 : 1) * (HALF_W + 10), cy + 6, slope, { "text-anchor": right ? "end" : "start", style: "fill:var(--c-teal);font-weight:600" });
    };
    const line = (x1, k, x2) => {
      const y1 = ROW[k] + HALF_H, y2 = ROW[k + 1] - HALF_H - 2, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      svg("line", { x1, y1, x2: x2 - ux * 10, y2: y2 - uy * 10, style: stroke("navy", 1.5) }, c);
      svg("polygon", { points: `${x2},${y2} ${x2 - ux * 11 - uy * 5},${y2 - uy * 11 + ux * 5} ${x2 - ux * 11 + uy * 5},${y2 - uy * 11 - ux * 5}`, style: fillOf("navy") }, c);
    };
    for (const k of [0, 1]) for (const a of COL) for (const b of COL) line(a, k, b);
    for (const a of COL) line(a, 2, 320);
    [0, 1].forEach((k) => {
      const right = k === 1;
      box(COL[k], ROW[0], ["x₁", "x₂"][k], fmt(x[k]), i === 0, null, right);
      box(COL[k], ROW[1], ["h₁", "h₂"][k], from(1, r.h[k]), i === 1 || i === 6 || i === 7, i >= 7 ? fmt(d.z[k]) : from(6, d.h[k]), right);
      box(COL[k], ROW[2], ["school", "town"][k], from(2, r.s[k]), i === 2 || i === 4, from(4, d.s[k]), right);
    });
    box(320, ROW[3], "L", from(3, r.loss), i === 3);
    tables.replaceChildren(
      numberTable("Score weights", ["h₁", "h₂"], [["school", ...NET.U[0].map((v) => fmt(v))], ["town", ...NET.U[1].map((v) => fmt(v))]]),
      numberTable("Their slopes", ["h₁", "h₂"], [["school", ...d.U[0].map((v) => from(5, v))], ["town", ...d.U[1].map((v) => from(5, v))]]),
      numberTable("First layer", ["x₁", "x₂", "bias"], [["z₁", ...NET.W[0].map((v) => fmt(v)), fmt(NET.b[0])], ["z₂", ...NET.W[1].map((v) => fmt(v)), fmt(NET.b[1])]]),
      numberTable("Their slopes", ["x₁", "x₂", "bias"], [["z₁", ...d.W[0].map((v) => from(8, v)), from(8, d.b[0])], ["z₂", ...d.W[1].map((v) => from(8, v)), from(8, d.b[1])]]));
    setReadoutRows(g.readout, [`Step ${i} of ${LAST}: ${i === 0 ? "ready" : i <= 3 ? "forward" : "backward"}`, ...NOTES[i]]);
    // Enable first, hand keyboard focus over, then disable: a disabled button cannot keep focus.
    const focused = document.activeElement;
    back.disabled = next.disabled = false;
    if (i === LAST && focused === next) back.focus();
    if (i === 0 && focused === back) next.focus();
    back.disabled = i === 0; next.disabled = i === LAST;
  };
  const go = (k) => () => { i = Math.min(LAST, Math.max(0, i + k)); draw(); };
  back.addEventListener("click", go(-1)); next.addEventListener("click", go(1));
  g.controls.append(html("div", { class: "control" }, html("span", { class: "control-label", text: "Step through both passes" }), html("div", { class: "button-row" }, back, next)),
    radios({ legend: "Inputs", name: "backprop-input", value: "on", options: [{ value: "on", label: "1 and 2: both neurons on" }, { value: "off", label: "0 and 2: neuron 2 off" }], onChange: (v) => { x = v === "on" ? INPUT : OTHER; i = 0; draw(); } }));
  host.append(g.root);
  draw();
}

/* ---------- 4. Softmax with cross-entropy ---------- */
const PLACES = ["school", "town", "park"];
const f3 = (v) => { const t = v.toFixed(3); return fmt(Number(t)) === "0" && Number(t) === 0 ? "0" : t.replace("-", "−"); };
function pMinusYWidget(host) {
  const g = widgetShell({
    title: "The gap is the slope",
    narrowViewBox: MIDDLE_VIEW,
    description: "Three upright bars on a scale from 0 to 1, one each for school, town and park. The height of a bar is the chance softmax gives that word. Beside each bar, an arrow runs from the top of the bar to its target: up to 1 for the right word, down to 0 for the others. The slope for the word’s score, its chance minus its target, is written below its name. The three slopes always add up to 0. The loss is written below the drawing.",
  });
  g.controls.before(html("p", { class: "muted map-legend" }, ...["Bar: the chance p", "Arrow: from p to its target y", "Number below the name: p − y"].map((t) => html("span", { text: t }))));
  const s = [1, 2, 0];
  let right = 0;
  const draw = () => {
    const p = softmax(s), y = oneRight(3, right), d = pMinusY(p, y), c = g.canvas, floor = 300, top = 46, at = (v) => floor - (floor - top) * v;
    c.replaceChildren();
    for (const v of [0, 0.5, 1]) {
      svg("line", { class: v === 0 ? "axis" : "grid", x1: 150, x2: 534, y1: at(v), y2: at(v) }, c);
      text(c, 142, at(v) + 5, fmt(v), { class: "tick-label", "text-anchor": "end" });
    }
    PLACES.forEach((name, i) => {
      const mid = 214 + 128 * i, bar = mid - 14, ax = mid + 38, from = at(p[i]), to = at(y[i]), dir = Math.sign(to - from), head = Math.min(13, Math.abs(to - from));
      svg("rect", { x: bar - 30, y: from, width: 60, height: floor - from, style: fillOf("teal") }, c);
      text(c, bar, from - 9, f3(p[i]), { "text-anchor": "middle", style: "stroke:var(--paper);stroke-width:6;paint-order:stroke" });
      svg("line", { x1: ax - 12, x2: ax + 12, y1: to, y2: to, style: stroke("navy", 3) }, c);
      svg("line", { x1: ax, x2: ax, y1: from, y2: to - dir * head, style: stroke("burgundy", 4) }, c);
      if (head > 1) svg("polygon", { points: `${ax},${to} ${ax - 7},${to - dir * head} ${ax + 7},${to - dir * head}`, style: fillOf("burgundy") }, c);
      text(c, mid, floor + 30, i === right ? `${name} ✓` : name, { "text-anchor": "middle" });
      text(c, mid, floor + 62, f3(d[i]), { "text-anchor": "middle", style: "fill:var(--c-burgundy);font-weight:600" });
    });
    setReadoutRows(g.readout, [`Loss: ${f3(softmaxLoss(s, y))} nats`, `Right word: ${PLACES[right]}`, "The slopes add up to 0"]);
  };
  g.controls.append(
    ...PLACES.map((name, i) => spokenSlider({ label: `Score for ${name}`, min: -3, max: 5, step: 0.5, value: s[i], format: (v) => fmt(v), onInput: (v) => { s[i] = v; draw(); } }).el),
    radios({ legend: "The right word", name: "right-word", value: "0", options: PLACES.map((label, i) => ({ value: String(i), label })), onChange: (v) => { right = Number(v); draw(); } }));
  host.append(g.root);
  draw();
}

/* ---------- 5. Embeddings and word order ---------- */
function arrowLine(parent, [x0, y0], [x1, y1], color, width, dash = "") {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1) return;
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len, head = Math.min(14, len), bx = x1 - ux * head, by = y1 - uy * head;
  svg("line", { x1: x0, y1: y0, x2: bx, y2: by, style: stroke(color, width, dash && `stroke-dasharray:${dash}`) }, parent);
  svg("polygon", { points: `${x1},${y1} ${bx - uy * 6.5},${by + ux * 6.5} ${bx + uy * 6.5},${by - ux * 6.5}`, style: fillOf(color) }, parent);
}
function embeddingWidget(host) {
  const g = widgetShell({
    title: "A word and its place",
    narrowViewBox: MIDDLE_VIEW,
    description: "A flat plot with the first number of a vector across and the second up. A teal arrow runs from the middle to the numbers in the chosen word’s row. From its tip, a dashed ochre arrow adds the numbers for the chosen place. A thick burgundy arrow runs from the middle straight to the sum. Below the drawing are the two tables, with the chosen row marked in each, and then the three vectors in numbers.",
  });
  const tables = html("div", { class: "number-tables" });
  g.controls.before(html("p", { class: "muted map-legend" }, ...["Teal: the word’s row", "Ochre, dashed: the place", "Burgundy, thick: the sum"].map((t) => html("span", { text: t }))), tables);
  let word = "from", place = 4;
  const heads = ["1st", "2nd"];
  const draw = () => {
    const k = WORDS.indexOf(word), row = lookup(TABLE, k), sum = wordAt(word, place);
    g.canvas.replaceChildren();
    const { sx, sy, plot } = drawAxes(g.canvas, { xMin: -2, xMax: 4, yMin: -2.5, yMax: 2.5, left: 132, right: 528, top: 24, bottom: 354 }), pt = ([a, b]) => [sx(a), sy(b)];
    arrowLine(plot, pt([0, 0]), pt(sum), "burgundy", 5);
    arrowLine(plot, pt([0, 0]), pt(row), "teal", 3);
    arrowLine(plot, pt(row), pt(sum), "ochre", 3, "7 5");
    tables.replaceChildren(
      numberTable("Word", heads, WORDS.map((w, i) => [w, ...TABLE[i].map((v) => fmt(v))]), k),
      numberTable("Place", heads, SPOTS.map((p, i) => [String(i + 1), ...p.map((v) => fmt(v))]), place - 1));
    setReadoutRows(g.readout, [`${word}: ${tup(row)}`, `place ${place}: ${tup(SPOTS[place - 1])}`, `sum: ${tup(sum)}`]);
  };
  g.controls.append(
    radios({ legend: "Word", name: "embedding-word", value: word, columns: 2, options: WORDS.map((w) => ({ value: w, label: w })), onChange: (v) => { word = v; draw(); } }),
    radios({ legend: "Place in the story", name: "embedding-place", value: String(place), columns: 2, options: SPOTS.map((_, i) => ({ value: String(i + 1), label: String(i + 1) })), onChange: (v) => { place = Number(v); draw(); } }));
  host.append(g.root);
  draw();
}

/* ---------- 6. Inventing attention ---------- */
function workbenchWidget(host) {
  const g = widgetShell({
    title: "Try it on three stories",
    narrowViewBox: MIDDLE_VIEW,
    description: "Three rows, one for each story. A row shows the words that come before “from”, in order, with a bar above each word for its share of the average. At the end of the row is the chance the network gives the right answer, with a tick if that is more than a half and a cross if not. The first story needs school, the second needs town, and the third needs town again, with town moved to third place. The bars and the results appear when you run the chosen idea.",
  });
  g.controls.before(html("p", { class: "muted map-legend" }, ...["Bar: share (burgundy: the place)", "Right: chance of the answer"].map((t) => html("span", { text: t }))));
  let pick = 0, open = 0, guess = null, shown = null;   // `open`: the last idea that can be chosen; `shown`: the idea whose results are on the screen
  const draw = () => {
    const c = g.canvas, idea = shown === null ? null : IDEAS[shown];
    c.replaceChildren();
    STORIES.forEach((story, r) => {
      const floor = 98 + 126 * r, res = idea && tryIdea(idea, story);
      svg("line", { class: "axis", x1: 112, x2: 400, y1: floor, y2: floor }, c);
      story.words.forEach((w, i) => {
        const x = 160 + 96 * i, share = res?.shares?.[i] ?? 0, high = 56 * share;
        if (res?.shares) {
          svg("rect", { x: x - 26, y: floor - high, width: 52, height: high, style: fillOf(w === story.name.split(",")[0] ? "burgundy" : "teal") }, c);
          text(c, x, floor - high - 7, f3(share), { "text-anchor": "middle", style: "font-weight:400" });
        }
        text(c, x, floor + 23, w, { "text-anchor": "middle" });
      });
      text(c, 474, floor - 8, res ? `${f3(res.chance)} ${res.ok ? "✓" : "✗"}` : "?", { "text-anchor": "middle" });
      text(c, 474, floor + 23, ["school", "town"][story.right], { "text-anchor": "middle", style: "fill:var(--muted);font-weight:400" });
    });
    const right = idea && STORIES.filter((st) => tryIdea(idea, st).ok).length;
    setReadoutRows(g.readout, idea
      ? [`Idea ${shown + 1}: ${right} of 3 right`, guess === null ? "No guess this time" : guess === right ? `You said ${guess}: yes` : `You said ${guess}`, NOTES[shown]]
      : [`Idea ${pick + 1}: not run yet`, guess === null ? "Guess, then run it" : `Your guess: ${guess}`, "Results show here"]);
  };
  const NOTES = ["Always one guess", "School: a coin toss", "Blue got town’s 90%", "The share moves too", "Calmer, still right"];
  const ideas = radios({ legend: "Idea", name: "bench-idea", value: "0", options: IDEAS.map((d, i) => ({ value: String(i), label: d.name })), onChange: (v) => { pick = Number(v); shown = null; setGuess(null); draw(); } });
  const guesses = radios({ legend: "How many stories will it get right?", name: "bench-guess", value: "", columns: 2, options: [0, 1, 2, 3].map((n) => ({ value: String(n), label: String(n) })), onChange: (v) => { setGuess(Number(v)); if (shown !== null) shown = null; draw(); } });
  const setGuess = (n) => { guess = n; guesses.querySelectorAll("input").forEach((i) => { i.checked = n !== null && Number(i.value) === n; }); };
  const lock = () => ideas.querySelectorAll("input").forEach((i, k) => { i.disabled = k > open; });
  const run = html("button", { type: "button", class: "button-secondary button-small", text: "Run this idea" }), all = html("button", { type: "button", class: "button-secondary button-small", text: "Open all ideas" });
  run.addEventListener("click", () => { shown = pick; open = Math.max(open, Math.min(IDEAS.length - 1, pick + 1)); lock(); if (open === IDEAS.length - 1) finish(); draw(); });
  // A disabled button cannot keep keyboard focus: hand it to the other one first.
  const finish = () => { if (document.activeElement === all) run.focus(); all.disabled = true; };
  all.addEventListener("click", () => { open = IDEAS.length - 1; lock(); finish(); });
  g.controls.append(ideas, guesses, html("div", { class: "control" }, html("span", { class: "control-label", text: "Each idea opens the next" }), html("div", { class: "button-row" }, run, all)));
  lock();
  host.append(g.root);
  draw();
}

/* ---------- 7. Self-attention in full ---------- */
function shareTableWidget(host) {
  const words = SENTENCES.school, X = rowsOf(words);
  const g = widgetShell({
    title: "Who looks at whom?",
    narrowViewBox: MIDDLE_VIEW,
    description: "A square table of four rows and four columns. The rows are the words that look and the columns are the words that are looked at, both in the order tom, school, blue, from. Each cell holds a share and is shaded more strongly when the share is larger. With the mask on, the cells above the diagonal are crossed out, because a word may not look at later words. The row of the chosen word has a thick frame. Below the drawing, a table gives that word’s scores, the scores divided by the square root of 2, the shares and the values.",
  });
  const detail = html("div", { class: "number-tables is-one" });
  g.controls.before(html("p", { class: "muted map-legend" }, ...["Row: the word that looks", "Column: the word it looks at", "Crossed out: hidden"].map((t) => html("span", { text: t }))), detail);
  let row = LAST_ROW, mask = true;
  const LEFT = 186, TOP = 44, WIDE = 87, HIGH = 84;
  const draw = () => {
    const r = selfAttention(X, { mask }), c = g.canvas;
    c.replaceChildren();
    words.forEach((w, j) => text(c, LEFT + WIDE * (j + 0.5), TOP - 14, w, { "text-anchor": "middle" }));
    words.forEach((w, i) => {
      const y = TOP + HIGH * i;
      text(c, LEFT - 12, y + HIGH / 2 + 5, w, { "text-anchor": "end", style: i === row ? "fill:var(--c-burgundy);font-weight:600" : "font-weight:400" });
      words.forEach((_, j) => {
        const x = LEFT + WIDE * j, share = r.shares[i][j], hidden = mask && j > i;
        svg("rect", { x, y, width: WIDE, height: HIGH, style: "fill:var(--surface);stroke:var(--rule);stroke-width:1" }, c);
        if (hidden) { svg("path", { d: `M${x + 30} ${y + 28}l28 28m0 -28l-28 28`, style: stroke("navy", 1.5, "opacity:.55") }, c); return; }
        // The bar at the foot of a cell repeats the shade, so the size never rests on colour alone.
        svg("rect", { x: x + 1, y: y + 1, width: WIDE - 2, height: HIGH - 2, style: `fill:var(--c-teal);opacity:${(0.32 * share).toFixed(3)}` }, c);
        svg("rect", { x: x + 8, y: y + HIGH - 16, width: (WIDE - 16) * share, height: 7, style: fillOf("teal") }, c);
        text(c, x + WIDE / 2, y + HIGH / 2 + 2, f3(share), { "text-anchor": "middle", style: `font-weight:${i === row ? 600 : 400}` });
      });
    });
    svg("rect", { x: LEFT, y: TOP + HIGH * row, width: 4 * WIDE, height: HIGH, style: stroke("burgundy", 4, "fill:none") }, c);
    detail.replaceChildren(numberTable(`The row of “${words[row]}”`, ["score", "÷ √2", "share", "value"], words.map((w, j) => {
      const hidden = mask && j > row;
      return [w, fmt(r.scores[row][j]), hidden ? "−∞" : f3(r.scaled[row][j]), f3(r.shares[row][j]), tup(r.V[j])];
    })));
    const trip = (v) => `(${v.map(f3).join(", ")})`;
    setReadoutRows(g.readout, [`Mix: ${trip(r.mix[row])}`, `Result: ${trip(r.out[row])}`, row === LAST_ROW ? `Network: school ${f3(chancesFor(r.out[row])[0])}` : "Only “from” feeds our network"]);
  };
  g.controls.append(
    radios({ legend: "The word that looks", name: "share-row", value: String(row), columns: 2, options: words.map((label, i) => ({ value: String(i), label })), onChange: (v) => { row = Number(v); draw(); } }),
    radios({ legend: "Mask", name: "share-mask", value: "on", options: [{ value: "on", label: "on: later words are hidden" }, { value: "off", label: "off: every word is visible" }], onChange: (v) => { mask = v === "on"; draw(); } }));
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

const RUN = runSquared(NET, INPUT, TARGETS), stepped = (rate) => runSquared(networkStep(NET, RUN.slopes, rate), INPUT, TARGETS), SMALL = 0.05, BIG = 0.1;
stepperData.networkBackprop = () => {
  const { h, s, z, miss, loss, slopes: d } = RUN, after = stepped(SMALL), over = stepped(BIG), two = (v) => `${fmt(v[0])} and ${fmt(v[1])}`, moved = networkStep(NET, d, SMALL);
  return [
    { title: "What we kept from the way down", text: `Inputs ${two(INPUT)}. Sums ${two(z)}, and after ReLU ${two(h)}. Scores ${two(s)}. The misses are ${two(miss)}, so the loss is ${fmt(loss)}.`, tex: `L=(${miss[0]})^2+${miss[1]}^2=${loss}` },
    { title: "Slopes at the scores", text: `Twice each miss: 2 × (${fmt(miss[0])}) = ${fmt(d.s[0])} for school, and 2 × ${fmt(miss[1])} = ${fmt(d.s[1])} for town.`, tex: `\\frac{\\partial L}{\\partial s_1}=${d.s[0]},\\quad\\frac{\\partial L}{\\partial s_2}=${d.s[1]}` },
    { title: "The score weights", text: `What came back to the score, times what went into the weight. School’s two weights got ${two(h)}, so their slopes are ${fmt(d.s[0])} × ${fmt(h[0])} = ${fmt(d.U[0][0])} and ${fmt(d.s[0])} × ${fmt(h[1])} = ${fmt(d.U[0][1])}. Town’s are ${fmt(d.s[1])} × ${fmt(h[0])} = ${fmt(d.U[1][0])} and ${fmt(d.s[1])} × ${fmt(h[1])} = ${fmt(d.U[1][1])}.`, tex: `${colTex(d.s)}${matTex([h])}=${matTex(d.U)}` },
    { title: "Back to the middle numbers", text: `Each one feeds both scores, so add two paths. h₁: ${fmt(d.s[0])} × 1 + ${fmt(d.s[1])} × ½ = ${fmt(d.h[0])}. h₂: ${fmt(d.s[0])} × (−1) + ${fmt(d.s[1])} × 1 = ${fmt(d.h[1])}.`, tex: `\\frac{\\partial L}{\\partial h_1}=${d.h[0]},\\quad\\frac{\\partial L}{\\partial h_2}=${d.h[1]}` },
    { title: "Back through ReLU", text: `Both sums are above 0, so ReLU’s slope is 1 for each, and ${two(d.h)} pass through unchanged.`, tex: `\\frac{\\partial L}{\\partial z_1}=${d.h[0]}\\cdot 1=${d.z[0]},\\quad\\frac{\\partial L}{\\partial z_2}=${d.h[1]}\\cdot 1=${d.z[1]}` },
    { title: "The first layer", text: `Now what went in is ${two(INPUT)}. The first neuron’s weights get ${fmt(d.z[0])} × ${INPUT[0]} = ${fmt(d.W[0][0])} and ${fmt(d.z[0])} × ${INPUT[1]} = ${fmt(d.W[0][1])}. The second’s get ${fmt(d.z[1])} × ${INPUT[0]} = ${fmt(d.W[1][0])} and ${fmt(d.z[1])} × ${INPUT[1]} = ${fmt(d.W[1][1])}. The biases take ${two(d.b)} as they are.`, tex: `${colTex(d.z)}${matTex([INPUT])}=${matTex(d.W)}` },
    { title: "Take one step", text: `Use a step size of ${SMALL}. Every weight and bias moves by ${SMALL} times its slope, the other way. The weight from h₁ to school goes from ${fmt(NET.U[0][0])} to ${fmt(NET.U[0][0])} − ${SMALL} × (${fmt(d.U[0][0])}) = ${fmt(moved.U[0][0])}, and so on for all ten.`, tex: `${matTex(NET.U)}-${SMALL}\\,${matTex(d.U)}=${matTex(moved.U.map((r) => r.map((v) => texOf(fmt(v)))))}` },
    { title: "Did it help?", text: `Run it forwards again. The scores are now ${two(after.s)}, much nearer to ${two(TARGETS)}, and the loss has dropped from ${fmt(loss)} to about ${fmt(after.loss, 3)}. One thing to notice: the second sum is now ${fmt(after.z[1])}, so that neuron has switched off. Its weights moved a long way, because their slopes were the largest.`, tex: `L:\\;${loss}\\;\\to\\;${texOf(fmt(after.loss, 3))}` },
  ];
};

const RIGHT = oneRight(2, 0), CROSS = runCross(NET, INPUT, RIGHT), CROSS_AFTER = runCross(networkStep(NET, CROSS.slopes, SMALL), INPUT, RIGHT);
stepperData.cross = () => {
  const { s, p, loss, slopes: d } = CROSS, e = s.map(Math.exp), all = e[0] + e[1], a = CROSS_AFTER, tx = (v) => texOf(f3(v));
  return [
    { title: "From scores to chances", text: `Raise e to each score: ${f3(e[0])} for school and ${f3(e[1])} for town, ${f3(all)} together. Divide each by the total, and the chances are ${f3(p[0])} and ${f3(p[1])}.`, tex: `p_1=\\frac{${tx(e[0])}}{${tx(all)}}=${tx(p[0])},\\quad p_2=\\frac{${tx(e[1])}}{${tx(all)}}=${tx(p[1])}` },
    { title: "The loss", text: `School is right, so the loss is its surprise: −ln ${f3(p[0])}, about ${f3(loss)} nats. In bits that would be ${f3(loss / Math.LN2)}.`, tex: `L=-\\ln p_1\\approx ${tx(loss)}` },
    { title: "The slopes for the scores", text: `Chance minus target. School: ${f3(p[0])} − 1 = ${f3(d.s[0])}. Town: ${f3(p[1])} − 0 = ${f3(d.s[1])}. They add up to 0.`, tex: `p-y=${colTex(d.s.map(tx))}` },
    { title: "Back to the middle numbers", text: `From here on it’s the same trip as before, with new numbers at the start. Add two paths each. h₁: ${f3(d.s[0])} × 1 + ${f3(d.s[1])} × ½ = ${f3(d.h[0])}. h₂: ${f3(d.s[0])} × (−1) + ${f3(d.s[1])} × 1 = ${f3(d.h[1])}.`, tex: `\\frac{\\partial L}{\\partial h_1}=${tx(d.h[0])},\\quad\\frac{\\partial L}{\\partial h_2}=${tx(d.h[1])}` },
    { title: "One step", text: `Carry on to all ten weights and biases, as in the backward pass before, and take one step of size ${SMALL}. The loss goes from ${f3(loss)} to ${f3(a.loss)} nats, and the chance of school goes from ${f3(p[0])} to ${f3(a.p[0])}. The network now picks the right word, and we never told it what a score should be.`, tex: `p_1:\\;${tx(p[0])}\\;\\to\\;${tx(a.p[0])}` },
  ];
};

stepperData.embedding = () => {
  const k = WORDS.indexOf("from"), row = lookup(TABLE, k), at = SPOTS[3], x = wordAt("from", 4), f = networkForward(NET, x), r = rowStep("from", 4, 0, SMALL), tx = (v) => texOf(f3(v));
  return [
    { title: "Fetch the row", text: `From is word ${k + 1} in the table. Its row is ${tup(row)}.`, tex: `\\begin{bmatrix}0&0&0&0&1\\end{bmatrix}${matTex(TABLE)}=${matTex([row])}` },
    { title: "Add the place", text: `It stands in place 4 of the shortened story, and place 4 has ${tup(at)}. Add entry by entry: ${tup(x)}.`, tex: `${matTex([row])}+${matTex([at])}=${matTex([x])}` },
    { title: "Into the network", text: `These are the two inputs you know. The middle numbers are ${fmt(f.h[0])} and ${fmt(f.h[1])}, the scores are ${fmt(f.s[0])} and ${fmt(f.s[1])}, and town is ahead with a chance of ${f3(softmax(f.s)[1])}.` },
    { title: "Slopes for the row", text: `Take the backward pass from the last card one step further back, to the inputs. Their slopes are ${f3(r.slope[0])} and ${f3(r.slope[1])}. The inputs are a sum, and a sum passes its slope on unchanged, so the row of from gets the same two numbers.`, tex: `\\frac{\\partial L}{\\partial x_1}=${tx(r.slope[0])},\\quad\\frac{\\partial L}{\\partial x_2}=${tx(r.slope[1])}` },
    { title: "Move the row", text: `One step of size ${SMALL}: ${fmt(row[0])} − ${SMALL} × ${f3(r.slope[0])} = ${f3(r.row[0])}, and ${fmt(row[1])} − ${SMALL} × (${f3(r.slope[1])}) = ${f3(r.row[1])}. With only this row moved, the loss goes from ${f3(r.before)} to ${f3(r.after)} nats. The other four rows met a 0 in the one-hot list, so their slopes are 0 and they stay where they are.`, tex: `(${row.join(",\\;")})\\;\\to\\;(${r.row.map(tx).join(",\\;")})` },
  ];
};

const [RAW, DIVIDED] = IDEAS.slice(-2), listed = (v) => `${v.slice(0, -1).join(", ")} and ${v.at(-1)}`;
stepperData.attention = () => {
  const r = tryIdea(DIVIDED, STORIES[0]), t = tryIdea(DIVIDED, STORIES[1]), names = STORIES[0].words, x = VECTORS.from, tx = (v) => texOf(f3(v)), root = Math.sqrt(r.query.length);
  return [
    { title: "The query of from", text: `From is ${tup(x)}. The query table turns it into 2 × ${fmt(x[0])} + 0 × ${fmt(x[1])} = ${fmt(r.query[0])} and 2 × ${fmt(x[0])} − 1 × ${fmt(x[1])} = ${fmt(r.query[1])}. In our design a 2 in front means “I’m looking for a place”.`, tex: `\\begin{bmatrix}2&0\\\\2&-1\\end{bmatrix}${colTex(x)}=${colTex(r.query)}` },
    { title: "Keys and values of the others", text: `Two other tables do the same for each earlier word. Keys: ${names.map((w, i) => `${w} ${tup(r.keys[i])}`).join(", ")}. Values: ${names.map((w, i) => `${w} ${tup(r.values[i])}`).join(", ")}.` },
    { title: "Scores", text: `Take the dot product of the query with each key. ${names.map((w, i) => `${w[0].toUpperCase()}${w.slice(1)}: ${fmt(r.query[0])} × ${fmt(r.keys[i][0])} + ${fmt(r.query[1])} × ${r.keys[i][1] < 0 ? `(${fmt(r.keys[i][1])})` : fmt(r.keys[i][1])} = ${fmt(r.scores[i])}`).join(". ")}. Only the place answers the question.`, tex: `${listed(r.scores.map((v) => fmt(v))).replace(" and ", ",\\;")}` },
    { title: "Divide by √d", text: `The query has ${r.query.length} numbers, so divide by √${r.query.length} ≈ ${f3(root)}. The 4 becomes ${f3(r.scaled[1])}, and the zeros stay.`, tex: `\\dfrac{4}{\\sqrt{2}}\\approx ${tx(r.scaled[1])}` },
    { title: "Shares", text: `Softmax: the powers of e are ${listed(r.scaled.map((v) => f3(Math.exp(v))))}. Divide by their total, and the shares are ${listed(r.shares.map(f3))}. School has most of it.`, tex: `a=(${r.shares.map(tx).join(",\\;")})` },
    { title: "Mix the values", text: `First numbers: ${f3(r.shares[0])} × ${fmt(r.values[0][0])} + ${f3(r.shares[1])} × ${fmt(r.values[1][0])} + ${f3(r.shares[2])} × (${fmt(r.values[2][0])}) = ${f3(r.mix[0])}. Tom and blue cancel. Second numbers: ${f3(r.shares[0])} × (${fmt(r.values[0][1])}) + ${f3(r.shares[1])} × ${fmt(r.values[1][1])} + ${f3(r.shares[2])} × ${fmt(r.values[2][1])}, about ${f3(r.mix[1])}.`, tex: `\\text{mix}=(${r.mix.map(tx).join(",\\;")})` },
    { title: "Add, and run the network", text: `Add the mix to from’s own ${tup(x)}: (${r.input.map(f3).join(", ")}). The network hasn’t changed at all, but its input has, and now it gives school a chance of ${f3(r.chance)}.`, tex: `(${x.join(",\\;")})+(${r.mix.map(tx).join(",\\;")})=(${r.input.map(tx).join(",\\;")})` },
    { title: "And the town story?", text: `From asks the same question. Town has the key ${tup(t.keys[1])}, so its score is 4 as well and the shares are the same. But town hands over its own value, ${tup(t.values[1])}. The mix is (${t.mix.map(f3).join(", ")}), and the network gives town ${f3(t.chance)}. Two stories, two right answers.`, tex: `\\text{mix}=(${t.mix.map(tx).join(",\\;")})` },
  ];
};

const ALL = selfAttention(rowsOf(SENTENCES.school)), ALL_TOWN = selfAttention(rowsOf(SENTENCES.town)), OPEN = selfAttention(rowsOf(SENTENCES.school), { mask: false }), LAST_ROW = 3;
stepperData["self-attention"] = () => {
  const X = rowsOf(SENTENCES.school), tx = (v) => (v === -Infinity ? "-\\infty" : texOf(f3(v))), whole = (M) => matTex(M.map((r) => r.map((v) => texOf(fmt(v))))), exact = (M) => matTex(M.map((r) => r.map(tx)));
  const q = ALL.Q[LAST_ROW], out = ALL.out[LAST_ROW], run = networkForward(NET, out), p = chancesFor(out), town = chancesFor(ALL_TOWN.out[LAST_ROW]), trip = (v) => `(${v.map(f3).join(", ")})`;
  return [
    { title: "One row for each word", text: `Write the four vectors under each other: ${SENTENCES.school.map((w, i) => `${w} ${tup(X[i])}`).join(", ")}. That’s X.`, tex: `X=${whole(X)}` },
    { title: "All the queries", text: `Multiply X by the query table. The last row is the query of from: ${fmt(X[3][0])} × 2 + ${fmt(X[3][1])} × 0 = ${fmt(q[0])} and ${fmt(X[3][0])} × 2 + ${fmt(X[3][1])} × (−1) = ${fmt(q[1])}. It’s ${tup(q)}, as before.`, tex: `Q=XW_Q=${whole(X)}${whole(ROW_TABLES.Q)}=${whole(ALL.Q)}` },
    { title: "All the keys and values", text: `Two more products. From gets a key and a value as well now, ${tup(ALL.K[3])} and ${tup(ALL.V[3])}, because the others may not see it, but it may look at itself.`, tex: `K=${whole(ALL.K)},\\quad V=${whole(ALL.V)}` },
    { title: "All the scores", text: `Each row of Q meets each key. The row of from is ${listed(ALL.scores[3].map((v) => fmt(v)))}: only school answers its question.`, tex: `QK^{\\top}=${whole(ALL.scores)}` },
    { title: "Divide and hide", text: `Divide every score by √2, and put −∞ wherever a word would look at a later one. The row of from keeps all four, because nothing comes after it.`, tex: exact(ALL.scaled) },
    { title: "Shares", text: `Softmax along each row. Tom has one score left, so its share is 1. From gives ${f3(ALL.shares[3][1])} to school and ${f3(ALL.shares[3][0])} to each of the other three. Every row adds up to 1.`, tex: exact(ALL.shares) },
    { title: "The mix for from", text: `Its four shares times the four values, added up: ${trip(ALL.mix[3])}. Add from’s own ${tup(X[3])}, and the result is ${trip(out)}.`, tex: `${matTex([X[3]])}+${exact([ALL.mix[3]])}=${exact([out])}` },
    { title: "Into the network", text: `The same small network as always. The two sums are ${f3(run.z[0])} and ${f3(run.z[1])}, and ReLU turns the second into 0. The scores are ${f3(run.s[0])} for school and ${f3(run.s[1])} for town. School gets a chance of ${f3(p[0])}, and that’s right.`, tex: `p_{\\text{school}}=${tx(p[0])}` },
    { title: "And with town in the story?", text: `Replace school by town in the second row and run everything again. The shares of from stay the same, but town hands over another value. The result is ${trip(ALL_TOWN.out[3])}, and the network gives town ${f3(town[1])}. Right again.`, tex: `p_{\\text{town}}=${tx(town[1])}` },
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
  pSchool: () => f3(CROSS.p[0]),
  pTown: () => f3(CROSS.p[1]),
  ceLoss: () => f3(CROSS.loss),
  dSchool: () => f3(CROSS.slopes.s[0]),
  dTown: () => f3(CROSS.slopes.s[1]),
  dSchoolBits: () => f3(CROSS.slopes.s[0] / Math.LN2),
  eFactor1: () => f4(secantSlope(Math.exp, 0, 0.1)),
  eFactor2: () => fmt(secantSlope(Math.exp, 0, 0.01), 4),
  eFactor3: () => f4(secantSlope(Math.exp, 0, 0.001)),
  rowFrom: () => tup(lookup(TABLE, WORDS.indexOf("from"))),
  placeFour: () => tup(SPOTS[3]),
  orderA: () => orderSums(["tom", "saw", "ann"]).placed.map((v) => fmt(v)).join(", "),
  orderB: () => orderSums(["ann", "saw", "tom"]).placed.map((v) => fmt(v)).join(", "),
  orderSumA: () => fmt(orderSums(["tom", "saw", "ann"]).sum),
  orderSumB: () => fmt(orderSums(["ann", "saw", "tom"]).sum),
  orderBentA: () => fmt(orderSums(["tom", "saw", "ann"]).bentSum),
  orderBentB: () => fmt(orderSums(["ann", "saw", "tom"]).bentSum),
  blueSees: () => f3(OPEN.shares[2][3]),
  sumFrom: () => tup(wordAt("from", 4)),
  attSchoolRaw: () => f3(tryIdea(RAW, STORIES[0]).chance),
  attSchool: () => f3(tryIdea(DIVIDED, STORIES[0]).chance),
  attTownRaw: () => f3(tryIdea(RAW, STORIES[1]).chance),
  attTown: () => f3(tryIdea(DIVIDED, STORIES[1]).chance),
  slopeRaw: () => f3(shareSlope(tryIdea(RAW, STORIES[0]).shares[1])),
  slopeDiv: () => f3(shareSlope(tryIdea(DIVIDED, STORIES[0]).shares[1])),
  slopeFair: () => f3(shareSlope(tryIdea(DIVIDED, STORIES[0]).shares[1]) / Math.SQRT2),
  avgSchool: () => f3(tryIdea(IDEAS[1], STORIES[0]).chance),
  avgTown: () => f3(tryIdea(IDEAS[1], STORIES[1]).chance),
  fixedMoved: () => f3(tryIdea(IDEAS[2], STORIES[2]).chance),
  rawShares: () => listed(tryIdea(RAW, STORIES[0]).shares.map(f3)),
  divShares: () => listed(tryIdea(DIVIDED, STORIES[0]).shares.map(f3)),
  ...Object.fromEntries(IDEAS.flatMap((d, i) => STORIES.map((st, j) => [`idea${i}${j}`, () => f3(tryIdea(d, st).chance)]))),
  slopeW12: () => fmt(RUN.slopes.W[0][1]),
  nudgeW12: () => fmt(nudgeWeight(NET, INPUT, TARGETS, 0, 1, 0.01)),
  stepSmall: () => fmt(stepped(SMALL).loss, 3),
  stepBig: () => fmt(stepped(BIG).loss, 3),
  slopeOff: () => fmt(reluSlope(-MIDDLE[0])),
});
const texCalcs = { slopeTable: () => `${colTex(RUN.slopes.s)}${matTex([RUN.h])}=${matTex(RUN.slopes.U)}` };

/* ---------- boot ---------- */
const widgetMounts = { branch: branchWidget, bend: bendWidget, "network-backprop": networkBackpropWidget, "p-minus-y": pMinusYWidget, embedding: embeddingWidget, workbench: workbenchWidget, "share-table": shareTableWidget };
// These pages have scripts of their own, fetched there only.
const OWN = { predictor: async () => (await import("./predictor.mjs")).setUpPredictor(), "two-layers": async () => (await import("./why-stack-layers.mjs")).setUpTwoLayers(), stack: async () => (await import("./full-picture.mjs")).setUpFullPicture() };
for (const [widget, setUp] of Object.entries(OWN)) if (document.querySelector(`[data-widget="${widget}"]`)) { const own = await setUp(); Object.assign(widgetMounts, own.widgetMounts); Object.assign(stepperData, own.stepperData); Object.assign(calcs, own.calcs); }
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
