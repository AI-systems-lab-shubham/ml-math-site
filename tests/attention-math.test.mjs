import test from "node:test";
import assert from "node:assert/strict";
import { WORDS, TABLE, PLACES, oneHot, lookup, oneHotTimes, plus, wordAt, tableSize, tableSlopes, rowStep, VECTORS, STORIES, IDEAS, lookBack, tryIdea, shareSlope, mixOf, times, KEY, VALUE, QUERY, orderSums, SENTENCES, rowsOf, selfAttention, scaledScore, chancesFor, matTimes, transposed, allowedScores } from "../assets/js/attention-math.mjs";
import { softmax } from "../assets/js/probability-math.mjs";
import { NET, networkForward, softmaxLoss } from "../assets/js/network-math.mjs";
import { numericalGradient, numericalDerivative } from "../assets/js/calculus-math.mjs";
import { seededRandom } from "../assets/js/analytic-math.mjs";

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);

/* ---------- embeddings and word order ---------- */
test("a lookup is a one-hot list times the table: every word here, and 50 random tables", () => {
  WORDS.forEach((_, i) => assert.deepEqual(oneHotTimes(oneHot(5, i), TABLE).map((v) => v + 0), lookup(TABLE, i)));
  const r = seededRandom(81);
  for (let k = 0; k < 50; k++) { const n = 1 + (k % 9), d = 1 + (k % 4), t = Array.from({ length: n }, () => Array.from({ length: d }, () => r() * 4 - 2)), i = k % n; oneHotTimes(oneHot(n, i), t).forEach((v, j) => near(v, t[i][j], 1e-12)); }
});
test("“from” is (1, 1), place 4 is (0, 1), and together they are the network's input (1, 2)", () => {
  assert.deepEqual(lookup(TABLE, 4), [1, 1]); assert.deepEqual(PLACES[3], [0, 1]); assert.deepEqual(wordAt("from", 4), [1, 2]);
  assert.deepEqual(networkForward(NET, wordAt("from", 4)).h, [2, 1]);
});
test("no two words share a row, no two places share their numbers", () => {
  for (const t of [TABLE, PLACES]) assert.equal(new Set(t.map(String)).size, t.length);
});
test("the word vectors of the attention lessons are row + place: tom, school or town, blue, from", () => {
  assert.deepEqual([["tom", 1], ["school", 2], ["town", 2], ["blue", 3], ["from", 4]].map(([w, p]) => wordAt(w, p)), [[-0.5, -1], [1, 0], [0.5, -1], [0.5, 1], [1, 2]]);
});
test("added up without place numbers, a swap of two words changes nothing; from different places the same word differs", () => {
  const sum = (ws) => ws.map((w) => lookup(TABLE, WORDS.indexOf(w))).reduce(plus); assert.deepEqual(sum(["tom", "blue"]), sum(["blue", "tom"]));
  assert.notDeepEqual(wordAt("tom", 1), wordAt("tom", 3));
});
test("a plain sum ignores the order even with place numbers added: every order of three words in 50 random tables", () => {
  const r = seededRandom(82), list = () => Array.from({ length: 3 }, () => [r() * 4 - 2, r() * 4 - 2]), orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (let k = 0; k < 50; k++) {
    const words = list(), places = list(), total = (o) => o.map((w, i) => plus(words[w], places[i])).reduce(plus), first = total(orders[0]);
    for (const o of orders) total(o).forEach((v, j) => near(v, first[j], 1e-12));
  }
});
test("tom saw ann and ann saw tom: 5 and 5 when the placed numbers are added, 5 and 6 when each goes through a neuron with ReLU first", () => {
  const a = orderSums(["tom", "saw", "ann"]), b = orderSums(["ann", "saw", "tom"]);
  assert.deepEqual(a, { placed: [3, 1, 1], bent: [3, 1, 1], bareSum: 5, sum: 5, bentSum: 5 }); assert.deepEqual(b, { placed: [5, 1, -1], bent: [5, 1, 0], bareSum: 5, sum: 5, bentSum: 6 });
});
test("one step of 0.05 on the row of “from”: slopes 2.559 and −1.097, row (0.872, 1.055), loss 1.313 → 0.955; the other rows get slope 0", () => {
  const s = rowStep("from", 4, 0, 0.05), all = tableSlopes("from", 4, 0);
  near(s.slope[0], 2.5587, 1e-4); near(s.slope[1], -1.0966, 1e-4); near(s.row[0], 0.8721, 1e-4); near(s.row[1], 1.0548, 1e-4); near(s.before, 1.3133, 1e-4); near(s.after, 0.9555, 1e-4);
  all.slice(0, 4).forEach((r) => assert.deepEqual(r, [0, 0]));
  const e = numericalGradient((v) => softmaxLoss(networkForward(NET, plus(oneHotTimes(oneHot(5, 4), [0, 1, 2, 3, 4].map((i) => v.slice(2 * i, 2 * i + 2))), PLACES[3])).s, [1, 0]), TABLE.flat());
  all.flat().forEach((v, i) => near(v, e[i], 1e-6));
});
test("the Predict question: 30 words with 8 numbers each make 240", () => { assert.equal(tableSize(30, 8), 240); assert.equal(tableSize(WORDS.length, 2), TABLE.flat().length); });

/* ---------- inventing attention ---------- */
const by = (id) => IDEAS.find((i) => i.id === id), chances = (id) => STORIES.map((st) => tryIdea(by(id), st).chance), close = (got, want, tol = 5e-4) => got.forEach((v, i) => near(v, want[i], tol));
test("the word table: keys and values of all five words, and the query of “from” is (2, 0)", () => {
  const row = (w) => [VECTORS[w], times(KEY, VECTORS[w]), times(VALUE, VECTORS[w]).map((v) => v + 0)];
  assert.deepEqual(row("tom"), [[-0.5, -1], [0, -2], [1, -1]]); assert.deepEqual(row("school"), [[1, 0], [2, 0], [0, 2]]); assert.deepEqual(row("town"), [[0.5, -1], [2, -2], [1, 1]]);
  assert.deepEqual(row("blue"), [[0.5, 1], [0, 2], [-1, 1]]); assert.deepEqual(row("from"), [[1, 2], [0, 4], [-2, 2]]); assert.deepEqual(lookBack(["tom"]).query, [2, 0]);
});
test("scores 0, 4, 0: shares 0.018, 0.965, 0.018 undivided and 0.053, 0.894, 0.053 divided by √2, following the place when it moves", () => {
  for (const [st, k] of STORIES.map((st, i) => [st, i === 2 ? 2 : 1])) {
    const raw = tryIdea(by("match"), st), div = tryIdea(by("divided"), st);
    assert.deepEqual(raw.scores.map((v) => v + 0), [0, 1, 2].map((i) => (i === k ? 4 : 0)));
    close(raw.shares, [0, 1, 2].map((i) => (i === k ? 0.9647 : 0.0177))); close(div.shares, [0, 1, 2].map((i) => (i === k ? 0.8943 : 0.0529))); near(div.scaled[k], 2.8284, 1e-4);
  }
});
test("the ideas on the three stories: chance of the right answer, and how many each gets right", () => {
  close(chances("alone"), [0.2689, 0.7311, 0.7311]); close(chances("average"), [0.5, 0.8411, 0.8411]); close(chances("fixed"), [0.8455, 0.9427, 0.2592]);
  close(chances("match"), [0.8692, 0.9493, 0.9493]); close(chances("divided"), [0.8433, 0.9421, 0.9421]);
  assert.deepEqual(IDEAS.map((i) => STORIES.filter((st) => tryIdea(i, st).ok).length), [2, 2, 2, 3, 3]);
  assert.equal(tryIdea(by("average"), STORIES[0]).ok, false, "a coin toss is not right");
});
test("the school story step by step: mix (0, 1.789), input (1, 3.789), school 0.843", () => {
  const r = tryIdea(by("divided"), STORIES[0]); close(r.mix, [0, 1.7886]); close(r.input, [1, 3.7886]); near(r.chance, 0.8433, 1e-4);
});
test("shares are positive and add up to 1; the mix is an average that stays inside the values", () => {
  for (const i of IDEAS.slice(1)) for (const st of STORIES) { const r = tryIdea(i, st); near(r.shares.reduce((a, b) => a + b, 0), 1, 1e-12); r.mix.forEach((m, j) => { const c = r.values.map((v) => v[j]); assert.ok(m >= Math.min(...c) - 1e-12 && m <= Math.max(...c) + 1e-12); }); }
  assert.deepEqual(mixOf([0.5, 0.5], [[2, 0], [0, 4]]), [1, 2]);
});
test("the slope of the place's share: 0.034 undivided, 0.095 divided, 0.067 measured from the score before dividing", () => {
  const at = (u) => softmax([0, u, 0])[1], d = Math.SQRT2;
  near(shareSlope(at(4)), 0.0341, 1e-4); near(shareSlope(at(4 / d)), 0.0945, 1e-4); near(shareSlope(at(4 / d)) / d, 0.0668, 1e-4);
  near(shareSlope(at(4)), numericalDerivative(at, 4), 1e-8); near(shareSlope(at(4 / d)) / d, numericalDerivative((u) => at(u / d), 4), 1e-8);
});
test("the values keep school and town apart in the mix", () => {
  const school = lookBack(STORIES[0].words).mix, town = lookBack(STORIES[1].words).mix; assert.ok(Math.abs(school[0] - town[0]) > 0.5);
});
test("the Predict question: scaled scores ln 6, 0, 0 give the first share 0.75", () => near(softmax([Math.log(6), 0, 0])[0], 0.75, 1e-12));

/* ---------- self-attention in full ---------- */
const X4 = rowsOf(SENTENCES.school), randomX = (r, n) => Array.from({ length: n }, () => [r() * 4 - 2, r() * 4 - 2]);
test("all words at once agree with one word at a time: queries, keys, values, scores and mixes", () => {
  const r = selfAttention(X4);
  X4.forEach((x, i) => {
    for (const [M, table] of [[r.Q, QUERY], [r.K, KEY], [r.V, VALUE]]) M[i].forEach((v, j) => near(v, times(table, x)[j], 1e-12));
    const seen = X4.slice(0, i + 1), shares = softmax(seen.map((y) => scaledScore(times(QUERY, x), times(KEY, y))));
    mixOf(shares, seen.map((y) => times(VALUE, y))).forEach((v, j) => near(v, r.mix[i][j], 1e-12));
  });
});
test("the tables of the school story: Q, K, V, scores, and the row of “from”", () => {
  const r = selfAttention(X4), plain = (M) => M.map((row) => row.map((v) => v + 0));
  assert.deepEqual(plain(r.Q), [[-1, 0], [2, 2], [1, 0], [2, 0]]); assert.deepEqual(plain(r.K), [[0, -2], [2, 0], [0, 2], [0, 4]]); assert.deepEqual(plain(r.V), [[1, -1], [0, 2], [-1, 1], [-2, 2]]);
  assert.deepEqual(plain(r.scores), [[0, -2, 0, 0], [-4, 4, 4, 8], [0, 2, 0, 0], [0, 4, 0, 0]]);
  close(r.shares[3], [0.0502, 0.8494, 0.0502, 0.0502], 1e-4); close(r.mix[3], [-0.1004, 1.7992], 1e-4); close(r.out[3], [0.8996, 3.7992], 1e-4);
});
test("the unchanged network after self-attention: school 0.864, and town 0.900 in the town story", () => {
  near(chancesFor(selfAttention(X4).out[3])[0], 0.8641, 1e-4); near(chancesFor(selfAttention(rowsOf(SENTENCES.town)).out[3])[1], 0.9, 1e-4);
  const f = networkForward(NET, selfAttention(X4).out[3]); near(f.z[1], -0.1004, 1e-4); assert.equal(f.h[1], 0);
});
test("the mask: shares of later words are 0, every row adds up to 1, the first word gives itself 1, on 50 random texts", () => {
  const r = seededRandom(83);
  for (let k = 0; k < 50; k++) {
    const { shares } = selfAttention(randomX(r, 2 + (k % 5))); assert.equal(shares[0][0], 1);
    shares.forEach((row, i) => { near(row.reduce((a, b) => a + b, 0), 1, 1e-12); row.forEach((v, j) => (j > i ? assert.equal(v, 0) : assert.ok(v > 0))); });
  }
});
test("with the mask, changing a later word changes no earlier result; without it, it does", () => {
  const other = [...X4.slice(0, 3), [3, -1]], a = selfAttention(X4), b = selfAttention(other); assert.deepEqual(a.out.slice(0, 3), b.out.slice(0, 3)); assert.notDeepEqual(a.out[3], b.out[3]);
  assert.notDeepEqual(selfAttention(X4, { mask: false }).out[0], selfAttention(other, { mask: false }).out[0]);
});
test("without the mask, “blue” gives 0.141 to “from”, the word it has to predict", () => near(selfAttention(X4, { mask: false }).shares[2][3], 0.1406, 1e-4));
test("words as columns give the same scores, flipped", () => {
  const Q = matTimes(QUERY, transposed(X4)), K = matTimes(KEY, transposed(X4)), S = matTimes(transposed(K), Q), { scores } = selfAttention(X4);
  S.forEach((row, j) => row.forEach((v, i) => near(v, scores[i][j], 1e-12)));
});
test("the Predict question: (1, 2, 0, 1) and (3, 2, 5, 0) score 7, and 3.5 after dividing by √4", () => assert.equal(scaledScore([1, 2, 0, 1], [3, 2, 5, 0]), 3.5));
test("allowed scores under the mask: 10 for 4 words, 15 for 5, counted in the real table", () => {
  assert.equal(allowedScores(4), 10); assert.equal(allowedScores(5), 15); assert.equal(allowedScores(4) * 8 * 6, 480);
  assert.equal(selfAttention(rowsOf(SENTENCES.school)).scaled.flat().filter((v) => v !== -Infinity).length, allowedScores(4));
});
