// Maths for Module 7 (information theory). Pure functions, no DOM; covered by tests/information-math.test.mjs.

/** One bit in nats: ln 2. Multiply bits by it to get nats. */
export const NATS_PER_BIT = Math.LN2;

/** The surprise of something with probability p: −log p, in "bits" (base 2) or "nats" (base e). A probability of 0 has no finite surprise (Infinity); anything outside 0 to 1 is not a probability (NaN). */
export function surprise(p, unit = "bits") {
  if (!(p >= 0 && p <= 1)) return NaN;
  const s = unit === "nats" ? -Math.log(p) : -Math.log2(p);
  return s === 0 ? 0 : s;   // never −0
}

/** The average surprise when these are the probabilities that were given to what really happened, one per case. */
export const averageSurprise = (given, unit = "bits") => given.reduce((s, p) => s + surprise(p, unit), 0) / given.length;

/** Cross-entropy of predictions q against true shares p: −Σ p·log q. An option that never happens (share 0) adds nothing, whatever was predicted for it. */
export const crossEntropy = (shares, predicted, unit = "bits") => shares.reduce((s, p, i) => (p === 0 ? s : s + p * surprise(predicted[i], unit)), 0);
