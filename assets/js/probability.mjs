// Module 5 (probability): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from probability-math.mjs (tests/probability-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import {
  WORDS, BAG, NEXT_WORD, EVENTS, totalCount, countWhere, eventProbability, unionProbability,
  rowTotal, columnTotal, tableTotal, conditional, joint, softmax,
} from "./probability-math.mjs";
import { svg, fmt, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage, stroke, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { MIDDLE_VIEW, drawProbabilityBars, spokenSlider } from "./calculus-shared.mjs";

const f3 = (x) => fmt(x, 3);
const three = (x) => x.toFixed(3);   // three places always, so a column of shares lines up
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

/* ---------- 2. Conditional probability ---------- */
const ROWS = Object.keys(NEXT_WORD), EVERY = tableTotal(NEXT_WORD);
const KEEP = [
  { value: "all", label: "Whole table" },
  ...ROWS.map((r) => ({ value: r, label: `After “${r}”`, row: r })),
  ...WORDS.map((w) => ({ value: w, label: `Next: ${w}`, column: w })),
];
function tableWidget(host) {
  const w = widgetShell({
    title: "Keep a row or a column",
    narrowViewBox: MIDDLE_VIEW,
    description: "A table of invented counts. Its two rows are the word before, “the” or “a”; its four columns are the next word, cat, dog, mat or sky; a last row and a last column hold the totals. Keeping a row or a column tints it and fades the rest. Each count that is kept is shown over the total of what is kept, and that total has a thick outline. The probability this gives for “the” and cat, or for the kept row or column, is written below.",
  });
  let keep = "the";   // the first conditional probability in the text
  const LEFT = 118, FIRST = 194, CW = 62, TOP = 98, RH = 84, x = (c) => FIRST + CW * c, y = (r) => TOP + RH * r;
  const draw = () => {
    const k = KEEP.find((o) => o.value === keep), kept = (r, c) => (!k.row || k.row === r) && (!k.column || k.column === c);
    const total = k.row ? rowTotal(NEXT_WORD, k.row) : k.column ? columnTotal(NEXT_WORD, k.column) : EVERY;
    const c = w.canvas, word = (px, py, str, on = true) => text(c, px, py, str, { "text-anchor": "middle", style: on ? "" : "fill:var(--muted);font-weight:400" });
    c.replaceChildren();
    text(c, x(2), 28, "next word", { "text-anchor": "middle", style: "fill:var(--muted);font-weight:400" });
    text(c, LEFT, TOP - 22, "before", { style: "fill:var(--muted);font-weight:400" });
    const cell = (r, col, str, on, strong) => {
      svg("rect", { x: x(col) + 2, y: y(r) + 2, width: CW - 4, height: RH - 4, rx: 6, style: `fill:var(${on && !strong ? "--hi-row" : "--paper"});stroke:var(${strong ? "--c-burgundy" : "--rule"});stroke-width:${strong ? 4 : 1.5}` }, c);
      word(x(col) + CW / 2, y(r) + RH / 2 + 6, str, on || strong);
    };
    WORDS.forEach((v, i) => word(x(i) + CW / 2, TOP - 22, v, !k.column || k.column === v));
    word(x(4) + CW / 2, TOP - 22, "total", false);
    ROWS.forEach((r, i) => {
      text(c, LEFT, y(i) + RH / 2 + 6, `“${r}”`, { style: !k.row || k.row === r ? "" : "fill:var(--muted);font-weight:400" });
      WORDS.forEach((v, j) => { const on = kept(r, v); cell(i, j, on ? `${NEXT_WORD[r][v]}/${total}` : String(NEXT_WORD[r][v]), on, false); });
      cell(i, 4, String(rowTotal(NEXT_WORD, r)), false, k.row === r);
    });
    text(c, LEFT, y(2) + RH / 2 + 6, "total", { style: "fill:var(--muted);font-weight:400" });
    WORDS.forEach((v, j) => cell(2, j, String(columnTotal(NEXT_WORD, v)), false, k.column === v));
    cell(2, 4, String(EVERY), false, !k.row && !k.column);
    const top = NEXT_WORD[k.row ?? "the"][k.column ?? "cat"];
    const name = k.row ? `P(cat | ${k.row})` : k.column ? `P(the | ${k.column})` : "P(the and cat)";
    setReadoutRows(w.readout, [`Kept: ${total} of ${EVERY} cards`, `${name} = ${top}/${total}`, `As a decimal: ${f3(conditional(top, total))}`]);
  };
  w.controls.append(radios({ legend: "Keep only", name: "table-keep", columns: 2, value: keep, options: KEEP, onChange: (v) => { keep = v; draw(); } }));
  host.append(w.root);
  draw();
}

/* ---------- 3. Categorical distributions and softmax ---------- */
const SCORES = [2, 1, 0, 0];   // invented scores for cat, dog, mat and sky
const add = (list) => list.reduce((s, v) => s + v, 0);
function softmaxWidget(host) {
  const w = widgetShell({
    title: "Scores in, probabilities out",
    narrowViewBox: MIDDLE_VIEW,
    description: "Four upright bars on a scale from 0 to 1, one each for cat, dog, mat and sky. The height of a bar is the probability softmax gives that word, and the number is written above it. Raising one word’s score makes its bar grow and the other three shrink. The total of the powers of e, the chance of cat divided by the chance of dog, and the total of the four bars are written below.",
  });
  const scores = [...SCORES];
  const draw = () => {
    const p = softmax(scores);
    drawProbabilityBars(w.canvas, WORDS.map((name, i) => ({ name, p: p[i], label: three(p[i]) })));
    setReadoutRows(w.readout, [`Powers total: ${f3(add(scores.map(Math.exp)))}`, `cat ÷ dog: ${f3(p[0] / p[1])}`, `Bars total: ${f3(add(p))}`]);
  };
  w.controls.append(...WORDS.map((name, i) =>
    spokenSlider({ label: `${name} score`, min: -3, max: 4, step: 0.5, value: scores[i], format: (v) => fmt(v), onInput: (v) => { scores[i] = v; draw(); } }).el));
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
  given() {
    const both = NEXT_WORD.the.cat, row = rowTotal(NEXT_WORD, "the"), col = columnTotal(NEXT_WORD, "cat");
    const pCat = col / EVERY, pThe = row / EVERY, cGivenT = conditional(both, row), tGivenC = conditional(both, col), and = joint(NEXT_WORD, "the", "cat");
    return [
      { title: "Before any clue", text: `All ${EVERY} cards are possible, and ${col} of them say cat. So P(cat) = ${col}/${EVERY} = ${f3(pCat)}.`, tex: `P(\\text{cat})=\\tfrac{${col}}{${EVERY}}=${pCat}` },
      { title: "Clue: the word before was “the”", text: `Keep the “the” row, which has ${row} cards, and forget the other one. ${both} of the ${row} say cat, so the chance goes up from ${f3(pCat)} to ${f3(cGivenT)}.`, tex: `P(\\text{cat}\\mid\\text{the})=\\tfrac{${both}}{${row}}=${cGivenT}` },
      { title: "A different clue: the card says cat", text: `Start afresh with the full table. This time keep the cat column, ${col} cards, and ask how many of them came after “the”. Again it’s ${both}, but out of ${col}: about ${f3(tGivenC)}.`, tex: `P(\\text{the}\\mid\\text{cat})=\\tfrac{${both}}{${col}}\\approx ${f3(tGivenC)}` },
      { title: "No clue, both at once", text: `How often do “the” and cat turn up together? Nothing has been ruled out, so those ${both} cards are shared among all ${EVERY}: ${f3(and)}.`, tex: `P(\\text{the and cat})=\\tfrac{${both}}{${EVERY}}=${and}` },
      { title: "Build it from two steps", text: `First get “the”: ${row}/${EVERY} = ${f3(pThe)}. Then get cat, given “the”: ${f3(cGivenT)}. Multiply them and out comes ${f3(pThe * cGivenT)}, the same as counting. Going through cat first works too: ${col}/${EVERY} × ${both}/${col} is ${both}/${EVERY} again.`, tex: `${pThe}\\times ${cGivenT}=${pThe * cGivenT}` },
      { title: "Are the two independent?", text: `If the word before made no difference, we could multiply P(the) by the plain P(cat): ${f3(pThe)} × ${f3(pCat)} = ${fmt(pThe * pCat, 4)}. The real figure is ${f3(and)}. They differ, so the two events are dependent.`, tex: `${pThe}\\times ${pCat}=${fmt(pThe * pCat, 4)}\\neq ${and}` },
    ];
  },
  softmax() {
    const powers = SCORES.map(Math.exp), all = add(powers), p = softmax(SCORES), logs = [Math.log(4), Math.log(2), 0, 0], q = softmax(logs);
    return [
      { title: "Raise e to each score", text: `The scores are ${SCORES.join(", ")}. e² is about ${three(powers[0])} and e¹ is about ${three(powers[1])}. A score of 0 gives e⁰ = ${f3(powers[2])}, not 0, so mat and sky are still in the race.`, tex: `e^2\\approx ${three(powers[0])},\\quad e^1\\approx ${three(powers[1])},\\quad e^0=${f3(powers[2])}` },
      { title: "Add them up", text: `${three(powers[0])} + ${three(powers[1])} + ${f3(powers[2])} + ${f3(powers[3])} = ${three(all)}. This is the amount to be shared out, and all four words use it.`, tex: `${three(powers[0])}+${three(powers[1])}+${f3(powers[2])}+${f3(powers[3])}=${three(all)}` },
      { title: "Divide each by the total", text: `Cat gets ${three(powers[0])} ÷ ${three(all)} = ${three(p[0])}. Dog gets ${three(p[1])}. Mat and sky get ${three(p[2])} each.`, tex: `\\dfrac{${three(powers[0])}}{${three(all)}}\\approx ${three(p[0])}` },
      { title: "Check the demands", text: `Nothing is negative, the order of the scores has been kept, and equal scores have equal chances. Before rounding, the four add up to ${f3(add(p))}.`, tex: `${p.map(three).join("+")}\\approx ${f3(add(p))}` },
      { title: "A list with a known answer", text: `Now use the scores ln 4, ln 2, 0 and 0. Raising e to them undoes the logarithms and leaves 4, 2, 1 and 1, with a total of ${f3(add(logs.map(Math.exp)))}. Divide, and you get ${q.map(f3).join(", ")}: the bag of cards, this time made from scores.`, tex: `\\dfrac{e^{\\ln 4}}{e^{\\ln 4}+e^{\\ln 2}+1+1}=\\dfrac{4}{8}=${f3(q[0])}` },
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
Object.assign(calcs, {
  pCat: () => f3(columnTotal(NEXT_WORD, "cat") / EVERY),
  catGivenThe: () => f3(conditional(NEXT_WORD.the.cat, rowTotal(NEXT_WORD, "the"))),
  theGivenCat: () => f3(conditional(NEXT_WORD.the.cat, columnTotal(NEXT_WORD, "cat"))),
  theAndCat: () => f3(joint(NEXT_WORD, "the", "cat")),
  ifIndependent: () => fmt((rowTotal(NEXT_WORD, "the") / EVERY) * (columnTotal(NEXT_WORD, "cat") / EVERY), 4),
});
Object.assign(calcs, {
  pow0: () => three(Math.exp(SCORES[0])),
  pow1: () => three(Math.exp(SCORES[1])),
  pow2: () => f3(Math.exp(SCORES[2])),
  powSum: () => three(add(SCORES.map(Math.exp))),
  soft0: () => three(softmax(SCORES)[0]),
  soft1: () => three(softmax(SCORES)[1]),
  soft2: () => three(softmax(SCORES)[2]),
});
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { bag: bagWidget, table: tableWidget, softmax: softmaxWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
