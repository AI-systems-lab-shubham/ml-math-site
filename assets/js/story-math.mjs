// Maths for the tiny predictor's text (Module 10): stories from data/story-patterns.json, which combinations are held back for testing, and the vocabulary. Pure functions, no DOM; covered by tests/story-math.test.mjs.
import { seededRandom } from "./analytic-math.mjs";

export const START = "<start>";
const SEEDS = { held: 2027, training: 1, test: 2 };
const fill = (pattern, s) => pattern.replace(/\{(\w+)\}/g, (_, k) => s[k]);
const words = (text) => text.split(" ");
const comboOf = (s) => [s.name, s.place, s.colour, s.thing].join(" ");

/** One story: the first sentence, one or two middle ones, and the two last ones in either order. */
export function makeStory(p, r) {
  const pick = (list) => list[Math.floor(r() * list.length)];
  const s = { name: pick(p.names), place: pick(p.places), colour: pick(p.colours), thing: pick(p.things) };
  const [low, high] = p.middleCount, count = low + Math.floor(r() * (high - low + 1)), middle = Array.from({ length: count }, () => pick(p.middle));
  const last = p.last.map((t) => fill(t, s));
  if (r() < 0.5) last.reverse();
  return { ...s, text: [fill(p.first, s), ...middle, ...last].join(" ") };
}
/** The combinations of name, place, colour and thing that never appear in training, picked at random. */
export function heldBack(p) {
  const all = p.names.flatMap((n) => p.places.flatMap((l) => p.colours.flatMap((c) => p.things.map((t) => [n, l, c, t].join(" "))))), r = seededRandom(SEEDS.held);
  return new Set(all.map((c) => [r(), c]).sort((a, b) => a[0] - b[0]).slice(0, p.heldBack).map((x) => x[1]));
}
/** `n` different stories, all with held-back combinations or all without. */
function collect(p, held, wanted, seed, n) {
  const r = seededRandom(seed), out = [], seen = new Set();
  for (let tries = 0; out.length < n; tries++) {
    if (tries > 1000 * n) throw new RangeError("the patterns do not give enough different stories");
    const s = makeStory(p, r);
    if (held.has(comboOf(s)) === wanted && !seen.has(s.text)) { seen.add(s.text); out.push(s); }
  }
  return out;
}
/** Everything the models need: the stories, the vocabulary, and the stories as word numbers with the start marker in front. */
export function buildStories(p) {
  const held = heldBack(p), training = collect(p, held, false, SEEDS.training, p.trainingStories), test = collect(p, held, true, SEEDS.test, p.testStories);
  const fixed = [p.first, ...p.last].flatMap(words).filter((w) => !w.startsWith("{"));
  const vocabulary = [...new Set([START, ...p.names, ...p.places, ...p.colours, ...p.things, ...p.middle.flatMap(words), ...fixed])];
  const number = new Map(vocabulary.map((w, i) => [w, i])), encode = (text) => [0, ...words(text).map((w) => number.get(w))];
  const longest = Math.max(...[...training, ...test].map((s) => words(s.text).length));
  return { training, test, vocabulary, number, encode, trainingIds: training.map((s) => encode(s.text)), testIds: test.map((s) => encode(s.text)), longest,
    ask: { place: number.get(p.askPlaceAfter), colour: number.get(p.askColourAfter) } };
}
/** How many words back the answer to a question stands: counted from the word that asks (“from” or “looked”). A model that sees the last 3 words sees distances 0, 1 and 2. */
export function distanceBack(ids, ask) {
  const gap = ids.lastIndexOf(ask) + 1;
  return gap - 1 - ids.lastIndexOf(ids[gap], gap - 1);
}
/** What is wrong with a patterns file, in words. An empty list means that the task still works. */
export function patternProblems(p, windowSize = 3) {
  const out = [], lists = [p.names, p.places, p.colours, p.things], combos = lists.reduce((n, l) => n * l.length, 1);
  if (new Set(lists.flat()).size !== lists.flat().length) out.push("a word is used twice in the names, places, colours and things");
  if (!(p.heldBack > 0 && p.heldBack < combos)) out.push("heldBack must leave some combinations for training and some for the test");
  const open = [p.askPlaceAfter, p.askColourAfter], uses = (w) => [p.first, ...p.middle, ...p.last].flatMap(words).filter((x) => x === w).length;
  for (const w of open) if (uses(w) !== 1) out.push(`“${w}” must stand in the sentences exactly once`);
  if (out.length) return out;
  const s = buildStories(p);
  for (const ids of [...s.trainingIds, ...s.testIds]) for (const [name, ask] of Object.entries(s.ask)) if (distanceBack(ids, ask) < windowSize) { out.push(`an answer (${name}) stands within the last ${windowSize} words`); return out; }
  return out;
}
/** A short fingerprint of the patterns, stored with the trained models (FNV-1a over the text of the data). */
export function fingerprint(p) {
  const { about, ...data } = p;
  let h = 0x811c9dc5;
  for (const c of JSON.stringify(data)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}
