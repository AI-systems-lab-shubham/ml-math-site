// The full picture (Module 10): the parts of a decoder-only stack, one at a time.
import { svg, html, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { allowedScores } from "./attention-math.mjs";

const root = new URL(document.querySelector('meta[name="site-root"]')?.content ?? "./", document.baseURI), url = (path) => new URL(path, root);
const text = (parent, x, y, str, attrs = {}) => { const t = svg("text", { x, y, class: "label", ...attrs }, parent); t.textContent = str; return t; };

/* ---------- the stack ---------- */
const M = "modules/10-capstone/";
const PARTS = [
  { box: "word + place", name: "Word and place", job: "Each token becomes a list of numbers: its row in the embedding table, with numbers for its place added.", demo: "yes", lesson: ["Embeddings and word order", `${M}embeddings/`] },
  { box: "attention", name: "Attention", job: "Every token looks at itself and at the earlier ones, and fetches a mix of their values. This is the only part where tokens exchange anything.", demo: "yes, once", lesson: ["Self-attention in full", `${M}self-attention/`] },
  { box: "add, normalise", name: "Add, after attention", job: "What went into the attention is added to what came out. Then each token’s list is brought back to a standard size.", demo: "it adds, no more", lesson: ["Self-attention in full", `${M}self-attention/`] },
  { box: "small network", name: "Small network", job: "Two layers with a bend between them work on each token’s list by itself. All the tokens share the same weights.", demo: "no", lesson: ["A neuron and a small network", `${M}network/`] },
  { box: "add, normalise", name: "Add, after the network", job: "The same again: what went into the small network is added to its output, and the sum is normalised.", demo: "no", lesson: ["Slopes over several paths", `${M}several-paths/`] },
  { box: "scores", name: "Scores", job: "One last table turns each token’s list into a score for every token in the vocabulary.", demo: "yes", lesson: ["Matrix-vector and matrix-matrix multiplication", "modules/01-linear-algebra/matmul/"] },
  { box: "softmax", name: "Softmax", job: "The scores become chances for the next token. In training, p − y then starts the way back.", demo: "yes", lesson: ["Softmax with cross-entropy", `${M}p-minus-y/`] },
];
const LEFT = 206, WIDE = 200, HIGH = 36, STEP = 53, TOP = 24, mid = LEFT + WIDE / 2;
function stackWidget(host) {
  const g = widgetShell({
    title: "The stack, part by part", narrowViewBox: "96 0 448 400",
    description: "Seven boxes in a column, joined by arrows that point down: word and place, attention, add and normalise, small network, add and normalise, scores, softmax. A dashed frame holds the four boxes from attention to the second add and normalise, and beside it stands the word repeat. Two arrows on the left leave the column, one before the attention and one before the small network. Each goes around its box and comes back in at the add and normalise below it. The chosen box has a thick outline.",
  });
  let pick = 1;
  const job = html("p", { class: "stack-note" }), where = html("p", { class: "stack-where muted" });
  g.controls.after(job, where);
  const draw = () => {
    const c = g.canvas, y = (i) => TOP + STEP * i, down = (x, y1, y2) => { svg("line", { x1: x, y1, x2: x, y2: y2 - 7, style: "stroke:var(--c-navy);stroke-width:1.5" }, c); svg("polygon", { points: `${x},${y2} ${x - 5},${y2 - 9} ${x + 5},${y2 - 9}`, style: "fill:var(--c-navy)" }, c); };
    c.replaceChildren();
    svg("rect", { x: LEFT - 58, y: y(1) - 12, width: WIDE + 72, height: 3 * STEP + HIGH + 21, rx: 10, style: "fill:none;stroke:var(--line-strong);stroke-width:1.5;stroke-dasharray:6 5" }, c);
    text(c, LEFT + WIDE + 24, y(2) + 46, "repeat", { style: "font-weight:400" });
    PARTS.forEach((p, i) => {
      const on = i === pick;
      svg("rect", { x: LEFT, y: y(i), width: WIDE, height: HIGH, rx: 8, style: `fill:var(--paper);stroke:var(--c-${on ? "burgundy" : "navy"});stroke-width:${on ? 4 : 1.5}` }, c);
      text(c, mid, y(i) + 24, p.box, { "text-anchor": "middle", style: `font-weight:${on ? 600 : 400}` });
      if (i) down(mid, y(i - 1) + HIGH, y(i));
    });
    for (const i of [1, 3]) {   // the way around
      const from = y(i) - 6, to = y(i + 1) + HIGH / 2, x = LEFT - 34;
      svg("path", { d: `M${mid} ${from}H${x}V${to}H${LEFT - 8}`, style: "fill:none;stroke:var(--c-teal);stroke-width:3" }, c);
      svg("polygon", { points: `${LEFT - 1},${to} ${LEFT - 11},${to - 6} ${LEFT - 11},${to + 6}`, style: "fill:var(--c-teal)" }, c);
    }
    const p = PARTS[pick]; job.textContent = p.job;
    where.replaceChildren("You met it in ", html("a", { href: url(p.lesson[1]).href, text: p.lesson[0] }), ".");
    setReadoutRows(g.readout, [p.name, `In our demo: ${p.demo}`]);
  };
  g.controls.append(radios({ legend: "Part", name: "stack-part", value: String(pick), columns: 2, options: PARTS.map((p, i) => ({ value: String(i), label: p.name })), onChange: (v) => { pick = Number(v); draw(); } }));
  host.append(g.root); draw();
}

/* ---------- the numbers in the text ---------- */
const HEADS = 8, DECODER_LAYERS = 6, ten = allowedScores(4);   // the original Transformer: Vaswani et al., 2017, sections 3.1 and 3.2.2
export const setUpFullPicture = () => ({ widgetMounts: { stack: stackWidget }, stepperData: {}, calcs: { fpTen: () => String(ten), fpHeads: () => String(HEADS * ten), fpStack: () => String(DECODER_LAYERS * HEADS * ten) } });
