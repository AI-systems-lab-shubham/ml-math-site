// Module 7 (information theory): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from information-math.mjs (tests/information-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import { surprise, averageSurprise, crossEntropy, NATS_PER_BIT } from "./information-math.mjs";
import { BAG, NEXT_WORD, WORDS, eventProbability, rowTotal, columnTotal, tableTotal, conditional, joint } from "./probability-math.mjs";
import { svg, html, fmt, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage, stroke, fillOf, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { MIDDLE_VIEW, drawCurveWithTangent, drawProbabilityBars, spokenSlider } from "./calculus-shared.mjs";

const f3 = (x) => fmt(x, 3);
const three = (x) => x.toFixed(3);   // three places always: an amount in nats next to its bits
const bits = (x) => `${f3(x)} ${x === 1 ? "bit" : "bits"}`;
const bitsTex = (p) => `${f3(surprise(p))}\\text{ ${surprise(p) === 1 ? "bit" : "bits"}}`;
const pOf = (w) => eventProbability(BAG, (v) => v === w);

/* ---------- 1. Surprise ---------- */
const P_STEP = 0.005;
function surpriseWidget(host) {
  const g = widgetShell({
    title: "From probability to surprise",
    narrowViewBox: MIDDLE_VIEW,
    description: "A curve on a grid. The probability p runs across from 0 to 1 and the surprise runs up from 0 to 8. The curve is very high near p = 0, falls steeply at first and then more and more gently, and meets the bottom at p = 1. Three small rings on it mark the words from the bag: cat at one half, dog at one quarter, mat and sky at one eighth. A large point can be moved along the curve, with dashed lines to both axes. The probability and the surprise in bits and in nats are written below.",
  });
  let p = pOf("cat"), unit = "bits", scale = null;
  const win = { xMin: 0, xMax: 1, yMin: 0, yMax: 8, xStep: 0.25, yStep: 2, left: 152, right: 524, top: 24, bottom: 336 };
  const draw = () => {
    const c = g.canvas, high = (v) => surprise(v, unit);
    // Near p = 0 the curve has no top: a finite height far outside the window keeps the line drawable.
    const s = scale = drawCurveWithTangent(c, { curve: { fn: (v) => Math.min(high(v), 100), slope: () => null }, win, x: p, h: 0, names: { x: "", y: "" } }), { sx, sy } = s;
    text(c, sx(0) + 26, sy(win.yMax) + 16, `surprise (${unit})`);   // clear of the point at the smallest p
    text(c, (win.left + win.right) / 2, 386, "probability p", { "text-anchor": "middle" });
    svg("polyline", { points: `${sx(0)},${sy(high(p))} ${sx(p)},${sy(high(p))} ${sx(p)},${sy(0)}`, style: stroke("burgundy", 2, "stroke-dasharray:6 5") }, s.plot);
    for (const [v, name] of [[pOf("cat"), "cat"], [pOf("dog"), "dog"], [pOf("mat"), "mat, sky"]]) {
      svg("circle", { cx: sx(v), cy: sy(high(v)), r: 5, style: `fill:var(--paper);stroke:var(--c-teal);stroke-width:2.5` }, c);
      text(c, sx(v) + 12, sy(high(v)) - 10, name, { style: "fill:var(--c-teal);stroke:var(--paper);stroke-width:6;paint-order:stroke" });
    }
    svg("circle", { cx: sx(p), cy: sy(high(p)), r: 9, style: `${fillOf("navy")};stroke:var(--paper);stroke-width:2` }, c);
    svg("circle", { "data-point": "", cx: sx(p), cy: sy(high(p)), r: 32, style: "fill:transparent;cursor:ew-resize;touch-action:none" }, c);
    setReadoutRows(g.readout, [`p = ${f3(p)}`, `In bits: ${f3(surprise(p))}`, `In nats: ${f3(surprise(p, "nats"))}`]);
  };
  const forP = spokenSlider({ label: "Probability p", min: P_STEP, max: 1, step: P_STEP, value: p, format: f3, onInput: (v) => { p = v; draw(); } });
  g.controls.append(forP.el, radios({ legend: "Height of the curve in", name: "surprise-unit", columns: 2, value: unit, options: [{ value: "bits", label: "bits" }, { value: "nats", label: "nats" }], onChange: (v) => { unit = v; draw(); } }));
  // Dragging the point sets the slider.
  let held = false;
  g.canvas.addEventListener("pointerdown", (ev) => {
    if (ev.target.dataset?.point === undefined) return;
    held = true; g.canvas.setPointerCapture(ev.pointerId); ev.preventDefault();
  });
  g.canvas.addEventListener("pointermove", (ev) => {
    if (!held) return;
    const at = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(g.canvas.getScreenCTM().inverse());
    const v = (at.x - scale.sx(0)) / (scale.sx(1) - scale.sx(0)), next = String(Math.min(1, Math.max(P_STEP, Math.round(v / P_STEP) * P_STEP)));
    if (Number(next) !== p) { forP.input.value = next; forP.input.dispatchEvent(new Event("input", { bubbles: true })); }
  });
  for (const stop of ["pointerup", "pointercancel"]) g.canvas.addEventListener(stop, () => { held = false; });
  host.append(g.root);
  draw();
}

/* ---------- 2. Cross-entropy ---------- */
const TRUE = WORDS.map(pOf), REVERSED = [...TRUE].reverse(), EQUAL = WORDS.map(() => 1 / WORDS.length);   // the invented shares after “the”, and two other predictions
const COUNTS = WORDS.map((w) => BAG[w]), SEEN = COUNTS.reduce((s, n) => s + n, 0);
const totalBits = (q) => COUNTS.reduce((s, n, i) => s + n * surprise(q[i]), 0);
const BARS_NARROW = "96 24 448 364";   // MIDDLE_VIEW without the empty strips above and below the bars; site.css gives the drawing the same shape
function crossEntropyWidget(host) {
  const g = widgetShell({
    title: "Your prediction against the true shares",
    narrowViewBox: BARS_NARROW,
    description: "Four upright bars on a scale from 0 to 1, one each for cat, dog, mat and sky. The height of a bar is the probability you predict for that word, and the number is written above it. A dashed ochre frame around each bar shows how often the word really comes: one half, one quarter, one eighth and one eighth. Giving one word more parts makes its bar grow and the other three shrink. The average surprise in bits and in nats, and the lowest average possible, are written below.",
  });
  const parts = WORDS.map(() => 1);   // equal predictions: 2 bits, not the Predict answer
  const draw = () => {
    const all = parts.reduce((s, v) => s + v, 0), q = parts.map((v) => v / all);
    drawProbabilityBars(g.canvas, WORDS.map((name, i) => ({ name, p: q[i], label: three(q[i]), mark: TRUE[i] })));
    setReadoutRows(g.readout, [`Average: ${bits(crossEntropy(TRUE, q))}`, `In nats: ${f3(crossEntropy(TRUE, q, "nats"))}`, `Lowest possible: ${bits(crossEntropy(TRUE, TRUE))}`]);
  };
  g.controls.before(html("p", { class: "muted map-legend" }, ...["Bar: your prediction", "Dashed frame: the true share"].map((t) => html("span", { text: t }))));
  g.controls.append(...WORDS.map((name, i) =>
    spokenSlider({ label: `${name} parts`, min: 1, max: 8, step: 1, value: parts[i], format: String, onInput: (v) => { parts[i] = v; draw(); } }).el));
  host.append(g.root);
  draw();
}

/* ---------- worked examples (steppers) ---------- */
const EVERY = tableTotal(NEXT_WORD), pThe = rowTotal(NEXT_WORD, "the") / EVERY, pCatAnywhere = columnTotal(NEXT_WORD, "cat") / EVERY;
const catGivenThe = conditional(NEXT_WORD.the.cat, rowTotal(NEXT_WORD, "the")), theAndCat = joint(NEXT_WORD, "the", "cat");
const stepperData = {
  surprise() {
    const [cat, dog, mat] = ["cat", "dog", "mat"].map(pOf), both = cat * dog;
    return [
      { title: "Count the halvings", text: `You draw dog, which had the probability ¼. From 1 to ½ to ¼ is two halvings, so the surprise is ${bits(surprise(dog))}. The logarithm finds the same count with a minus sign, and we take the sign off.`, tex: `-\\log_2\\tfrac{1}{4}=${f3(surprise(dog))}\\text{ bits}` },
      { title: "A rarer word", text: `You draw mat, with the probability ⅛. That’s one more halving, so one more bit: ${bits(surprise(mat))}.`, tex: `-\\log_2\\tfrac{1}{8}=${f3(surprise(mat))}\\text{ bits}` },
      { title: "The same draw in nats", text: `Use the natural logarithm this time: −ln ⅛ is about ${three(surprise(mat, "nats"))} nats. You could also convert, because one bit is about ${three(NATS_PER_BIT)} nats and there are ${f3(surprise(mat))} of them. The event hasn’t changed, only the unit.`, tex: `\\begin{gathered}-\\ln\\tfrac{1}{8}=${f3(surprise(mat))}\\times\\ln 2\\\\[4pt]\\approx ${three(surprise(mat, "nats"))}\\text{ nats}\\end{gathered}` },
      { title: "Two independent draws", text: `Draw cat, put the card back, then draw dog. The second draw knows nothing of the first, so the probabilities multiply: ½ × ¼ = ⅛. The surprise of the pair is ${bits(surprise(both))}, and that’s ${bits(surprise(cat))} for cat plus ${bits(surprise(dog))} for dog.`, tex: `\\begin{gathered}-\\log_2\\left(\\tfrac{1}{2}\\times\\tfrac{1}{4}\\right)\\\\[4pt]=${f3(surprise(cat))}+${f3(surprise(dog))}=${f3(surprise(both))}\\text{ bits}\\end{gathered}` },
      { title: "Two events that are linked", text: `Now the invented table from Conditional probability, with its ${EVERY} cards. “The” had the probability ½, and cat after “the” has ½ as well. Together that’s ¼, or ${bits(surprise(theAndCat))}: ${f3(surprise(pThe))} for “the”, plus ${f3(surprise(catGivenThe))} for cat once you know about “the”.`, tex: `\\begin{gathered}-\\log_2 P(\\text{the})=${bitsTex(pThe)}\\\\[4pt]-\\log_2 P(\\text{cat}\\mid\\text{the})=${bitsTex(catGivenThe)}\\\\[4pt]${f3(surprise(pThe))}+${f3(surprise(catGivenThe))}=${f3(surprise(theAndCat))}\\text{ bits}\\end{gathered}` },
      { title: "What if you ignore the link?", text: `In the full table cat has the probability 3/8, and −log₂(3/8) is about ${three(surprise(pCatAnywhere))} bits. Add that to the ${bits(surprise(pThe))} for “the” and you get ${three(surprise(pThe) + surprise(pCatAnywhere))} bits, which is too much. Plain surprises add only when the events are independent. Otherwise, use the probability that takes the first event into account.`, tex: `${f3(surprise(pThe))}+${three(surprise(pCatAnywhere))}\\approx ${three(surprise(pThe) + surprise(pCatAnywhere))}\\neq ${f3(surprise(theAndCat))}\\text{ bits}` },
    ];
  },
  crossEntropy() {
    const sum = (q) => COUNTS.map((n, i) => `${n} × ${f3(surprise(q[i]))}`).join(" + "), parts = (q) => COUNTS.map((n, i) => f3(n * surprise(q[i]))).join("+");
    const avg = (q) => f3(crossEntropy(TRUE, q)), nats = (q) => f3(crossEntropy(TRUE, q, "nats"));
    return [
      { title: "One known answer", text: `You predict cat ½, dog ¼, mat ⅛ and sky ⅛, and the next word is dog. Look up what you gave to dog, ¼, and take its surprise: ${bits(surprise(TRUE[1]))}. Nothing else goes into the score.`, tex: `-\\log_2\\tfrac{1}{4}=${f3(surprise(TRUE[1]))}\\text{ bits}` },
      { title: "All eight words, the total", text: `Keep the same prediction for all ${SEEN} words. Cat comes ${COUNTS[0]} times at ${bits(surprise(TRUE[0]))} each, dog ${COUNTS[1]} times at ${bits(surprise(TRUE[1]))}, and mat and sky once each at ${bits(surprise(TRUE[2]))}: ${sum(TRUE)} = ${totalBits(TRUE)} bits in total.`, tex: `${parts(TRUE)}=${totalBits(TRUE)}\\text{ bits}` },
      { title: "The average", text: `Divide the total by the ${SEEN} words: ${totalBits(TRUE)} ÷ ${SEEN} = ${avg(TRUE)} bits per word. In nats that’s about ${nats(TRUE)}. Your prediction matched the true shares exactly, so this is as good as it gets.`, tex: `\\tfrac{${totalBits(TRUE)}}{${SEEN}}=${avg(TRUE)}\\text{ bits}\\approx ${nats(TRUE)}\\text{ nats}` },
      { title: "The same numbers in reverse", text: `Now somebody predicts cat ⅛, dog ⅛, mat ¼ and sky ½. The common words have become the expensive ones: ${sum(REVERSED)} = ${totalBits(REVERSED)} bits in total, and ${avg(REVERSED)} bits on average (about ${nats(REVERSED)} nats).`, tex: `\\begin{gathered}${parts(REVERSED)}=${totalBits(REVERSED)}\\\\[4pt]\\tfrac{${totalBits(REVERSED)}}{${SEEN}}=${avg(REVERSED)}\\text{ bits}\\end{gathered}` },
      { title: "No opinion at all", text: `A third person gives every word ¼. Then every word costs ${bits(surprise(EQUAL[0]))}, whichever it is, so the average is ${avg(EQUAL)} bits (about ${nats(EQUAL)} nats). That beats the reversed list: a wrong opinion can be worse than none.`, tex: `-\\log_2\\tfrac{1}{4}=${avg(EQUAL)}\\text{ bits}` },
      { title: "Compare the three", text: `In bits: ${avg(TRUE)} for the matching list, ${avg(EQUAL)} for the equal one and ${avg(REVERSED)} for the reversed one. Lower is better. Even the best one isn’t 0, and that’s no mistake in the prediction. After “the” the next word really is uncertain, and nobody can predict that away.`, tex: `${avg(TRUE)}<${avg(EQUAL)}<${avg(REVERSED)}\\text{ bits}` },
    ];
  },
};

/* ---------- numbers quoted in the prose ---------- */
const calcs = {
  sCat: () => f3(surprise(pOf("cat"))),
  sDog: () => f3(surprise(pOf("dog"))),
  sMat: () => f3(surprise(pOf("mat"))),
  sThreeEighths: () => three(surprise(pCatAnywhere)),
  bitInNats: () => three(NATS_PER_BIT),
  dogNats: () => three(surprise(pOf("dog"), "nats")),
  pinBits: () => fmt(surprise(1 / 10000), 1),
};
Object.assign(calcs, {
  ceTotal: () => String(totalBits(TRUE)),
  ceMatch: () => f3(crossEntropy(TRUE, TRUE)),
  ceMatchNats: () => f3(crossEntropy(TRUE, TRUE, "nats")),
  ceReversed: () => f3(crossEntropy(TRUE, REVERSED)),
  ceEqual: () => f3(crossEntropy(TRUE, EQUAL)),
  ceEqualNats: () => f3(crossEntropy(TRUE, EQUAL, "nats")),
  ceSwapped: () => f3(crossEntropy(EQUAL, TRUE)),
  spamBits: () => three(surprise(0.01)),
  trapRight: () => f3(averageSurprise([0.5, 0.125])),
  trapWrong: () => three(surprise((0.5 + 0.125) / 2)),
  honestP: () => three(TRUE.reduce((s, p) => s + p * p, 0)),
  perplexityEqual: () => f3(2 ** crossEntropy(TRUE, EQUAL)),
});
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { surprise: surpriseWidget, "cross-entropy": crossEntropyWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
