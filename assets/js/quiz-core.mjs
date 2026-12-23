// The pure part of the questions: the order Spot it options are shown in, and the record of a learner's first attempt.
// No DOM and no storage. The mounts are in widgets.mjs and quiz.mjs, the saving is in progress.mjs.

const isPlain = (o) => o !== null && typeof o === "object" && !Array.isArray(o);

/** Mixes a text (an item id) into a seed, so two questions on one page get different orders. FNV-1a, 32 bits. */
export function seedFor(seed, text) {
  let h = (seed ^ 0x811c9dc5) >>> 0;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0;
  return h;
}

/** A repeatable random source: the same seed gives the same numbers in [0, 1). mulberry32. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A new array with the same items in an order fixed by `seed` (Fisher-Yates). The input is not changed. */
export function shuffled(items, seed) {
  const out = [...items];
  const rand = seededRandom(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---- first attempts: { "<concept id>/<item id>": { correct, hint, at } } ----
const KEY = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

export const attemptKey = (conceptId, itemId) => `${conceptId}/${itemId}`;

/** The record with only its known fields, or null when the key or any field is wrong. */
export function cleanAttempt(key, rec) {
  if (!KEY.test(key) || !isPlain(rec)) return null;
  if (typeof rec.correct !== "boolean" || typeof rec.hint !== "boolean") return null;
  if (typeof rec.at !== "string" || !ISO.test(rec.at) || Number.isNaN(Date.parse(rec.at))) return null;
  return { correct: rec.correct, hint: rec.hint, at: rec.at };
}

/** Saved or imported attempts, with every bad record dropped. Anything that is not an object gives {}. */
export function cleanQuiz(raw) {
  const out = {};
  if (!isPlain(raw)) return out;
  for (const [key, rec] of Object.entries(raw)) {
    const ok = cleanAttempt(key, rec);
    if (ok) out[key] = ok;
  }
  return out;
}

/** Per item the earliest attempt wins; a tie goes to `stored`. */
export function mergeQuiz(local, stored) {
  const out = { ...stored };
  for (const [key, rec] of Object.entries(local)) {
    if (!out[key] || Date.parse(rec.at) < Date.parse(out[key].at)) out[key] = rec;
  }
  return out;
}
