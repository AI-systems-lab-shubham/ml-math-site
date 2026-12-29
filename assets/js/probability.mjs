// Module 5 (probability): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from probability-math.mjs (tests/probability-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import { WORDS, BAG, EVENTS, totalCount, countWhere, eventProbability, unionProbability } from "./probability-math.mjs";
import { svg, fmt, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage, stroke, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { MIDDLE_VIEW } from "./calculus-shared.mjs";

const f3 = (x) => fmt(x, 3);
const says = (...words) => (w) => words.includes(w);

/* ---------- 1. Probability basics ---------- */
const CARDS = WORDS.flatMap((w) => Array(BAG[w]).fill(w)), ALL = totalCount(BAG);
function bagWidget(host) {
  const w = widgetShell({
    title: "Two events, one bag",
    narrowViewBox: MIDDLE_VIEW,
    description: "Eight word cards in two rows: four say cat, two say dog, one says mat and one says sky. A solid teal ring marks every card that fits the first event, and a dashed ochre ring inside it marks every card that fits the second. A card that fits both has two rings. The number of cards in each event, in both and in either is written below.",
  });
  let first = "t", second = "thing";   // the overlap in the text: only mat has both
  const draw = () => {
    const a = EVENTS[first].test, b = EVENTS[second].test, n = (test) => countWhere(BAG, test);
    w.canvas.replaceChildren();
    CARDS.forEach((word, i) => {
      const x = 112 + 106 * (i % 4), y = 30 + 178 * Math.floor(i / 4), inA = a(word), inB = b(word);
      svg("rect", { x, y, width: 98, height: 162, rx: 10, style: "fill:var(--paper);stroke:var(--line-strong);stroke-width:1.5" }, w.canvas);
      if (inA) svg("rect", { x: x + 5, y: y + 5, width: 88, height: 152, rx: 8, style: stroke("teal", 5) }, w.canvas);
      if (inB) svg("rect", { x: x + 14, y: y + 14, width: 70, height: 134, rx: 6, style: stroke("ochre", 4, "stroke-dasharray:9 6") }, w.canvas);
      text(w.canvas, x + 49, y + 87, word, { "text-anchor": "middle", style: inA || inB ? "" : "fill:var(--muted);font-weight:400" });
    });
    const [na, nb, both, either] = [a, b, (c) => a(c) && b(c), (c) => a(c) || b(c)].map(n);
    setReadoutRows(w.readout, [`First: ${na} of ${ALL}`, `Second: ${nb} of ${ALL}`, `Both: ${both} of ${ALL}`, `Either: ${na} + ${nb} − ${both} = ${either}`]);
  };
  const options = Object.entries(EVENTS).map(([value, e]) => ({ value, label: e.label }));
  w.controls.append(
    radios({ legend: "First event: solid ring", name: "bag-first", columns: 2, value: first, options, onChange: (v) => { first = v; draw(); } }),
    radios({ legend: "Second event: dashed ring", name: "bag-second", columns: 2, value: second, options, onChange: (v) => { second = v; draw(); } }),
  );
  host.append(w.root);
  draw();
}

/* ---------- worked examples (steppers) ---------- */
const stepperData = {
  bag() {
    const P = (test) => eventProbability(BAG, test), n = (test) => countWhere(BAG, test), { t, thing } = EVENTS;
    const both = (w) => t.test(w) && thing.test(w), list = WORDS.map((w) => P(says(w)));
    return [
      { title: "One word", text: `How likely is dog? ${n(says("dog"))} of the ${ALL} cards say it, and every card is as easy to grab as any other. Divide: ${n(says("dog"))} ÷ ${ALL} = ${f3(P(says("dog")))}.`, tex: `P(\\text{dog})=\\tfrac{${n(says("dog"))}}{${ALL}}=${P(says("dog"))}` },
      { title: "Not that word", text: `You could count the cards that don’t say dog. It’s quicker to start from all of them, 1, and take away the share that do: 1 − ${f3(P(says("dog")))} = ${f3(1 - P(says("dog")))}.`, tex: `P(\\text{not dog})=1-${P(says("dog"))}=${1 - P(says("dog"))}` },
      { title: "One word or another", text: `Mat or sky? A card can’t say both, so nothing is counted twice and the shares add: ${f3(P(says("mat")))} + ${f3(P(says("sky")))} = ${f3(P(says("mat", "sky")))}.`, tex: `P(\\text{mat or sky})=${P(says("mat"))}+${P(says("sky"))}=${P(says("mat", "sky"))}` },
      { title: "Two events that share a card", text: `Now “has a t” or “not an animal”. The first covers ${n(t.test)} cards and the second ${n(thing.test)}, and mat is in both. So add the shares and take the overlap off once: ${f3(P(t.test))} + ${f3(P(thing.test))} − ${f3(P(both))} = ${f3(unionProbability(BAG, t.test, thing.test))}.`, tex: `${P(t.test)}+${P(thing.test)}-${P(both)}=${unionProbability(BAG, t.test, thing.test)}` },
      { title: "Get there another way", text: `Which cards fit neither description? The word would need to have no t and be an animal, and that’s dog. So “t or not an animal” is the same event as “not dog”, and the second step already gave us ${f3(1 - P(says("dog")))}. The two routes agree.`, tex: `P(\\text{not dog})=${1 - P(says("dog"))}` },
      { title: "Does the whole list add up?", text: `Write down all four words with their probabilities: ${list.map(f3).join(", ")}. The total is ${f3(list.reduce((s, v) => s + v, 0))}, so every card is accounted for.`, tex: `${list.join("+")}=${list.reduce((s, v) => s + v, 0)}` },
    ];
  },
};

/* ---------- numbers quoted in the prose ---------- */
const calcs = {
  notCat: () => f3(1 - eventProbability(BAG, says("cat"))),
  dogOrMat: () => f3(unionProbability(BAG, says("dog"), says("mat"))),
  tOrThing: () => f3(unionProbability(BAG, EVENTS.t.test, EVENTS.thing.test)),
  allWords: () => f3(WORDS.reduce((s, w) => s + eventProbability(BAG, says(w)), 0)),
};
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { bag: bagWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
