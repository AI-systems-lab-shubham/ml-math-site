// Maths for "Why stack layers?" (Module 10, the full picture): one or two attention layers, each added back to its input, that answer "where is ...?" after a short story.
// Pure functions, no DOM; covered by tests/stacked-math.test.mjs. Trained by tools/train-stacked.mjs on task 1 of the bAbI tasks; the page only runs a stored model.
import { seededRandom } from "./analytic-math.mjs";

const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const randomTable = (n, r, size) => Float64Array.from({ length: n }, () => normal(r) * size);
export const START = "<start>";
/** "Mary moved to the bathroom." becomes mary, moved, to, the, bathroom, "."; question marks go, so that a question ends with the name. */
export const wordsOf = (text) => text.toLowerCase().replace(/\?/g, "").replace(/\./g, " .").trim().split(/\s+/);
/**
 * Stories as lists of [sentence, answer or null] become one item per question: the sentences so far (`facts`, as lists of words), the question, the answer.
 * Earlier questions are left out of the text.
 */
export function questionsOf(stories) {
  return stories.flatMap((story) => {
    const facts = [], out = [];
    for (const [text, answer] of story) { if (answer) out.push({ facts: facts.slice(), question: wordsOf(text), answer: answer.toLowerCase() }); else facts.push(wordsOf(text)); }
    return out;
  });
}
export const textOf = (q) => [...q.facts.flat(), ...q.question];
export const vocabularyOf = (questions) => [START, ...new Set(questions.flatMap((q) => [...textOf(q), q.answer]))];
/** The item a model reads: word numbers with the start marker in front, and the answer's number. */
export function encodeWith(vocabulary) {
  const number = new Map(vocabulary.map((w, i) => [w, i]));
  return (q) => ({ ids: [0, ...textOf(q).map((w) => number.get(w))], answer: number.get(q.answer) });
}
/** The rule that solves the task: the place in the last sentence about the person asked for. */
export function placeByRule(q) { const who = q.question.at(-1); return q.facts.filter((f) => f[0] === who).at(-1)?.at(-2); }
/** The guess that needs no person: the place in the last sentence of all. */
export const lastPlace = (q) => q.facts.at(-1).at(-2);
/** Where each sentence stands in the item's list of words (the start marker is word 0): its person, the word after it, its place. */
export function sentencesAt(q) { let at = 1; return q.facts.map((f) => { const s = { person: at, verb: at + 1, place: at + f.length - 2, end: at + f.length - 1 }; at += f.length; return s; }); }

/**
 * `layers` attention layers, one head each. Every word may look at itself and at earlier words; the last word of the question gives the scores of all words.
 * Positions are counted back from the question and start as waves. The loss is taken at the answer only.
 * run({ ids, answer }, g, blocked): with `g` it adds the slopes. `blocked` is a list of { layer, at, from }: there the score is hidden, as a causal mask hides it, before the shares are worked out.
 * The tables it returns are reused by the next run.
 */
export function stackedModel(seed, { V, places, layers, d = 24 }) {
  const r = seededRandom(seed), s = 1 / Math.sqrt(d), P = { word: randomTable(V * d, r, s), place: new Float64Array(places * d) };
  for (let i = 0; i < places; i++) for (let a = 0; a < d; a++) { const w = i / 100 ** ((2 * Math.floor(a / 2)) / d); P.place[i * d + a] = 0.3 * (a % 2 ? Math.cos(w) : Math.sin(w)); }
  for (let l = 1; l <= layers; l++) { P[`query${l}`] = randomTable(d * d, r, 0.1 * s); P[`key${l}`] = randomTable(d * d, r, s); P[`value${l}`] = randomTable(d * d, r, s); }
  P.out = randomTable(V * d, r, 0.3 * s); P.bias = new Float64Array(V);
  const buf = () => new Float64Array(places * d), L = Array.from({ length: layers }, () => ({ q: buf(), k: buf(), v: buf(), dq: buf(), dk: buf(), dv: buf(), shares: new Float64Array(places * places) }));
  const X = Array.from({ length: layers + 1 }, buf), D = [buf(), buf()], pull = new Float64Array(places), p = new Float64Array(V);
  const times = (M, x, y, from, n) => { for (let i = from; i < n; i++) for (let a = 0; a < d; a++) { let t = 0; const m = a * d, o = i * d; for (let c = 0; c < d; c++) t += M[m + c] * x[o + c]; y[o + a] = t; } };
  function run({ ids, answer }, g, blocked = []) {
    const n = ids.length, last = n - 1, x0 = X[0];
    if (n > places) throw new RangeError(`a text of ${n} words does not fit into ${places} places`);
    for (let i = 0; i < n; i++) { const w = ids[i] * d, o = i * d, b = (last - i) * d; for (let a = 0; a < d; a++) x0[o + a] = P.word[w + a] + P.place[b + a]; }
    for (let l = 0; l < layers; l++) {
      const { q, k, v, shares } = L[l], x = X[l], y = X[l + 1], first = l === layers - 1 ? last : 0;   // in the last layer only the last word is ever read
      times(P[`query${l + 1}`], x, q, first, n); times(P[`key${l + 1}`], x, k, 0, n); times(P[`value${l + 1}`], x, v, 0, n);
      const hidden = blocked.filter((b) => b.layer === l + 1);
      for (let i = first; i < n; i++) {
        const row = i * d, at = i * places; let top = -Infinity, all = 0;
        for (let j = 0; j <= i; j++) { let u = 0; const o = j * d; for (let a = 0; a < d; a++) u += q[row + a] * k[o + a]; shares[at + j] = u * s; }
        for (const b of hidden) if (b.at === i) shares[at + b.from] = -Infinity;
        for (let j = 0; j <= i; j++) if (shares[at + j] > top) top = shares[at + j];
        for (let j = 0; j <= i; j++) all += shares[at + j] = Math.exp(shares[at + j] - top);
        for (let a = 0; a < d; a++) y[row + a] = x[row + a];
        for (let j = 0; j <= i; j++) { const share = shares[at + j] /= all, o = j * d; for (let a = 0; a < d; a++) y[row + a] += share * v[o + a]; }
      }
    }
    const h = X[layers], o = last * d; let top = -Infinity, all = 0;
    for (let w = 0; w < V; w++) { let u = P.bias[w]; const m = w * d; for (let a = 0; a < d; a++) u += P.out[m + a] * h[o + a]; p[w] = u; if (u > top) top = u; }
    for (let w = 0; w < V; w++) all += p[w] = Math.exp(p[w] - top);
    for (let w = 0; w < V; w++) p[w] /= all;
    if (g) {
      let back = D[0], next = D[1]; back.fill(0, 0, n * d);
      for (let w = 0; w < V; w++) { const e = p[w] - (w === answer ? 1 : 0), m = w * d; g.bias[w] += e; for (let a = 0; a < d; a++) { back[o + a] += e * P.out[m + a]; g.out[m + a] += e * h[o + a]; } }
      for (let l = layers - 1; l >= 0; l--) {
        const { q, k, v, dq, dk, dv, shares } = L[l], x = X[l], first = l === layers - 1 ? last : 0;
        dq.fill(0, 0, n * d); dk.fill(0, 0, n * d); dv.fill(0, 0, n * d); next.set(back);   // the input is added to the output, so its slope is passed on as it is
        for (let i = first; i < n; i++) {
          const row = i * d, at = i * places; let average = 0;
          for (let j = 0; j <= i; j++) { let u = 0; const t = j * d, share = shares[at + j]; for (let a = 0; a < d; a++) { const b = back[row + a]; u += b * v[t + a]; dv[t + a] += share * b; } pull[j] = u; average += share * u; }
          for (let j = 0; j <= i; j++) { const e = shares[at + j] * (pull[j] - average) * s, t = j * d; for (let a = 0; a < d; a++) { dq[row + a] += e * k[t + a]; dk[t + a] += e * q[row + a]; } }
        }
        for (const [name, dy, from] of [["query", dq, first], ["key", dk, 0], ["value", dv, 0]]) {
          const W = P[`${name}${l + 1}`], G = g[`${name}${l + 1}`];
          for (let i = from; i < n; i++) for (let a = 0; a < d; a++) { const e = dy[i * d + a], m = a * d, t = i * d; for (let c = 0; c < d; c++) { G[m + c] += e * x[t + c]; next[t + c] += e * W[m + c]; } }
        }
        [back, next] = [next, back];
      }
      for (let i = 0; i < n; i++) { const w = ids[i] * d, t = i * d, b = (last - i) * d; for (let a = 0; a < d; a++) { g.word[w + a] += back[t + a]; g.place[b + a] += back[t + a]; } }
    }
    return { loss: -Math.log(p[answer]), n: 1, p, shares: L.map((t) => t.shares), places };
  }
  return { kind: "stacked", V, d, layers, places, P, run };
}
/** The word with the highest chance; the start marker is never an answer. */
export function answerOf(p) { let b = 1; for (let w = 2; w < p.length; w++) if (p[w] > p[b]) b = w; return b; }
export const accuracy = (model, items) => items.filter((it) => answerOf(model.run(it).p) === it.answer).length / items.length;
/** The word that the question's last word watches most in the last layer. */
export function mostWatched(model, item) { const o = model.run(item), i = item.ids.length - 1, t = o.shares.at(-1); let b = 0; for (let j = 1; j <= i; j++) if (t[i * o.places + j] > t[i * o.places + b]) b = j; return b; }
/**
 * Does the first layer matter where we say it does? For each question, take the place word that the last layer watches most, and hide one word of that place's own sentence from it in layer 1:
 * the person, or, as a control, the word after the person. Everything else runs as before. Questions whose most-watched word is not a place in a sentence are counted in `elsewhere` and run unblocked.
 */
export function blockingTest(model, questions, items) {
  let person = 0, control = 0, open = 0, elsewhere = 0;
  questions.forEach((q, i) => {
    const it = items[i], at = mostWatched(model, it), s = sentencesAt(q).find((x) => x.place === at), right = (blocked) => answerOf(model.run(it, null, blocked).p) === it.answer;
    open += right([]);
    if (!s) elsewhere++;
    person += right(s ? [{ layer: 1, at, from: s.person }] : []); control += right(s ? [{ layer: 1, at, from: s.verb }] : []);
  });
  const n = questions.length; return { open: open / n, person: person / n, control: control / n, elsewhere, n };
}
