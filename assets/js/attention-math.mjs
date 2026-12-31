// Maths for the capstone's word lessons (Module 10): the embedding table, position numbers and attention for a shortened story. Pure functions, no DOM; covered by tests/attention-math.test.mjs.
import { NET, networkBackward, pMinusY, oneRight, runCross } from "./network-math.mjs";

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
