// Trains both models of the tiny predictor away from the page, so that the page stays responsive. It starts only when told to.
// In:  { type: "start", seed, patterns } | { type: "pause" } | { type: "resume" }
// Out: { type: "pace", seconds } once, after the first steps; { type: "update", step, loss: [window, attention], tables, score } about ten times a second (score only now and then);
//      { type: "away", step } when a loss or a weight is no longer finite: the run is over, and the last update stays the last;
//      { type: "done", step, tables, score }. A score is { window, attention }, counted on the stories kept out of training.
import { attentionModel, windowModel, trainer, scoreStories } from "./predictor-math.mjs";
import { buildStories } from "./story-math.mjs";
import { DEMO, PLACES_KEPT } from "./predictor-setup.mjs";

const STEPS = DEMO.attention.training.steps, TIMED = 20, EVERY = 100, SCORE_EVERY = 100;
let run = null, going = false, token = 0;

function begin({ seed, patterns }) {
  const S = buildStories(patterns), V = S.vocabulary.length;
  const models = { window: windowModel(seed, { V, ...DEMO.window.model }), attention: attentionModel(seed, { V, places: PLACES_KEPT, ...DEMO.attention.model }) };
  run = { S, models, steps: Object.keys(models).map((k) => trainer(models[k], S.trainingIds, { seed, ...DEMO[k].training })), step: 0, spent: 0, scored: 0 };
}
const tables = () => Object.fromEntries(Object.entries(run.models).map(([k, m]) => [k, m.P]));   // posting a message copies them
const score = () => Object.fromEntries(Object.entries(run.models).map(([k, m]) => [k, scoreStories(m, run.S.testIds, run.S.ask)]));

function work(mine) {
  if (!going || mine !== token) return;
  const from = performance.now(), sum = [0, 0]; let n = 0;
  while (run.step < STEPS && performance.now() - from < EVERY) {
    const t = performance.now();
    run.steps.forEach((take, i) => { sum[i] += take(); });
    if (sum.some(Number.isNaN)) { going = false; postMessage({ type: "away", step: run.step + 1 }); return; }
    n++; run.step++; run.spent += performance.now() - t;
    if (run.step === TIMED) postMessage({ type: "pace", seconds: (run.spent / TIMED) * STEPS / 1000 });
  }
  const loss = sum.map((s) => s / n);
  if (run.step >= STEPS) { going = false; postMessage({ type: "update", step: run.step, loss, tables: tables() }); postMessage({ type: "done", step: run.step, tables: tables(), score: score() }); return; }
  const due = run.step - run.scored >= SCORE_EVERY; if (due) run.scored = run.step;
  postMessage({ type: "update", step: run.step, loss, tables: tables(), score: due ? score() : undefined });
  setTimeout(work, 0, mine);
}
self.addEventListener("message", ({ data }) => {
  if (data.type === "start") begin(data);
  going = data.type !== "pause" && run !== null; token++;
  if (going) work(token);
});
