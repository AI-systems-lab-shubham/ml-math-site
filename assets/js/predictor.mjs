// The live demo of the tiny next-word predictor (Module 10): training with a loss chart and scores, a story with its gap, a look underneath, and the training text.
// The worker (predictor-worker.mjs) trains and sends the weights; this page puts them into its own copy of the models, so every number shown comes from predictor-math.mjs.
// Nothing starts by itself, and no start is promised to work: at the end the page checks the score and says what it found.
import { svg, html, fmt, radios, widgetShell, setReadoutRows, drawAxes } from "./widgets.mjs";
import { attentionModel, windowModel, countNumbers, passed, traceAnswer, averageTopShare, hidingTest } from "./predictor-math.mjs";
import { buildStories, fingerprint, lowestLoss, evenPick } from "./story-math.mjs";
import { DEMO, PLACES_KEPT } from "./predictor-setup.mjs";

const root = new URL(document.querySelector('meta[name="site-root"]')?.content ?? "./", document.baseURI), url = (path) => new URL(path, root);
const STEPS = DEMO.attention.training.steps, SLOW = 45;   // seconds; above this the page suggests the trained model first
const LESSONS = { attention: "modules/10-capstone/inventing-attention/", softmax: "modules/05-probability/softmax/", self: "modules/10-capstone/self-attention/", loss: "modules/07-information-theory/cross-entropy/", rate: "modules/06-optimisation/learning-rate/", gap: "modules/10-capstone/p-minus-y/" };
const f3 = (v) => { const t = v.toFixed(3); return Number(t) === 0 ? "0" : t.replace("-", "−"); };
const percent = (v) => (v > 0 && v < 0.01 ? "<1%" : v < 1 && v > 0.99 ? ">99%" : `${Math.round(100 * v)}%`);
const line = (color, width, dash = "") => `fill:none;stroke:var(--c-${color});stroke-width:${width}${dash && `;stroke-dasharray:${dash}`}`;
const label = (parent, x, y, str, attrs = {}) => { const t = svg("text", { x, y, class: "label", ...attrs }, parent); t.textContent = str; return t; };
const button = (text) => html("button", { type: "button", class: "button-secondary button-small", text });
const getJson = async (path) => { const r = await fetch(url(path)); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); };

/** Everything the parts share. phase: idle, training, paused, done, stuck, away (the numbers ran away), trained (the stored model). Listeners are called after every change. */
function makeDemo(patterns) {
  const S = buildStories(patterns), V = S.vocabulary.length, listeners = [];
  const demo = { S, V, patterns, phase: "idle", start: 1, step: 0, losses: [], score: null, pace: null, note: "", noteLink: null, noWorker: false, models: null, listeners };
  const tell = () => { if (demo.phase !== "away") demo.noteLink = null; listeners.forEach((f) => f()); };
  let worker = null;
  const fresh = () => { demo.models = { window: windowModel(demo.start, { V, ...DEMO.window.model }), attention: attentionModel(demo.start, { V, places: PLACES_KEPT, ...DEMO.attention.model }) }; demo.step = 0; demo.losses = []; demo.score = null; demo.pace = null; };
  const load = (tables) => { for (const k in tables) for (const name in tables[k]) demo.models[k].P[name].set(tables[k][name]); };
  const stop = () => { worker?.terminate(); worker = null; };
  const broken = () => { stop(); demo.noWorker = true; demo.showTrained("Your browser can’t run the training here, so this is a model we trained earlier."); };
  const ear = ({ data }) => {
    if (data.type === "pace") demo.pace = data.seconds;
    if (data.type === "update" || data.type === "done") { demo.step = data.step; load(data.tables); if (data.score) demo.score = data.score; if (data.loss) demo.losses.push([data.step, ...data.loss]); }
    if (data.type === "away") {   // the chart keeps the last good losses; there is no score, because there is no model any more
      stop(); demo.phase = "away"; demo.step = data.step; demo.score = null; demo.noteLink = ["Learning rate", LESSONS.rate];
      demo.note = `This run broke off at step ${data.step}. Its steps were too large, and the numbers ran away until the computer couldn’t hold them. There’s no result to show. The reason is in `;
    }
    if (data.type === "done") {
      const s = data.score.attention, n = S.testIds.length, ok = passed(s, n); demo.phase = ok ? "done" : "stuck"; stop();
      demo.note = ok ? `Training is finished. With attention: ${s.place} of ${n} places and ${s.colour} of ${n} colours right. Now try the stories below.`
        : `This run got stuck. With attention: ${s.place} of ${n} places and ${s.colour} of ${n} colours right. Training starts from random numbers, and some starts don’t find the way.`;
    }
    tell();
  };
  Object.assign(demo, {
    train() {
      if (demo.phase === "paused") { demo.phase = "training"; demo.note = "Training goes on."; worker.postMessage({ type: "resume" }); return tell(); }
      if (demo.phase !== "idle") { if (demo.phase !== "trained") demo.start++; fresh(); }
      try { worker = new Worker(url("assets/js/predictor-worker.mjs"), { type: "module" }); } catch { return broken(); }
      worker.addEventListener("message", ear); worker.addEventListener("error", broken); worker.addEventListener("messageerror", broken);
      demo.phase = "training"; demo.note = `Training from random start ${demo.start}.`; worker.postMessage({ type: "start", seed: demo.start, patterns }); return tell();
    },
    pause(why = "Paused. Press Continue to go on.") { if (demo.phase !== "training") return; demo.phase = "paused"; demo.note = why; worker.postMessage({ type: "pause" }); tell(); },
    reset() { stop(); if (demo.phase !== "idle") demo.start++; demo.phase = "idle"; fresh(); demo.note = `Back to untrained. The next run uses random start ${demo.start}.`; tell(); },
    async showTrained(note = "This is a model we trained earlier with the same program. The chart shows its training.") {
      let t;
      try { t = await getJson("data/trained-demo.json"); if (t.patterns !== fingerprint(patterns)) throw new Error("data/trained-demo.json was made from other story patterns"); }
      catch (e) { console.warn(e.message); demo.note = "The trained model couldn’t be loaded. Try again later, or train one here."; return tell(); }
      stop(); fresh(); load(t.shown.tables); demo.phase = "trained"; demo.step = STEPS; demo.losses = t.shown.losses; demo.score = t.shown.score; demo.note = note; tell();
    },
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) demo.pause("Paused, because this tab was out of sight. Press Continue to go on."); });
  fresh(); demo.note = "Not trained yet, so the guesses below are nearly random. Press Train both when you’re ready.";
  return demo;
}

/* ---------- training: the chart, the buttons, the score ---------- */
const TOP_BITS = 2, bits = (v) => (v > 99 ? "over 99" : v.toFixed(2));
export function trainingWidget(host, demo) {
  const g = widgetShell({
    title: "Train both models",
    description: "A line chart. Training steps run across, from 0 to the end of training. The average surprise per word, in bits, runs up from 0 to 2; lower is better. A dashed navy line shows the model without attention and a solid burgundy line shows the model with attention. Both lines come in from above the chart after a few steps. The lines grow while the models train. The score, the state of the training and the time left are written below.",
  });
  g.readout.setAttribute("aria-live", "off");   // it changes ten times a second; the note below is what gets announced
  g.root.classList.add("predictor");
  const legend = html("p", { class: "muted map-legend" }, html("span", { text: "Up: surprise per word, in bits" }), html("span", { text: "Navy, dashed: without attention" }), html("span", { text: "Burgundy: with attention" }));
  const main = button("Train both"), over = button("Start over"), stored = button("Show a trained model");
  const note = html("p", { class: "predictor-note", role: "status" }), scoreBox = html("div", { class: "number-tables is-one" });
  main.addEventListener("click", () => (demo.phase === "training" ? demo.pause() : demo.train()));
  over.addEventListener("click", () => demo.reset()); stored.addEventListener("click", () => demo.showTrained());
  g.controls.append(html("div", { class: "button-row predictor-buttons" }, main, over, stored));
  g.controls.before(legend); g.controls.after(note, scoreBox);
  const NAMES = { idle: "Train both", training: "Pause", paused: "Continue", done: "Try another start", stuck: "Try another start", away: "Try another start", trained: "Train both" };
  const draw = () => {
    g.canvas.replaceChildren();
    const { sx, sy, plot } = drawAxes(g.canvas, { xMin: 0, xMax: STEPS, yMin: 0, yMax: TOP_BITS, xStep: 300, yStep: 0.5, left: 72, right: 584, bottom: 352 });
    [["navy", 1, "9 6"], ["burgundy", 2, ""]].forEach(([color, i, dash]) => { if (demo.losses.length > 1) svg("polyline", { points: demo.losses.map((l) => `${sx(l[0]).toFixed(1)},${sy(Math.min(l[i], 3 * TOP_BITS)).toFixed(1)}`).join(" "), style: line(color, 3.5, dash) }, plot); });
    main.textContent = NAMES[demo.phase]; main.hidden = demo.noWorker; over.hidden = demo.noWorker;
    const said = demo.note + (demo.noteLink ? `${demo.noteLink[0]}.` : "");
    if (note.textContent !== said) note.replaceChildren(demo.note, ...(demo.noteLink ? [html("a", { href: url(demo.noteLink[1]).href, text: demo.noteLink[0] }), "."] : []));   // the same words again would be announced again
    const s = demo.score, of = (m, q) => (s ? String(s[m][q]) : null), last = demo.losses.at(-1);
    scoreBox.replaceChildren(scoreTable([["Where from?", of("window", "place"), of("attention", "place")], ["What colour?", of("window", "colour"), of("attention", "colour")]]));
    const left = demo.pace === null ? null : Math.max(0, Math.round((demo.pace * (STEPS - demo.step)) / STEPS));
    setReadoutRows(g.readout, [
      demo.phase === "trained" ? "Trained earlier" : `Step ${demo.step} of ${STEPS}`,
      last ? `Surprise: ${bits(last[1])}, ${bits(last[2])}` : "Surprise: no steps yet",
      demo.phase === "training" && left !== null ? (demo.pace > SLOW ? `About ${left} s: slow here` : `About ${left} s left`) : demo.phase === "trained" || demo.phase === "idle" ? `${countNumbers(demo.models.window)} and ${countNumbers(demo.models.attention)} weights` : `Random start ${demo.start}`,
    ]);
  };
  // Once, on a slow device: suggest the trained model. The training itself goes on.
  let hinted = false;
  demo.listeners.push(() => { if (!hinted && demo.phase === "training" && demo.pace > SLOW) { hinted = true; demo.note = "Training will take a while on this device. It goes on, but you can also press Show a trained model."; } draw(); });
  host.append(g.root); draw();
}
function scoreTable(rows) {
  return html("table", { class: "number-table" }, html("caption", { text: "Right answers on 60 stories kept out of training" }),
    html("thead", {}, html("tr", {}, html("td", {}), html("th", { scope: "col", text: "without" }), html("th", { scope: "col", text: "with" }))),
    html("tbody", {}, ...rows.map(([name, ...v]) => html("tr", {}, html("th", { scope: "row", text: name }), ...v.map((x) => html("td", { text: x ?? "·" }))))));
}

/* ---------- one story and its gap ---------- */
const QUESTIONS = { place: "Where from?", colour: "What colour?" };
export function storyWidget(host, demo) {
  const { S, V } = demo;
  const g = widgetShell({
    title: "What comes next?",
    narrowViewBox: "96 0 448 400",
    description: "A bar chart with five words that could fill the gap in the story, one below the other. Each word has two bars: a navy outlined bar for the chance given by the model without attention, and a filled burgundy bar for the model with attention. The chance is written beside each bar, and the right word has a tick. The story and its gap stand below the chart, and behind each word is a shade that shows how much attention looks at it.",
  });
  g.root.classList.add("predictor");
  let k = 0, ask = "place", all = false;
  const story = html("p", { class: "predictor-story" }), key = html("p", { class: "muted map-legend" }, ...["Outlined bar: without attention", "Filled bar: with attention", "Shaded word: attention looks here", "Underlined: all the other model sees"].map((t) => html("span", { text: t })));
  const next = button("Another story"), under = html("details", { class: "predictor-under" }, html("summary", { text: "Look underneath" })), inside = html("div");
  g.controls.before(key, story); g.readout.before(under);
  next.addEventListener("click", () => { k = (k + 1) % S.testIds.length; draw(); });
  g.controls.append(radios({ legend: "The question", name: "predictor-ask", value: ask, options: Object.entries(QUESTIONS).map(([value, text]) => ({ value, label: text })), onChange: (v) => { ask = v; draw(); } }),
    html("div", { class: "control" }, html("span", { class: "control-label", text: "60 stories, none seen in training" }), html("div", { class: "button-row" }, next)));
  host.append(g.root);

  const look = () => {
    const ids = S.testIds[k], i = ids.lastIndexOf(S.ask[ask]), right = ids[i + 1], w = demo.models.window.run(ids), a = demo.models.attention.run(ids);
    return { ids, i, right, w, a, chance: (o, word) => o.p[i * V + word], share: (j) => a.shares[i * a.places + j], score: (j) => a.scores[i * a.places + j] };
  };
  // After a run whose numbers ran away, or while they are doing so, a model has no answer. Then the chart says that and shows no number.
  const sound = (r) => demo.phase !== "away" && [r.w.p, r.a.p, r.a.scores, r.a.h].every((t) => t.every(Number.isFinite));
  const draw = () => {
    const r = look(), ok = sound(r), options = (ask === "place" ? demo.patterns.places : demo.patterns.colours).map((w) => S.number.get(w)), c = g.canvas;
    c.replaceChildren();
    options.forEach((id, n) => {
      const y = 26 + 76 * n;
      if (!ok) { label(c, 196, y + 32, S.vocabulary[id], { "text-anchor": "end", style: "font-weight:400" }); label(c, 208, y + 32, "no answer", { style: "font-weight:400" }); return; }
      const wide = (v) => Math.max(1.5, 250 * v), one = r.chance(r.w, id), two = r.chance(r.a, id);
      label(c, 196, y + 32, `${id === r.right ? "✓ " : ""}${S.vocabulary[id]}`, { "text-anchor": "end", style: `font-weight:${id === r.right ? 600 : 400}` });
      svg("rect", { x: 208, y, width: wide(one), height: 20, style: "fill:var(--paper);stroke:var(--c-navy);stroke-width:2" }, c);
      svg("rect", { x: 208, y: y + 27, width: wide(two), height: 22, style: "fill:var(--c-burgundy)" }, c);
      label(c, 218 + wide(one), y + 16, percent(one), { style: "font-weight:400" });
      label(c, 218 + wide(two), y + 44, percent(two), { style: "font-weight:600" });
    });
    let most = 1;
    for (let j = 1; j <= r.i; j++) if (r.share(j) > r.share(most)) most = j;
    story.replaceChildren(...r.ids.slice(1, r.i + 1).flatMap((id, n) => {
      const j = n + 1, el = html("span", { class: j > r.i - 3 ? "word is-near" : "word", text: S.vocabulary[id] });
      el.style.setProperty("--share", `${ok ? Math.round(100 * r.share(j)) : 0}%`);
      return [el, " "];
    }), html("span", { class: "gap", text: "?" }), html("span", { class: "sr-only", text: "the gap" }));
    // While the numbers run, nothing here is read out; after that, a new story or question is.
    g.readout.setAttribute("aria-live", demo.phase === "training" ? "off" : "polite");
    setReadoutRows(g.readout, [`Story ${k + 1}. Answer: ${S.vocabulary[r.right]}`, ...(ok ? [`Most looked at: ${S.vocabulary[r.ids[most]]}`, `Share of that: ${percent(r.share(most))}`] : ["No answer: the numbers", "of this run ran away"])]);
    if (under.open) detail(r, ok);
  };
  const link = (text, path) => html("a", { href: url(path).href, text });
  const list = (table, row, d) => { const v = Array.from(table.slice(row * d, row * d + d)); return `(${(all ? v : v.slice(0, 4)).map((x) => fmt(x, 2)).join(", ")}${all ? "" : ", …"})`; };
  const tick = html("input", { type: "checkbox", id: "predictor-all", name: "predictor-all" });
  tick.addEventListener("change", () => { all = tick.checked; detail(look()); });
  const facts = html("dl", { class: "predictor-facts" }), rows = html("div", { class: "predictor-rows" }), sum = html("dl", { class: "predictor-facts" });
  const title = html("p", { class: "predictor-sub" });
  inside.append(title, facts, html("label", { class: "radio-row", for: "predictor-all" }, tick, html("span", { text: `Show all ${demo.models.attention.d} numbers of each list` })),
    html("p", { class: "predictor-sub", text: "Every word it can see" }), html("p", { class: "muted predictor-how" }, "Each row gives the word, its ", link("score", LESSONS.attention), " and its ", link("share", LESSONS.softmax), ". Open a row for its key and its value."), rows,
    html("p", { class: "predictor-sub", text: "And the result" }), sum,
    html("p", { class: "muted predictor-how", text: "Nobody chose these numbers, and a single one has no meaning you could name." }));
  const put = (dl, pairs) => dl.replaceChildren(...pairs.flatMap(([name, value]) => [html("dt", {}, name), html("dd", { text: value })]));
  // Rows are kept and refilled, so that an open row stays open, and keyboard focus stays put, while the numbers change.
  const parts = [...inside.children], lost = html("p", { class: "muted", text: "There’s nothing to look at: the numbers of this run ran away. Try another start, or show the trained model." });
  const detail = (r, ok = sound(r)) => {
    if (ok !== (inside.firstChild !== lost)) inside.replaceChildren(...(ok ? parts : [lost]));   // only when it changes, so that focus stays put
    if (!ok) return;
    const { d } = r.a, word = S.vocabulary[r.right], p = r.chance(r.a, r.right);
    title.textContent = `The model with attention, at “${S.vocabulary[r.ids[r.i]]}”`;
    put(facts, [[link("Query", LESSONS.attention), list(r.a.q, r.i, d)]]);
    while (rows.children.length > r.i + 1) rows.lastChild.remove();
    while (rows.children.length < r.i + 1) rows.append(html("details", {}, html("summary", {}, html("span", { class: "chev", "aria-hidden": "true" }), html("span", { class: "w" }), html("span", { class: "s" }), html("span", { class: "a" })), html("dl", { class: "predictor-facts" })));
    [...rows.children].forEach((row, j) => {
      const [, w, s, a] = row.firstChild.children; w.textContent = j === 0 ? "(start)" : S.vocabulary[r.ids[j]]; s.textContent = fmt(r.score(j), 2); a.textContent = r.share(j) < 0.0005 ? "<0.001" : f3(r.share(j));   // never 0: softmax gives every word something
      row.style.setProperty("--share", `${(100 * r.share(j)).toFixed(1)}%`);
      put(row.lastChild, [["Key", list(r.a.k, j, d)], ["Value", list(r.a.v, j, d)]]);
    });
    const mix = r.a.h.slice(r.i * d, r.i * d + d).map((v, a) => v - r.a.x[r.i * d + a]);
    put(sum, [[link("Mix", LESSONS.self), list(mix, 0, d)], [html("span", { text: `Chance of “${word}”` }), f3(p)], [link("Loss at this word", LESSONS.loss), `${f3(-Math.log2(p) + 0)} bits`], [link("p − y for its score", LESSONS.gap), f3(p - 1)]]);
  };
  // Its links and rows exist only while it is open.
  under.addEventListener("toggle", () => { if (under.open) { under.append(inside); detail(look()); } else inside.remove(); });
  demo.listeners.push(draw); draw();
}

/* ---------- the training text ---------- */
const PAGE = 20;
export function trainingText(host, demo) {
  const field = html("input", { type: "text", id: "predictor-find", name: "predictor-find", autocomplete: "off", spellcheck: "false" }), count = html("p", { class: "muted", role: "status" }), items = html("ol", { class: "predictor-text" }), more = button(`Show ${PAGE} more`);
  let shown = PAGE;
  const draw = () => {
    const f = field.value.trim().toLowerCase(), hits = demo.S.training.filter((s) => !f || ` ${s.text} `.includes(` ${f} `));
    count.textContent = `${hits.length} of ${demo.S.training.length} stories${f ? ` with “${f}”` : ""}${hits.length > shown ? `, the first ${shown} shown` : ""}`;
    items.replaceChildren(...hits.slice(0, shown).map((s) => html("li", {}, ...(f && !f.includes(" ") ? s.text.split(" ").flatMap((w) => [w === f ? html("mark", { text: w }) : w, " "]) : [s.text]))));
    more.hidden = hits.length <= shown;
  };
  field.addEventListener("input", () => { shown = PAGE; draw(); });
  more.addEventListener("click", () => { const at = shown; shown += PAGE; draw(); const li = items.children[at]; li.tabIndex = -1; li.focus(); });
  host.replaceChildren(html("div", { class: "control" }, html("label", { for: "predictor-find", text: "Find a word in the stories" }), field), count, items, more);
  draw();
}

/* ---------- the worked example and the numbers in the text: all from the stored model and the stored results ---------- */
const root32 = Math.sqrt(DEMO.attention.model.d);
function storedNumbers(patterns, stored) {
  const S = buildStories(patterns), V = S.vocabulary.length, a = attentionModel(1, { V, places: PLACES_KEPT, ...DEMO.attention.model }), w = windowModel(1, { V, ...DEMO.window.model });
  for (const [k, m] of [["attention", a], ["window", w]]) for (const name in stored.shown.tables[k]) m.P[name].set(stored.shown.tables[k][name]);
  const ids = S.testIds[0], i = ids.lastIndexOf(S.ask.colour), t = traceAnswer(a, ids, i), other = traceAnswer(a, ids, ids.lastIndexOf(S.ask.place)), top = averageTopShare(a, S.testIds, S.ask), hide = hidingTest(a, S.testIds, S.ask), word = (j) => S.vocabulary[ids[j]], right = S.vocabulary[t.right], plainChance = w.run(ids).p[i * V + t.right];
  const four = (v) => `(${v.slice(0, 4).map((x) => fmt(x, 2)).join(", ")}, …)`, f2 = (v) => fmt(v, 2), result = (name) => stored.results.find((r) => r.setting === name), low = lowestLoss(patterns), tex = (v) => v.replaceAll("−", "-");
  const best = t.wordScores.map((_, k) => k).slice(1).sort((x, y) => t.wordScores[y] - t.wordScores[x]).slice(0, 3), small = (v) => (v < 0.0005 ? "less than 0.001" : f3(v)), near1 = (v) => (v > 0.9995 ? "more than 0.999" : f3(v));
  const steps = [
    { title: "The query at the gap", text: `The word before the gap is ${word(i)}. Its row and its place row are added, and the query table turns the sum into 32 numbers. The query begins ${four(t.query)}. Nobody chose these numbers, and a single one has no meaning you could name.` },
    { title: "The key of the colour", text: `Every word of the story has a key. The one of ${word(t.most)}, near the start, begins ${four(t.key)}.` },
    { title: "The score", text: `Multiply the query and the key pair by pair, and add all 32 products. The first is ${f2(t.query[0])} × ${t.key[0] < 0 ? `(${f2(t.key[0])})` : f2(t.key[0])}, about ${f2(t.query[0] * t.key[0])}. All together they make ${f2(t.scores[t.most])}. The next best word is ${t.second === 0 ? "the start marker" : `“${word(t.second)}”`}, with ${f2(t.scores[t.second])}.`, tex: `\\mathbf{q}\\cdot\\mathbf{k}\\approx ${tex(f2(t.scores[t.most]))}` },
    { title: "Divide by √32", text: `The two scores become ${f2(t.scaled[t.most])} and ${f2(t.scaled[t.second])}. They’re still about ${(t.scaled[t.most] - t.scaled[t.second]).toFixed(1)} apart.`, tex: `\\dfrac{${tex(f2(t.scores[t.most]))}}{\\sqrt{32}}\\approx ${tex(f2(t.scaled[t.most]))}` },
    { title: "The shares", text: `Softmax gives ${word(t.most)} a share of ${near1(t.shares[t.most])}, and the next best word gets ${small(t.shares[t.second])}. All the shares together add up to 1.` },
    { title: "The mix", text: `Nearly all of the mix is the value of ${word(t.most)}. It begins ${four(t.mix)}. Add it to what ${word(i)} already had, and you get ${four(t.h)}.` },
    { title: "A score for every word", text: `The last table gives each of the ${V} words in the list a score. The three highest are ${best.map((k) => `${S.vocabulary[k]} ${f2(t.wordScores[k])}`).join(", ")}.` },
    { title: "Chance and loss", text: `Softmax once more: the chance of ${right} is ${near1(t.chance)}. The right word is ${right}, so the loss here is −log₂ of that chance, about ${f3(t.bits)} bits, and the slope for its score is p − y = ${f3(t.chance)} − 1 = ${f3(t.gap)}. There’s hardly anything left to correct.`, tex: `-\\log_2 p\\approx ${tex(f3(t.bits))}` },
    { title: "And the model without attention?", text: `All it sees is “${word(i - 2)} ${word(i - 1)} ${word(i)}”. It gives ${right} a chance of ${f3(plainChance)}. There are ${patterns.colours.length} colours, so an even guess would be ${f3(1 / patterns.colours.length)}. It has learned that a colour comes next, but not which one.` },
  ];
  const demo = result("demo"), whole = stored.results.find((r) => r.setting.startsWith("whole-story")), share = (r, q) => `${Math.round((100 * r[q]) / S.testIds.length)}%`;
  const calcs = {
    tpPassed: () => String(demo.passed), tpFresh: () => String(demo.starts[1] - demo.starts[0] + 1), tpTried: () => String(stored.tried.attention.length),
    tpRate: () => fmt(DEMO.attention.training.rate), tpRateWindow: () => fmt(DEMO.window.training.rate),
    tpStory: () => ids.slice(1, i + 1).map((k) => S.vocabulary[k]).join(" ").replaceAll(" .", "."), tpScore: () => f2(t.scores[t.most]), tpRoot: () => f2(root32), tpScaled: () => f2(t.scaled[t.most]), tpShare: () => f3(t.shares[t.most]), tpTopColour: () => top.colour.toFixed(2), tpTopPlace: () => top.place.toFixed(2), tpHidePlace: () => String(hide.place.answer), tpHideColour: () => String(hide.colour.answer), tpOpenPlace: () => String(hide.place.open), tpOpenColour: () => String(hide.colour.open), tpWatchPlace: () => String(hide.place.watched), tpWatchColour: () => String(hide.colour.watched), tpOther: () => f3(other.shares[other.most]), tpOtherWord: () => S.vocabulary[ids[other.most]],
    tpName: () => evenPick(patterns.names).toFixed(2), tpFloorBits: () => low.bits.toFixed(1), tpFloorWords: () => low.words.toFixed(1), tpFloor: () => low.perWord.toFixed(2),
    tpBits: () => stored.shown.score.attention.bits.toFixed(2), tpBitsWindow: () => stored.shown.score.window.bits.toFixed(2), tpWords: () => String(V - 1),
    tpWholePlace: () => share(whole, "place"), tpWholeColour: () => share(whole, "colour"), tpWholeNumbers: () => whole.numbers.toLocaleString("en"), tpNumbers: () => demo.numbers.toLocaleString("en"),
  };
  // Worked out here and not when the page asks, so that a stored file with something missing is noticed at once.
  return { stepperData: { "tiny-predictor": () => steps }, calcs: Object.fromEntries(Object.entries(calcs).map(([k, f]) => { const v = f(); return [k, () => v]; })) };
}
/** The demo's parts share one state. Returns what bootPage needs, and fills [data-predictor-text]. Without the stored file the page still works: the text keeps the numbers it was written with. */
export async function setUpPredictor() {
  const patterns = await getJson("data/story-patterns.json"), demo = makeDemo(patterns), text = document.querySelector("[data-predictor-text]");
  if (text) trainingText(text, demo);
  let numbers;
  try { numbers = storedNumbers(patterns, await getJson("data/trained-demo.json")); }
  catch (e) {
    console.warn(e.message); numbers = { stepperData: {}, calcs: {} };
    document.querySelectorAll("[data-calc]").forEach((el) => el.removeAttribute("data-calc"));
    document.querySelectorAll('[data-stepper="tiny-predictor"]').forEach((el) => el.replaceWith(html("p", { class: "muted", text: "The trained model couldn’t be loaded, so its numbers are missing here. Try again later." })));
  }
  return { widgetMounts: { predictor: (h) => trainingWidget(h, demo), "predictor-story": (h) => storyWidget(h, demo) }, ...numbers };
}
