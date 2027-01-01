// Maths for the tiny next-word predictor (Module 10): one attention model, one model that sees a fixed number of words, their slopes, plain gradient descent and Adam, and scoring.
// Pure functions, no DOM, so the page, its worker and the tests share them; covered by tests/predictor-math.test.mjs. Losses are in nats unless a name says bits.
import { seededRandom } from "./analytic-math.mjs";

const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const randomTable = (n, r, size) => Float64Array.from({ length: n }, () => normal(r) * size);
/** Softmax in place on n numbers from `at`. */
function softmaxAt(z, at, n) {
  let top = -Infinity, all = 0;
  for (let i = at; i < at + n; i++) if (z[i] > top) top = z[i];
  for (let i = at; i < at + n; i++) all += z[i] = Math.exp(z[i] - top);
  for (let i = at; i < at + n; i++) z[i] /= all;
}
/** The gap p − y for one position; returns the loss. Both models end the same way: scores = out · h + bias, then softmax and cross-entropy. */
function lastLayer(P, V, size, h, hAt, p, pAt, target) {
  for (let w = 0; w < V; w++) { let s = P.bias[w]; const row = w * size; for (let a = 0; a < size; a++) s += P.out[row + a] * h[hAt + a]; p[pAt + w] = s; }
  softmaxAt(p, pAt, V);
  return -Math.log(p[pAt + target]);
}
function lastLayerBack(P, g, V, size, h, hAt, p, pAt, target, dh) {
  dh.fill(0);
  for (let w = 0; w < V; w++) {
    const e = p[pAt + w] - (w === target ? 1 : 0), row = w * size;
    g.bias[w] += e;
    for (let a = 0; a < size; a++) { dh[a] += e * P.out[row + a]; g.out[row + a] += e * h[hAt + a]; }
  }
}

/**
 * One attention step, one head, later words hidden: word row + place row, then queries, keys and values, the mix added to the word's own vector, then the scores.
 * `queryScale` makes the starting query table smaller, so that the first shares are nearly equal.
 * run(ids, g) reads the text once and predicts every next word; with `g` (tables of zeros, shaped like the weights) it adds the slopes to it.
 * `hidden` is a list of { at, from }: the word at position `at` may not look at the one at `from`. Its score is hidden before the softmax, as the causal mask does it.
 * The arrays it returns are reused by the next run: copy what you want to keep.
 */
export function attentionModel(seed, { V, places, d = 24, queryScale = 1 }) {
  const r = seededRandom(seed), s = 1 / Math.sqrt(d);
  const P = { word: randomTable(V * d, r, s), place: randomTable(places * d, r, 0.3 * s), query: randomTable(d * d, r, s * queryScale), key: randomTable(d * d, r, s), value: randomTable(d * d, r, s), out: randomTable(V * d, r, 0.3 * s), bias: new Float64Array(V) };
  const buf = () => new Float64Array(places * d), x = buf(), q = buf(), k = buf(), v = buf(), h = buf(), dx = buf(), dq = buf(), dk = buf(), dv = buf(), dh = new Float64Array(d), pull = new Float64Array(places);
  const shares = new Float64Array(places * places), scores = new Float64Array(places * places), p = new Float64Array(places * V), scale = 1 / Math.sqrt(d);
  function run(ids, g, hidden = []) {
    const n = ids.length - 1;
    if (n > places) throw new RangeError(`a text of ${n} words does not fit into ${places} places`);
    let loss = 0;
    for (let i = 0; i < n; i++) {
      const row = i * d, w = ids[i] * d;
      for (let a = 0; a < d; a++) x[row + a] = P.word[w + a] + P.place[row + a];
      for (let a = 0; a < d; a++) {
        let sq = 0, sk = 0, sv = 0; const t = a * d;
        for (let c = 0; c < d; c++) { const y = x[row + c]; sq += P.query[t + c] * y; sk += P.key[t + c] * y; sv += P.value[t + c] * y; }
        q[row + a] = sq; k[row + a] = sk; v[row + a] = sv;
      }
      const at = i * places;
      for (let j = 0; j <= i; j++) { let u = 0; const other = j * d; for (let a = 0; a < d; a++) u += q[row + a] * k[other + a]; scores[at + j] = u; shares[at + j] = u * scale; }
      for (const b of hidden) if (b.at === i) shares[at + b.from] = -Infinity;
      softmaxAt(shares, at, i + 1);
      for (let a = 0; a < d; a++) h[row + a] = x[row + a];
      for (let j = 0; j <= i; j++) { const share = shares[at + j], other = j * d; for (let a = 0; a < d; a++) h[row + a] += share * v[other + a]; }
      loss += lastLayer(P, V, d, h, row, p, i * V, ids[i + 1]);
    }
    if (g) {
      dx.fill(0); dq.fill(0); dk.fill(0); dv.fill(0);
      for (let i = 0; i < n; i++) {
        const row = i * d, at = i * places;
        lastLayerBack(P, g, V, d, h, row, p, i * V, ids[i + 1], dh);
        for (let a = 0; a < d; a++) dx[row + a] += dh[a];
        let average = 0;
        for (let j = 0; j <= i; j++) { let u = 0; const other = j * d, share = shares[at + j]; for (let a = 0; a < d; a++) { u += dh[a] * v[other + a]; dv[other + a] += share * dh[a]; } pull[j] = u; average += share * u; }
        for (let j = 0; j <= i; j++) { const e = shares[at + j] * (pull[j] - average) * scale, other = j * d; for (let a = 0; a < d; a++) { dq[row + a] += e * k[other + a]; dk[other + a] += e * q[row + a]; } }
      }
      for (let i = 0; i < n; i++) {
        const row = i * d, w = ids[i] * d;
        for (let a = 0; a < d; a++) {
          const eq = dq[row + a], ek = dk[row + a], ev = dv[row + a], t = a * d;
          for (let c = 0; c < d; c++) { const y = x[row + c]; g.query[t + c] += eq * y; g.key[t + c] += ek * y; g.value[t + c] += ev * y; dx[row + c] += eq * P.query[t + c] + ek * P.key[t + c] + ev * P.value[t + c]; }
        }
        for (let a = 0; a < d; a++) { g.word[w + a] += dx[row + a]; g.place[row + a] += dx[row + a]; }
      }
    }
    return { loss, n, p, q, k, v, h, x, scores, shares, places, d };
  }
  return { kind: "attention", V, d, P, run };
}

/** No attention: the rows of the last `sees` words side by side, one layer of ReLU neurons, then the scores. Before the story begins, the start marker stands in. */
export function windowModel(seed, { V, sees = 3, d = 12, hidden = 24 }) {
  const r = seededRandom(seed), wide = sees * d;
  const P = { word: randomTable(V * d, r, 0.2), first: randomTable(hidden * wide, r, 1 / Math.sqrt(wide)), firstBias: new Float64Array(hidden), out: randomTable(V * hidden, r, 0.06), bias: new Float64Array(V) };
  const x = new Float64Array(wide), z = new Float64Array(hidden), h = new Float64Array(hidden), dh = new Float64Array(hidden);
  let p = new Float64Array(0);
  function run(ids, g) {
    const n = ids.length - 1;
    if (p.length < n * V) p = new Float64Array(n * V);
    let loss = 0, corner = Infinity;   // corner: how near a sum came to 0, where ReLU bends
    for (let i = 0; i < n; i++) {
      for (let s = 0; s < sees; s++) { const w = (i - s >= 0 ? ids[i - s] : 0) * d; for (let a = 0; a < d; a++) x[s * d + a] = P.word[w + a]; }
      for (let j = 0; j < hidden; j++) { let u = P.firstBias[j]; const t = j * wide; for (let a = 0; a < wide; a++) u += P.first[t + a] * x[a]; z[j] = u; h[j] = u > 0 ? u : 0; if (Math.abs(u) < corner) corner = Math.abs(u); }
      loss += lastLayer(P, V, hidden, h, 0, p, i * V, ids[i + 1]);
      if (!g) continue;
      lastLayerBack(P, g, V, hidden, h, 0, p, i * V, ids[i + 1], dh);
      for (let j = 0; j < hidden; j++) {
        if (!(z[j] > 0)) continue;   // an off neuron passes nothing back
        const e = dh[j], t = j * wide;
        g.firstBias[j] += e;
        for (let s = 0; s < sees; s++) { const w = (i - s >= 0 ? ids[i - s] : 0) * d; for (let a = 0; a < d; a++) { g.word[w + a] += e * P.first[t + s * d + a]; g.first[t + s * d + a] += e * x[s * d + a]; } }
      }
    }
    return { loss, n, p, corner };
  }
  return { kind: "window", V, P, run };
}

export const zerosLike = (P) => Object.fromEntries(Object.entries(P).map(([name, t]) => [name, new Float64Array(t.length)]));
export const countNumbers = (model) => Object.values(model.P).reduce((s, t) => s + t.length, 0);

/** The step size at step t (from 1): level until `fallFrom`, then a straight line down to `end` at step `steps`. Without `fallFrom` it never falls. */
export function rateAt(t, { rate, steps, fallFrom = steps, end = rate }) {
  return t <= fallFrom ? rate : rate + (end - rate) * Math.min(1, (t - fallFrom) / (steps - fallFrom));
}
/** Adam: a running average of each slope and of its square, both corrected for starting at 0, set the size of each weight's own step. */
export function adamStep(P, G, state, rate, { b1 = 0.9, b2 = 0.999, tiny = 1e-8 } = {}) {
  state.t++;
  const fix1 = 1 - b1 ** state.t, fix2 = 1 - b2 ** state.t;
  for (const name in P) {
    const p = P[name], g = G[name], m = state.mean[name], s = state.square[name];
    for (let i = 0; i < p.length; i++) { const e = g[i]; m[i] = b1 * m[i] + (1 - b1) * e; s[i] = b2 * s[i] + (1 - b2) * e * e; p[i] -= rate * (m[i] / fix1) / (Math.sqrt(s[i] / fix2) + tiny); }
  }
}
export function plainStep(P, G, rate) { for (const name in P) { const p = P[name], g = G[name]; for (let i = 0; i < p.length; i++) p[i] -= rate * g[i]; } }

export const allFinite = (P) => Object.values(P).every((t) => t.every(Number.isFinite));
/**
 * Returns a function that takes one step on a random batch and gives the batch's average loss per word, in bits.
 * It gives NaN when the numbers have run away (the loss or a weight is no longer finite), and then takes no further step: check for it after every call.
 */
export function trainer(model, texts, { seed, batch = 16, method = "plain", ...schedule }) {
  const r = seededRandom(seed + 99), g = zerosLike(model.P), state = { t: 0, mean: zerosLike(model.P), square: zerosLike(model.P) };
  let t = 0, away = false;
  return () => {
    if (away) return NaN;
    for (const name in g) g[name].fill(0);
    let loss = 0, n = 0;
    for (let i = 0; i < batch; i++) { const o = model.run(texts[Math.floor(r() * texts.length)], g); loss += o.loss; n += o.n; }
    if (!Number.isFinite(loss)) { away = true; return NaN; }
    for (const name in g) { const G = g[name]; for (let i = 0; i < G.length; i++) G[i] /= n; }
    const rate = rateAt(++t, schedule);
    if (method === "adam") adamStep(model.P, g, state, rate); else plainStep(model.P, g, rate);
    if (!allFinite(model.P)) { away = true; return NaN; }
    return loss / n / Math.LN2;
  };
}
/** The most likely word at position i. The start marker (word 0) is never a guess. */
export function bestWord(p, V, i) { let b = 1; for (let w = 2; w < V; w++) if (p[i * V + w] > p[i * V + b]) b = w; return b; }
/** Right answers to the two questions on stories, the average loss in bits, and, with attention, how often the most-watched word was the answer itself. */
export function scoreStories(model, texts, ask) {
  const right = { place: 0, colour: 0 }, watched = { place: 0, colour: 0 }; let loss = 0, n = 0;
  for (const ids of texts) {
    const o = model.run(ids); loss += o.loss; n += o.n;
    for (const q of ["place", "colour"]) {
      const i = ids.lastIndexOf(ask[q]);
      if (bestWord(o.p, model.V, i) === ids[i + 1]) right[q]++;
      if (o.shares) { let b = 0; for (let j = 1; j <= i; j++) if (o.shares[i * o.places + j] > o.shares[i * o.places + b]) b = j; if (ids[b] === ids[i + 1]) watched[q]++; }
    }
  }
  return { ...right, bits: loss / n / Math.LN2, ...(model.kind === "attention" ? { watched } : {}) };
}
/** One prediction of the attention model, taken apart: everything that leads from the word at position i to the chance of the word that really follows. Copies, safe to keep. */
export function traceAnswer(model, ids, i) {
  const { V, d, P } = model, o = model.run(ids), row = (t, n, w = d) => Array.from(t.slice(n * w, n * w + w)), first = (t) => Array.from(t.slice(i * o.places, i * o.places + i + 1));
  const scores = first(o.scores), shares = first(o.shares), scaled = scores.map((v) => v / Math.sqrt(d)), order = shares.map((_, j) => j).sort((a, b) => shares[b] - shares[a]), [most, second] = order;
  const x = row(o.x, i), h = row(o.h, i), p = row(o.p, i, V), right = ids[i + 1];
  const wordScores = Array.from({ length: V }, (_, w) => P.bias[w] + h.reduce((s, v, a) => s + v * P.out[w * d + a], 0));
  return { x, query: row(o.q, i), key: row(o.k, most), value: row(o.v, most), scores, scaled, shares, most, second, mix: h.map((v, a) => v - x[a]), h, wordScores, p, right, chance: p[right], bits: -Math.log2(p[right]), gap: p[right] - 1 };
}
/** The largest share at the gap, averaged over the texts, for each of the two questions. */
export function averageTopShare(model, texts, ask) {
  const at = (q) => texts.reduce((s, ids) => { const t = traceAnswer(model, ids, ids.lastIndexOf(ask[q])); return s + t.shares[t.most]; }, 0) / texts.length;
  return { place: at("place"), colour: at("colour") };
}
/**
 * The hiding test: does the answer depend on the look back at the answer word? Only the look from the gap's own position is changed; the rest runs as before.
 * open: nothing hidden. answer: every earlier place of the answer word hidden. watched: the most-watched other word hidden. other: the answer to the other question hidden where the story opens (the colour when the place is asked for, and the other way round).
 * Gives the number of right answers for each.
 */
export function hidingTest(model, texts, ask) {
  const count = (q) => {
    const right = { open: 0, answer: 0, watched: 0, other: 0 }, rest = q === "place" ? "colour" : "place";
    for (const ids of texts) {
      const i = ids.lastIndexOf(ask[q]), want = ids[i + 1], t = traceAnswer(model, ids, i), at = (word) => t.shares.flatMap((_, j) => (ids[j] === word ? [j] : []));
      const others = t.shares.map((_, j) => j).filter((j) => ids[j] !== want), top = others.reduce((a, b) => (t.shares[b] > t.shares[a] ? b : a)), swap = at(ids[ids.lastIndexOf(ask[rest]) + 1])[0];
      for (const [k, from] of [["open", []], ["answer", at(want)], ["watched", [top]], ["other", [swap]]]) right[k] += bestWord(model.run(ids, null, from.map((f) => ({ at: i, from: f }))).p, model.V, i) === want;
    }
    return right;
  };
  return { place: count("place"), colour: count("colour") };
}
/** A run counts as passed with at least 59 of 60 right on both questions; for other numbers of stories, one miss is allowed. */
export const passed = (score, stories) => score.place >= stories - 1 && score.colour >= stories - 1;
