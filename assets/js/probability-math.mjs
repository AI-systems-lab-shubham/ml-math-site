// Maths for Module 5 (probability). Pure functions, no DOM; covered by tests/probability-math.test.mjs.

/** INVENTED counts: the word that came next, after "the" and after "a". The cards say they are invented. */
export const WORDS = ["cat", "dog", "mat", "sky"];
export const NEXT_WORD = { the: { cat: 4, dog: 2, mat: 1, sky: 1 }, a: { cat: 2, dog: 4, mat: 2, sky: 0 } };
/** The bag of eight word cards on the Probability basics card: the counts after "the". */
export const BAG = NEXT_WORD.the;

const sum = (list) => list.reduce((s, v) => s + v, 0);
export const totalCount = (counts) => sum(Object.values(counts));

/** Events about one drawn card, as a yes-or-no question on its word. */
export const EVENTS = {
  t: { label: "Has a “t”", test: (w) => w.includes("t") },
  thing: { label: "Not an animal", test: (w) => !["cat", "dog"].includes(w) },
  animal: { label: "An animal", test: (w) => ["cat", "dog"].includes(w) },
  cat: { label: "Says “cat”", test: (w) => w === "cat" },
};
/** How many equally likely cards satisfy a test. */
export const countWhere = (counts, test) => sum(Object.entries(counts).filter(([w]) => test(w)).map(([, n]) => n));
/** Wanted outcomes over all outcomes, when every single card is equally likely. */
export const eventProbability = (counts, test) => countWhere(counts, test) / totalCount(counts);
/** P(A or B) by the rule: add the two, subtract the overlap once. */
export const unionProbability = (counts, a, b) => eventProbability(counts, a) + eventProbability(counts, b) - eventProbability(counts, (w) => a(w) && b(w));

/** A list of numbers is a probability distribution when none is negative and they add up to 1 (up to rounding noise). */
export const isDistribution = (list, tol = 1e-9) => list.length > 0 && list.every((v) => Number.isFinite(v) && v >= 0) && Math.abs(sum(list) - 1) <= tol;

/** Totals of a two-way table of counts { row: { column: count } }. */
export const rowTotal = (table, r) => sum(Object.values(table[r]));
export const columnTotal = (table, c) => sum(Object.values(table).map((row) => row[c]));
export const tableTotal = (table) => sum(Object.keys(table).map((r) => rowTotal(table, r)));
/** P(A | B) from counts: the cases with both, out of the cases with B. No case with B: no answer (null). */
export const conditional = (both, given) => (given === 0 ? null : both / given);
/** P(row and column): one cell out of the whole table. */
export const joint = (table, r, c) => table[r][c] / tableTotal(table);
/** Are a row and a column independent? The joint probability must equal the product; compared as whole numbers, so exactly. */
export const isIndependent = (table, r, c) => table[r][c] * tableTotal(table) === rowTotal(table, r) * columnTotal(table, c);

/** Softmax: e to each score, divided by the total. The largest score is taken away first; that changes nothing and keeps e^score from overflowing. */
export function softmax(scores) {
  const top = Math.max(...scores), powers = scores.map((s) => Math.exp(s - top)), all = sum(powers);
  return powers.map((p) => p / all);
}
