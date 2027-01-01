// Maths for the capstone's word lessons (Module 10): the embedding table, position numbers and attention for a shortened story. Pure functions, no DOM; covered by tests/attention-math.test.mjs.
import { NET, neuron, networkForward, networkBackward, pMinusY, oneRight, runCross } from "./network-math.mjs";
import { softmax } from "./probability-math.mjs";

/** The shortened story, "tom school blue from": every number is invented. One row for each word, one for each place in the story (1 to 4). */
export const WORDS = ["tom", "school", "town", "blue", "from"];
export const TABLE = [[-0.5, 0], [2, 0], [1.5, -1], [-0.5, 1], [1, 1]];
export const PLACES = [[0, -1], [-1, 0], [1, 0], [0, 1]];

/** A list of zeros with a single 1, at `i`. */
export const oneHot = (n, i) => oneRight(n, i);
export const lookup = (table, i) => table[i].slice();
/** The same row as a matrix product: a row of n numbers times an n × d table. */
export const oneHotTimes = (list, table) => table[0].map((_, j) => list.reduce((s, v, i) => s + v * table[i][j], 0));
export const plus = (a, b) => a.map((v, i) => v + b[i]);
/** A word at a place (counted from 1): its row plus the place's numbers. */
export const wordAt = (word, place) => plus(lookup(TABLE, WORDS.indexOf(word)), PLACES[place - 1]);
/** Word order, with one invented number for each word and each place. Each word gets its place's number; `sum` adds the three as they are, `bent` sends each through a neuron (weight 1, bias 0, ReLU) first. */
export const ORDER = { words: { tom: 1, saw: 1, ann: 3 }, places: [2, 0, -2] };
export function orderSums(story) {
  const bare = story.map((w) => ORDER.words[w]), placed = bare.map((v, i) => v + ORDER.places[i]), bent = placed.map((v) => neuron([1], 0, [v]).h), add = (l) => l.reduce((a, b) => a + b, 0);
  return { placed, bent, bareSum: add(bare), sum: add(placed), bentSum: add(bent) };
}
/** How many numbers a table holds. */
export const tableSize = (words, width) => words * width;

/** The slope of the loss for the whole table when one word feeds the network: its own row gets the slopes of the network's input, every other row gets 0. */
export function tableSlopes(word, place, right) {
  const run = runCross(NET, wordAt(word, place), oneRight(2, right)), back = networkBackward(NET, wordAt(word, place), pMinusY(run.p, oneRight(2, right))).x;
  return WORDS.map((w) => (w === word ? back : back.map(() => 0)));
}
/** That word's row after one step, and the loss before and after, with everything else held still. */
export function rowStep(word, place, right, rate) {
  const y = oneRight(2, right), slope = tableSlopes(word, place, right)[WORDS.indexOf(word)], row = lookup(TABLE, WORDS.indexOf(word)).map((v, j) => v - rate * slope[j]);
  return { slope, row, before: runCross(NET, wordAt(word, place), y).loss, after: runCross(NET, plus(row, PLACES[place - 1]), y).loss };
}

/* ---------- attention for the word "from" ---------- */
/** Three tables turn a word's vector into its query, its key and its value. Invented, and designed for the query of "from" only. */
export const QUERY = [[2, 0], [2, -1]], KEY = [[2, -1], [0, 2]], VALUE = [[0, -1], [2, 0]];
export const times = (M, v) => M.map((row) => row.reduce((s, m, i) => s + m * v[i], 0));
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
/** Each word's vector in the shortened story. Moving a word keeps its vector: a simplification, stated on the card. */
export const VECTORS = { tom: wordAt("tom", 1), school: wordAt("school", 2), town: wordAt("town", 2), blue: wordAt("blue", 3), from: wordAt("from", 4) };
/** The three stories every idea is tried on: the words before "from", and the right answer (0 school, 1 town). */
export const STORIES = [
  { name: "school", words: ["tom", "school", "blue"], right: 0 },
  { name: "town", words: ["tom", "town", "blue"], right: 1 },
  { name: "town, moved", words: ["tom", "blue", "town"], right: 1 },
];
/** A weighted average of lists: the shares add up to 1. */
export const mixOf = (shares, lists) => lists[0].map((_, j) => shares.reduce((s, a, i) => s + a * lists[i][j], 0));
/** The word "from" looks at `words`: its query, their keys and values, scores, shares and mix; the mix is added to its own vector and the unchanged network answers. `divide` divides the scores by √d first. `fixed` replaces the shares; `null` leaves the look back out. */
export function lookBack(words, { divide = true, fixed } = {}) {
  const x = VECTORS.from, query = times(QUERY, x), keys = words.map((w) => times(KEY, VECTORS[w])), values = words.map((w) => times(VALUE, VECTORS[w]));
  const scores = keys.map((k) => dot(query, k)), scaled = divide ? scores.map((v) => v / Math.sqrt(query.length)) : scores;
  const shares = fixed === undefined ? softmax(scaled) : fixed, mix = shares ? mixOf(shares, values) : [0, 0], input = plus(x, mix), chances = softmax(networkForward(NET, input).s);
  return { query, keys, values, scores, scaled, shares, mix, input, chances };
}
/** The ideas in the order the card tries them. */
export const IDEAS = [
  { id: "alone", name: "Look only at “from”", options: { fixed: null } },
  { id: "average", name: "Plain average", options: { fixed: [1 / 3, 1 / 3, 1 / 3] } },
  { id: "fixed", name: "Fixed shares", options: { fixed: [0.05, 0.9, 0.05] } },
  { id: "match", name: "Query and key", options: { divide: false } },
  { id: "divided", name: "Query and key, divided by √2", options: { divide: true } },
];
/** One idea on one story: `chance` is what the right answer got, and only more than a half counts as right (a tie does not). */
export function tryIdea(idea, story) {
  const r = lookBack(story.words, idea.options), chance = r.chances[story.right];
  return { ...r, chance, ok: chance > 0.5 + 1e-9 };
}
/** The slope of one option's share for its own number going into softmax: p(1 − p). */
export const shareSlope = (p) => p * (1 - p);

/* ---------- self-attention, all words at once ---------- */
const flip = (M) => M[0].map((_, j) => M.map((r) => r[j]));
export const matTimes = (A, B) => { const cols = flip(B); return A.map((r) => cols.map((c) => dot(r, c))); };
export const transposed = flip;
/** The words of the shortened stories as the rows of one table, in order. */
export const SENTENCES = { school: ["tom", "school", "blue", "from"], town: ["tom", "town", "blue", "from"] };
export const rowsOf = (words) => words.map((w) => VECTORS[w].slice());
/** With words as rows, the tables of the last lesson stand on the right, transposed. */
export const ROW_TABLES = { Q: flip(QUERY), K: flip(KEY), V: flip(VALUE) };
/** One score for a query and a key, divided by √d. */
export const scaledScore = (q, k) => dot(q, k) / Math.sqrt(q.length);
/** Every word looks at every word. With `mask`, the scores of later words become −∞ before the softmax, so their shares are 0. `out` is the word's own vector plus its mix. */
export function selfAttention(X, { mask = true, tables = ROW_TABLES } = {}) {
  const Q = matTimes(X, tables.Q), K = matTimes(X, tables.K), V = matTimes(X, tables.V), scores = matTimes(Q, flip(K));
  const scaled = scores.map((r, i) => r.map((s, j) => (mask && j > i ? -Infinity : s / Math.sqrt(Q[0].length)))), shares = scaled.map((r) => softmax(r));
  const mix = matTimes(shares, V);
  return { Q, K, V, scores, scaled, shares, mix, out: X.map((x, i) => plus(x, mix[i])) };
}
/** What the unchanged small network says about one word's result. */
export const chancesFor = (out) => softmax(networkForward(NET, out).s);
/** How many scores a causal mask leaves in the table of n words: the first word has 1, the second 2, and so on. */
export const allowedScores = (n) => Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a + b, 0);
