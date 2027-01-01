// Why stack layers? (Module 10): a stored two-layer model on a few bAbI stories, and a worked example with made-up numbers.
// The model's numbers come from stacked-math.mjs (tests/stacked-math.test.mjs) and data/stacked-demo.json (tools/train-stacked.mjs). Nothing is trained here.
import { svg, html, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { stackedModel, encodeWith, answerOf, mostWatched, sentencesAt } from "./stacked-math.mjs";
import { handExample } from "./hand-layers.mjs";

const root = new URL(document.querySelector('meta[name="site-root"]')?.content ?? "./", document.baseURI), url = (path) => new URL(path, root);
const percent = (v) => (v > 0 && v < 0.01 ? "<1%" : v < 1 && v > 0.99 ? ">99%" : `${Math.round(100 * v)}%`);
const text = (parent, x, y, str, attrs = {}) => { const t = svg("text", { x, y, class: "label", ...attrs }, parent); t.textContent = str; return t; };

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

/* ---------- the worked example: numbers we made up, from hand-layers.mjs ---------- */
function handSteps() {
  const r = handExample(), f3 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(3)), list = (v) => `(${v.map(f3).join(", ")})`, [, kitchen, garden, last] = r.lists, look = r.looks[2], own = 4, two = r.both, hid = r.hidden, q = list(two.q), small = (v) => (v < 0.0005 ? "less than 0.001" : f3(v));
  return [
    { title: "What the question asks", text: `Every list has four slots: John, Mary, Daniel, and the number of the sentence. The query of the question’s last word is ${q}. It wants Mary, and it also likes late sentences.`, tex: `\\text{query}=${q}` },
    { title: "Layer 2 alone", text: `Without layer 1, garden has nobody’s name on it, only its sentence: (0, 0, 0, 3). Its score is 4 × 3 = ${r.alone.scores[2]}. Kitchen gets ${r.alone.scores[1]}, and the last office gets 4 × 4 = ${r.alone.scores[3]}. So the last place wins, whoever went there. That’s Daniel’s office, and it’s wrong.`, tex: `18\\cdot 0+4\\cdot 4=${r.alone.scores[3]}` },
    { title: "Layer 1: garden looks back", text: `Now with layer 1 first. Garden asks who is in its own sentence, number 3. The Mary in that sentence gets a score of ${look.q[2]}, and the other five words garden can see, itself included, get 0. Divide by √4 = 2, and Mary has ${look.scaled[own]}.`, tex: `\\frac{${look.q[2]}}{\\sqrt{4}}=${look.scaled[own]}` },
    { title: "Shares in layer 1", text: `Softmax gives that Mary a share of ${f3(look.shares[own])}, and each of the other five ${f3(look.shares[0])}.`, tex: `\\frac{e^{5}}{e^{5}+5}=${f3(look.shares[own])}` },
    { title: "What garden carries now", text: `Each name hands over a 1 in its own slot. Garden adds the mix to its own list and gets ${list(garden)}. Nearly all of it is Mary, and a little comes from the other names. Kitchen does the same and gets ${list(kitchen)}. Daniel’s office gets ${list(last)}.`, tex: `(0,0,0,3)+${list(look.mix)}=${list(garden)}` },
    { title: "Layer 2: the same question again", text: `The query is still ${q}. But now the name counts. Garden scores 18 × ${f3(garden[1])} + 4 × 3 = ${f3(two.scores[2])}, kitchen ${f3(two.scores[1])}, and Daniel’s office only ${f3(two.scores[3])}. (We show three decimals but calculate with all of them, so the last digit can differ from yours.)`, tex: `18\\cdot ${f3(garden[1])}+4\\cdot 3\\approx ${f3(two.scores[2])}` },
    { title: "Shares in layer 2", text: `Divide by 2 and take softmax. Garden gets ${f3(two.shares[2])}, kitchen ${f3(two.shares[1])}, Daniel’s office ${f3(two.shares[3])}, and every other word ${small(Math.max(two.shares[0], ...two.shares.slice(4)))}. Both of Mary’s places stand out, and the later one wins.`, tex: `\\text{share of garden}=${f3(two.shares[2])}` },
    { title: "The answer", text: `Each place hands over a 6 for its own word. Mixed with the shares, that makes ${f3(two.mix[0])} for office, ${f3(two.mix[1])} for kitchen and ${f3(two.mix[2])} for garden. One more softmax, and garden has a chance of ${f3(two.chances[2])}. Right.`, tex: `p_{\\text{garden}}=${f3(two.chances[2])}` },
    { title: "Now hide Mary from garden", text: `One change: in layer 1, garden may not look at the Mary in its own sentence. Its five remaining words share equally, ${f3(r.blocked.shares[0])} each, and it carries ${list(r.blocked.list)}. In layer 2 it scores ${f3(hid.scores[2])}, far below kitchen’s ${f3(hid.scores[1])}. The answer flips to ${hid.answer}, a place where Mary was before.`, tex: `18\\cdot ${f3(r.blocked.list[1])}+4\\cdot 3=${f3(hid.scores[2])}` },
  ];
}

/* ---------- the numbers in the text ---------- */
function numbersOf(stored) {
  const of = (n) => stored.results.find((r) => r.setting === n), one = of("one-plain"), wide = of("one-wide-plain"), two = of("two-plain"), pc = (v) => `${(100 * v).toFixed(1)}%`, whole = (v) => `${Math.round(100 * v)}%`, many = (r) => r.starts[1] - r.starts[0] + 1, count = (r) => `${r.solved} of ${many(r)}`;
  const all = stored.results.flatMap((r) => r.tests).sort((a, b) => a - b), learned = two.tests.filter((v) => v >= 0.95), rest = all.filter((v) => v < 0.95), story = stored.shown.stories[0];
  const range = (k) => { const v = stored.blocking.map((b) => b[k]); return [Math.min(...v), Math.max(...v)]; };
  const calcs = {
    wsStory: () => [...story.facts, story.question].map((f) => f.join(" ").replace(" .", ".")).join(" "), wsPlace: () => story.answer,
    wsScored: () => String(stored.scored), wsLeft: () => String(stored.leftOut), wsLast: () => whole(stored.lastPlace), wsTrain: () => stored.training.questions.toLocaleString("en"), wsSteps: () => stored.training.steps.toLocaleString("en"),
    wsOneN: () => one.numbers.toLocaleString("en"), wsWideN: () => wide.numbers.toLocaleString("en"), wsTwoN: () => two.numbers.toLocaleString("en"),
    wsOneS: () => count(one), wsWideS: () => count(wide), wsTwoS: () => count(two), wsOneA: () => pc(one.average), wsWideA: () => pc(wide.average), wsTwoA: () => pc(two.average),
    wsFailed: () => String(many(two) - two.solved), wsLow: () => pc(Math.min(...learned)), wsHigh: () => pc(Math.max(...learned)), wsGapLow: () => pc(Math.max(...rest)), wsGapHigh: () => pc(Math.min(...learned)),
    wsModels: () => String(stored.blocking.length), wsOpenLow: () => pc(range("open")[0]), wsPersonLow: () => whole(range("person")[0]), wsPersonHigh: () => whole(range("person")[1]), wsControlLow: () => pc(range("control")[0]), wsOther: () => { const r = stored.withAdam.find((x) => x.layers === 2); return String(many(r) - r.solved); },
  };
  return Object.fromEntries(Object.entries(calcs).map(([k, f]) => { const v = f(); return [k, () => v]; }));
}
/** What bootPage needs for this page. Without the stored file the text keeps the numbers it was written with, and the second widget says that it is missing. */
export async function setUpTwoLayers() {
  try {
    const r = await fetch(url("data/stacked-demo.json")); if (!r.ok) throw new Error(`data/stacked-demo.json: ${r.status}`);
    const stored = await r.json();
    return { widgetMounts: { "two-layers": layersWidget(stored) }, stepperData: { "two-layers": handSteps }, calcs: numbersOf(stored) };
  } catch (e) {
    console.warn(e.message); document.querySelectorAll('[data-calc^="ws"]').forEach((el) => el.removeAttribute("data-calc"));
    return { widgetMounts: { "two-layers": (h) => h.append(html("p", { class: "muted", text: "The trained model couldn’t be loaded. Try again later." })) }, stepperData: { "two-layers": handSteps }, calcs: {} };
  }
}
