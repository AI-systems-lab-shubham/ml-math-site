// The worked example of "Why stack layers?" (Module 10): one question followed through two attention layers, with small numbers that we made up. Nothing here is trained.
// Pure functions, no DOM; covered by tests/stacked-math.test.mjs. The stored, trained model is in stacked-math.mjs.
import { softmax } from "./probability-math.mjs";
import { scaledScore, dot, plus, mixOf } from "./attention-math.mjs";

// The names and the places of the page's first story, and the name in the question. Small words are left out.
export const TEXT = ["john", "office", "mary", "kitchen", "mary", "garden", "daniel", "office", "mary"];
export const PEOPLE = ["john", "mary", "daniel"], PLACES = ["office", "kitchen", "garden"];
const sentenceOf = (i) => Math.floor(i / 2) + 1, isPlace = (i) => i % 2 === 1, spot = (n, i, v = 1) => Array.from({ length: n }, (_, j) => (j === i ? v : 0));
export const ASK = 10, WHO = 18, LATE = 4, ANSWER = 6;   // how strongly a place asks for its sentence, how strongly the question asks for a person and for a late sentence, and what a place hands over
/** The question's query for a person: one number for each person, and one that favours later sentences. */
export const questionFor = (person) => [...spot(3, PEOPLE.indexOf(person), WHO), LATE];
/** What a place carries before layer 1: nobody, and the number of its sentence. */
export const before = (i) => [0, 0, 0, sentenceOf(i)];
/**
 * Layer 1 for the place at `at`: it asks for its own sentence among the words up to itself. A person's key names the sentence, a place's key is all zeros.
 * With `hide`, the person of its own sentence gets no score at all.
 */
export function firstLook(at, hide = false) {
  const q = spot(4, sentenceOf(at) - 1, ASK), seen = TEXT.slice(0, at + 1).map((_, j) => j);
  const scaled = seen.map((j) => (hide && j === at - 1 ? -Infinity : scaledScore(q, isPlace(j) ? spot(4, -1) : spot(4, sentenceOf(j) - 1))));
  const shares = softmax(scaled), mix = mixOf(shares, seen.map((j) => (isPlace(j) ? spot(4, -1) : spot(4, PEOPLE.indexOf(TEXT[j])))));
  return { q, scaled, shares, mix, list: plus(before(at), mix) };
}
/** Layer 2 for the question: `lists` holds what each of the four places carries. The names and the question itself have keys and values of zeros. */
export function secondLook(lists, person = "mary") {
  const q = questionFor(person), at = [1, 3, 5, 7], none = TEXT.length - at.length, keys = [...lists, ...Array.from({ length: none }, () => spot(4, -1))];
  const scores = keys.map((k) => dot(q, k)), scaled = keys.map((k) => scaledScore(q, k)), shares = softmax(scaled), mix = mixOf(shares, keys.map((_, j) => spot(3, j < 4 ? PLACES.indexOf(TEXT[at[j]]) : -1, ANSWER)));
  const chances = softmax(mix); return { q, scores, scaled, shares, mix, chances, answer: PLACES[chances.indexOf(Math.max(...chances))] };
}
/** The whole example: both layers, layer 2 alone, and both layers with the person hidden from garden. */
export function handExample() {
  const places = [1, 3, 5, 7], looks = places.map((i) => firstLook(i)), blocked = firstLook(5, true), lists = looks.map((l) => l.list);
  return { looks, lists, both: secondLook(lists), alone: secondLook(places.map(before)), blocked, hidden: secondLook(lists.map((l, i) => (i === 2 ? blocked.list : l))) };
}
