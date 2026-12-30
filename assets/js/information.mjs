// Module 7 (information theory): widgets, worked examples and the numbers quoted in the prose.
// Every number comes from information-math.mjs (tests/information-math.test.mjs). The Predict, Spot it, reveal and
// Explain-it-back items are data: data/checks/<concept-id>.json, drawn by checks.mjs.
import { surprise, NATS_PER_BIT } from "./information-math.mjs";
import { BAG, NEXT_WORD, WORDS, eventProbability, rowTotal, columnTotal, tableTotal, conditional, joint } from "./probability-math.mjs";
import { svg, fmt, radios, widgetShell, setReadoutRows } from "./widgets.mjs";
import { bootPage, stroke, fillOf, text } from "./linalg-shared.mjs";
import { renderChecks } from "./checks.mjs";
import { MIDDLE_VIEW, drawCurveWithTangent, spokenSlider } from "./calculus-shared.mjs";

const f3 = (x) => fmt(x, 3);
const three = (x) => x.toFixed(3);   // three places always: an amount in nats next to its bits
const bits = (x) => `${f3(x)} ${x === 1 ? "bit" : "bits"}`;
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
    const s = scale = drawCurveWithTangent(c, { curve: { fn: (v) => Math.min(high(v), 100), slope: () => null }, win, x: p, h: 0, names: { x: "", y: `surprise (${unit})` } }), { sx, sy } = s;
    text(c, (win.left + win.right) / 2, 386, "probability p", { "text-anchor": "middle" });
    svg("polyline", { points: `${sx(0)},${sy(high(p))} ${sx(p)},${sy(high(p))} ${sx(p)},${sy(0)}`, style: stroke("burgundy", 2, "stroke-dasharray:6 5") }, s.plot);
    for (const [v, name] of [[pOf("cat"), "cat"], [pOf("dog"), "dog"], [pOf("mat"), "mat, sky"]]) {
      svg("circle", { cx: sx(v), cy: sy(high(v)), r: 5, style: `fill:var(--paper);stroke:var(--c-teal);stroke-width:2.5` }, c);
      text(c, sx(v) + 12, sy(high(v)) - 10, name, { style: "fill:var(--c-teal);stroke:var(--paper);stroke-width:6;paint-order:stroke" });
    }
    svg("circle", { cx: sx(p), cy: sy(high(p)), r: 9, style: `${fillOf("navy")};stroke:var(--paper);stroke-width:2` }, c);
    svg("circle", { "data-point": "", cx: sx(p), cy: sy(high(p)), r: 24, style: "fill:transparent;cursor:ew-resize;touch-action:none" }, c);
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

/* ---------- worked examples (steppers) ---------- */
const EVERY = tableTotal(NEXT_WORD), pThe = rowTotal(NEXT_WORD, "the") / EVERY, pCatAnywhere = columnTotal(NEXT_WORD, "cat") / EVERY;
const catGivenThe = conditional(NEXT_WORD.the.cat, rowTotal(NEXT_WORD, "the")), theAndCat = joint(NEXT_WORD, "the", "cat");
const stepperData = {
  surprise() {
    const [cat, dog, mat] = ["cat", "dog", "mat"].map(pOf), both = cat * dog;
    return [
      { title: "Count the halvings", text: `You draw dog, which had the probability ¼. From 1 to ½ to ¼ is two halvings, so the surprise is ${bits(surprise(dog))}. The logarithm finds the same count with a minus sign, and we take the sign off.`, tex: `-\\log_2\\tfrac{1}{4}=${f3(surprise(dog))}\\text{ bits}` },
      { title: "A rarer word", text: `You draw mat, with the probability ⅛. That’s one more halving, so one more bit: ${bits(surprise(mat))}.`, tex: `-\\log_2\\tfrac{1}{8}=${f3(surprise(mat))}\\text{ bits}` },
      { title: "The same draw in nats", text: `Use the natural logarithm this time: −ln ⅛ is about ${three(surprise(mat, "nats"))} nats. You could also convert, because one bit is about ${three(NATS_PER_BIT)} nats and there are ${f3(surprise(mat))} of them. The event hasn’t changed, only the unit.`, tex: `-\\ln\\tfrac{1}{8}=${f3(surprise(mat))}\\times\\ln 2\\approx ${three(surprise(mat, "nats"))}\\text{ nats}` },
      { title: "Two independent draws", text: `Draw cat, put the card back, then draw dog. The second draw knows nothing of the first, so the probabilities multiply: ½ × ¼ = ⅛. The surprise of the pair is ${bits(surprise(both))}, and that’s ${bits(surprise(cat))} for cat plus ${bits(surprise(dog))} for dog.`, tex: `-\\log_2\\left(\\tfrac{1}{2}\\times\\tfrac{1}{4}\\right)=${f3(surprise(cat))}+${f3(surprise(dog))}=${f3(surprise(both))}\\text{ bits}` },
      { title: "Two events that are linked", text: `Now the invented table from Conditional probability, with its ${EVERY} cards. “The” had the probability ½, and cat after “the” has ½ as well. Together that’s ¼, or ${bits(surprise(theAndCat))}: ${f3(surprise(pThe))} for “the”, plus ${f3(surprise(catGivenThe))} for cat once you know about “the”.`, tex: `-\\log_2 P(\\text{the})-\\log_2 P(\\text{cat}\\mid\\text{the})=${f3(surprise(pThe))}+${f3(surprise(catGivenThe))}=${f3(surprise(theAndCat))}\\text{ bits}` },
      { title: "What if you ignore the link?", text: `In the full table cat has the probability 3/8, and −log₂(3/8) is about ${three(surprise(pCatAnywhere))} bits. Add that to the ${bits(surprise(pThe))} for “the” and you get ${three(surprise(pThe) + surprise(pCatAnywhere))}, which is too much. Plain surprises add only when the events are independent. Otherwise, use the probability that takes the first event into account.`, tex: `${f3(surprise(pThe))}+${three(surprise(pCatAnywhere))}\\approx ${three(surprise(pThe) + surprise(pCatAnywhere))}\\neq ${f3(surprise(theAndCat))}` },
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
const texCalcs = {};

/* ---------- boot ---------- */
const widgetMounts = { surprise: surpriseWidget };
const { predictions } = await renderChecks();
bootPage({ widgetMounts, stepperData, predictions, calcs, texCalcs });
