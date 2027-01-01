// The full picture (Module 10): the parts of a decoder-only stack, and "Why stack layers?" with a stored two-layer model on a few bAbI stories.
// The model's numbers come from stacked-math.mjs (tests/stacked-math.test.mjs) and data/stacked-demo.json (tools/train-stacked.mjs). Nothing is trained here.
import { svg, html, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { stackedModel, encodeWith, answerOf, mostWatched, sentencesAt } from "./stacked-math.mjs";
import { allowedScores } from "./attention-math.mjs";

const root = new URL(document.querySelector('meta[name="site-root"]')?.content ?? "./", document.baseURI), url = (path) => new URL(path, root);
const percent = (v) => (v > 0 && v < 0.01 ? "<1%" : v < 1 && v > 0.99 ? ">99%" : `${Math.round(100 * v)}%`);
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

/* ---------- two layers at work ---------- */
const HIDE = [["none", "nothing"], ["person", "the person"], ["verb", "the word after the person"]];
const layersWidget = (stored) => (host) => {
  const { model: size, vocabulary, stories, tables } = stored.shown, model = stackedModel(1, size), encode = encodeWith(vocabulary);
  for (const k in tables) model.P[k].set(tables[k]);
  const g = widgetShell({
    title: "Two layers answer a question", narrowViewBox: "96 0 448 400",
    description: "The sentences of a short story stand below each other, one in each row, with the question in the last row. Each row shows the person, the word after it and the place; small words are left out. Under each person, a teal bar shows how much the place in the same row looks at that person in layer 1. Under each place, a burgundy bar shows how much the end of the question looks at that place in layer 2. A word that is hidden is crossed out.",
  });
  g.controls.before(html("p", { class: "muted map-legend" }, ...["Teal, layer 1: place to person", "Burgundy, layer 2: question to place", "Crossed out: hidden in layer 1"].map((t) => html("span", { text: t }))));
  let k = 0, hide = "none";
  const X = [168, 312, 464], BAR = 92;
  const draw = () => {
    const q = stories[k], item = encode(q), at = mostWatched(model, item), rows = sentencesAt(q), picked = rows.find((s) => s.place === at), blocked = hide === "none" || !picked ? [] : [{ layer: 1, at, from: picked[hide] }];
    const o = model.run(item, null, blocked), last = item.ids.length - 1, one = o.shares[0], two = o.shares[1], share = (t, i, j) => t[i * o.places + j], best = answerOf(o.p), c = g.canvas;
    c.replaceChildren();
    rows.forEach((s, r) => {
      const y = 42 + 72 * r;
      [[s.person, "teal", share(one, s.place, s.person)], [s.verb, null, 0], [s.place, "burgundy", share(two, last, s.place)]].forEach(([word, color, v], i) => {
        text(c, X[i], y, vocabulary[item.ids[word]], { "text-anchor": "middle", style: `font-weight:${i === 1 ? 400 : 600}` });
        if (color) { svg("rect", { x: X[i] - BAR / 2, y: y + 10, width: BAR, height: 9, style: "fill:none;stroke:var(--line-strong);stroke-width:1" }, c); svg("rect", { x: X[i] - BAR / 2, y: y + 10, width: BAR * v, height: 9, style: `fill:var(--c-${color})` }, c); }
        if (blocked[0]?.from === word) svg("path", { d: `M${X[i] - 40} ${y - 18}L${X[i] + 40} ${y + 6}M${X[i] - 40} ${y + 6}L${X[i] + 40} ${y - 18}`, style: "stroke:var(--c-ochre);stroke-width:3" }, c);
      });
    });
    svg("line", { x1: 112, x2: 528, y1: 306, y2: 306, class: "axis" }, c);
    text(c, 320, 348, q.question.join(" "), { "text-anchor": "middle" });
    setReadoutRows(g.readout, [`Answer: ${vocabulary[best]} ${best === item.answer ? "✓" : "✗"}`, `Its chance: ${percent(o.p[best])}`, `Right answer: ${q.answer}`]);
  };
  g.controls.append(
    radios({ legend: "Story", name: "layers-story", value: "0", columns: 2, options: stories.map((_, i) => ({ value: String(i), label: String(i + 1) })), onChange: (v) => { k = Number(v); draw(); } }),
    radios({ legend: "In layer 1, hide from the picked place", name: "layers-hide", value: hide, options: HIDE.map(([value, label]) => ({ value, label })), onChange: (v) => { hide = v; draw(); } }));
  host.append(g.root); draw();
};

/* ---------- the numbers in the text ---------- */
const HEADS = 8, DECODER_LAYERS = 6;   // the original Transformer: Vaswani et al., 2017, sections 3.1 and 3.2.2
function numbersOf(stored) {
  const of = (n) => stored.results.find((r) => r.setting === n), one = of("one-plain"), wide = of("one-wide-plain"), two = of("two-plain"), pc = (v) => `${(100 * v).toFixed(1)}%`, whole = (v) => `${Math.round(100 * v)}%`, many = (r) => r.starts[1] - r.starts[0] + 1, count = (r) => `${r.solved} of ${many(r)}`;
  const all = stored.results.flatMap((r) => r.tests).sort((a, b) => a - b), learned = two.tests.filter((v) => v >= 0.95), rest = all.filter((v) => v < 0.95), story = stored.shown.stories[0], ten = allowedScores(4);
  const range = (k) => { const v = stored.blocking.map((b) => b[k]); return [Math.min(...v), Math.max(...v)]; };
  const calcs = {
    fpTen: () => String(ten), fpHeads: () => String(HEADS * ten), fpStack: () => String(DECODER_LAYERS * HEADS * ten),
    fpStory: () => [...story.facts, story.question].map((f) => f.join(" ").replace(" .", ".")).join(" "), fpPlace: () => story.answer,
    fpScored: () => String(stored.scored), fpLeft: () => String(stored.leftOut), fpLast: () => whole(stored.lastPlace), fpTrain: () => stored.training.questions.toLocaleString("en"), fpSteps: () => stored.training.steps.toLocaleString("en"),
    fpOneN: () => one.numbers.toLocaleString("en"), fpWideN: () => wide.numbers.toLocaleString("en"), fpTwoN: () => two.numbers.toLocaleString("en"),
    fpOneS: () => count(one), fpWideS: () => count(wide), fpTwoS: () => count(two), fpOneA: () => pc(one.average), fpWideA: () => pc(wide.average), fpTwoA: () => pc(two.average),
    fpFailed: () => String(many(two) - two.solved), fpLow: () => pc(Math.min(...learned)), fpHigh: () => pc(Math.max(...learned)), fpGapLow: () => pc(Math.max(...rest)), fpGapHigh: () => pc(Math.min(...learned)),
    fpModels: () => String(stored.blocking.length), fpOpenLow: () => pc(range("open")[0]), fpPersonLow: () => whole(range("person")[0]), fpPersonHigh: () => whole(range("person")[1]), fpControlLow: () => pc(range("control")[0]), fpOther: () => { const r = stored.withAdam.find((x) => x.layers === 2); return String(many(r) - r.solved); },
  };
  return Object.fromEntries(Object.entries(calcs).map(([k, f]) => { const v = f(); return [k, () => v]; }));
}
/** What bootPage needs for this page. Without the stored file the text keeps the numbers it was written with, and the second widget says that it is missing. */
export async function setUpFullPicture() {
  try {
    const r = await fetch(url("data/stacked-demo.json")); if (!r.ok) throw new Error(`data/stacked-demo.json: ${r.status}`);
    const stored = await r.json();
    return { widgetMounts: { stack: stackWidget, "two-layers": layersWidget(stored) }, stepperData: {}, calcs: numbersOf(stored) };
  } catch (e) {
    console.warn(e.message); document.querySelectorAll("[data-calc]").forEach((el) => el.removeAttribute("data-calc"));
    return { widgetMounts: { stack: stackWidget, "two-layers": (h) => h.append(html("p", { class: "muted", text: "The trained model couldn’t be loaded. Try again later." })) }, stepperData: {}, calcs: {} };
  }
}
