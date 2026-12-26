import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { shuffled, seedFor, seededRandom, cleanQuiz, mergeQuiz, attemptKey } from "../assets/js/quiz-core.mjs";
import { createProgress, mergeStates, readState, STORAGE_KEY } from "../assets/js/progress.mjs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const course = JSON.parse(read("data/course.json"));
const at = (n) => new Date(Date.UTC(2026, 0, 1, 0, 0, n)).toISOString();
const rec = (n, correct = true, hint = false) => ({ correct, hint, at: at(n) });
const fakeStorage = (initial = {}) => { const data = { ...initial }; return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } }; };
const make = (storage, seconds = 1, target = null) => createProgress({ course, storage, now: () => at(seconds), target });
const savedQuiz = (s) => JSON.parse(s.data[STORAGE_KEY]).quiz;
const C = "m00-slope", S = "spot-slope", K = `${C}/${S}`;

// ---- shuffle ----
test("shuffled: same seed, same order; nothing lost or added; the input is left alone", () => {
  const items = ["a", "b", "c", "d"];
  for (let seed = 0; seed < 200; seed++) {
    assert.deepEqual(shuffled(items, seed), shuffled(items, seed));
    assert.deepEqual([...shuffled(items, seed)].sort(), items);
  }
  assert.deepEqual(items, ["a", "b", "c", "d"]);
  assert.deepEqual(shuffled([], 1), []);
});
test("shuffled: every option reaches every position, evenly, for 2 to 5 options and for a real item id", () => {
  const N = 6000;
  for (const n of [2, 3, 4, 5]) {
    const hits = Array.from({ length: n }, () => Array(n).fill(0));
    for (let page = 0; page < N; page++) shuffled([...Array(n).keys()], seedFor(page * 7919, S)).forEach((item, pos) => hits[item][pos]++);
    for (const h of hits.flat()) assert.ok(Math.abs(h / N - 1 / n) < 0.04, `${n} options: share ${h / N}`);
  }
});
test("two questions with the same page seed do not always share an order", () => {
  let differ = 0;
  for (let s = 0; s < 100; s++) if (shuffled([0, 1, 2], seedFor(s, "spot-eq")).join() !== shuffled([0, 1, 2], seedFor(s, "spot-exp")).join()) differ++;
  assert.ok(differ > 50);
});
test("seededRandom stays in [0, 1)", () => {
  const r = seededRandom(4294967295);
  for (let i = 0; i < 1000; i++) { const x = r(); assert.ok(x >= 0 && x < 1); }
});

// ---- ids ----
// The fixture is a safeguard, not a copy of course.json: a renamed id would orphan learners' saved first attempts. Add a new
// card's ids to it when the card is built; never change an existing one.
test("item ids are the pinned ones (never rename or drop one: saved attempts point at them) and unique per concept", () => {
  const pinned = JSON.parse(read("tests/fixtures/question-ids.json"));
  const seen = new Set();
  for (const c of course.modules.flatMap((m) => m.concepts).filter((x) => x.status === "built")) {
    const page = read(`${c.path}index.html`);
    const predict = [...page.matchAll(/data-predict="([^"]*)"/g)].map((m) => m[1]);
    const spot = [...page.matchAll(/<div class="check spot-it">[\s\S]*?<\/fieldset>/g)].map((m) => {
      const names = new Set([...m[0].matchAll(/type="radio" name="([^"]*)"/g)].map((x) => x[1]));
      assert.equal(names.size, 1, `${c.id}: one radio group per Spot it`);
      assert.equal([...m[0].matchAll(/data-correct/g)].length, 1, `${c.id}: one correct option`);
      return [...names][0];
    });
    if (/data-checks=/.test(page)) for (const it of JSON.parse(read(`data/checks/${c.id}.json`)).items) {
      if (it.slot === "predict") predict.push(it.id);
      if (it.slot === "spot") spot.push(`spot-${c.id}-${it.id}`);
    }
    assert.deepEqual({ predict, spot }, pinned[c.id], c.id);
    for (const id of [...predict, ...spot]) {
      const key = attemptKey(c.id, id);
      assert.ok(!seen.has(key), `${key} repeats`);
      seen.add(key);
      assert.deepEqual(Object.keys(cleanQuiz({ [key]: rec(1) })), [key], `${key} is a valid key`);
    }
  }
  assert.equal(Object.keys(pinned).length, new Set([...seen].map((k) => k.split("/")[0])).size);
});

// ---- validation and merging ----
test("cleanQuiz drops each kind of bad record and unknown fields, keeping the good ones", () => {
  const bad = { "no-slash": rec(1), "a/b/c": rec(1), "a/<b>": rec(1), "a/b1": null, "a/b2": [], "a/b3": { ...rec(1), correct: "yes" }, "a/b4": { correct: true, at: at(1) },
    "a/b5": { ...rec(1), at: "yesterday" }, "a/b6": { ...rec(1), at: 5 }, "a/b7": { ...rec(1), at: "1" } };
  assert.deepEqual(cleanQuiz({ ...bad, [K]: { ...rec(1), text: "extra" } }), { [K]: rec(1) });
  assert.deepEqual(cleanQuiz(JSON.parse(`{"__proto__":{"correct":true,"hint":false,"at":"${at(1)}"}}`)), {});
  for (const raw of [null, undefined, 3, "x", []]) assert.deepEqual(cleanQuiz(raw), {});
});
test("bad quiz data never costs the learner their other progress, on load or import", () => {
  const progress = { v: 2, concepts: { [C]: { status: "complete", statusAt: at(1) } }, last: null, open: {}, quiz: { [K]: rec(2), junk: 1 } };
  for (const quiz of [progress.quiz, "broken", null]) {
    const want = quiz === progress.quiz ? { [K]: rec(2) } : {};
    const p = make(fakeStorage({ [STORAGE_KEY]: JSON.stringify({ ...progress, quiz }) }));
    assert.equal(p.recovered, false);
    assert.equal(p.status(C), "complete");
    assert.deepEqual(JSON.parse(p.exportJSON()).progress.quiz, want);
    const q = make(fakeStorage());
    assert.equal(q.importJSON(JSON.stringify({ app: "mlmath", version: 2, progress: { ...progress, quiz } })).ok, true);
    assert.equal(q.status(C), "complete");
    assert.deepEqual(JSON.parse(q.exportJSON()).progress.quiz, want);
  }
});
test("mergeQuiz and mergeStates: earliest wins per item in either order, a tie goes to stored, others are kept", () => {
  const a = { "a/x": rec(1, false), "a/y": rec(9), "a/only": rec(3) };
  const b = { "a/x": rec(5, true), "a/y": rec(2, false), "b/only": rec(4) };
  const want = { "a/x": rec(1, false), "a/y": rec(2, false), "a/only": rec(3), "b/only": rec(4) };
  assert.deepEqual(mergeQuiz(a, b), want);
  assert.deepEqual(mergeQuiz(b, a), want);
  assert.deepEqual(mergeQuiz({ "a/x": rec(1, true) }, { "a/x": rec(1, false) }), { "a/x": rec(1, false) });
  const st = (quiz) => readState({ v: 2, concepts: {}, quiz }).state;
  assert.deepEqual(mergeStates(st(a), st(b)).quiz, want);
});

// ---- the store ----
test("only the first attempt is saved: a retry changes nothing, even with the clock set back, and it survives a reload", () => {
  const s = fakeStorage();
  const p = make(s, 100);
  assert.equal(p.recordAttempt(C, S, { correct: false, hint: true }), true);
  const before = s.data[STORAGE_KEY];
  assert.equal(p.recordAttempt(C, S, { correct: true, hint: false }), false);
  assert.equal(p.recordAttempt(C, S, { correct: true, hint: false, at: at(1) }), false);
  assert.equal(s.data[STORAGE_KEY], before);
  const again = make(s, 200);
  assert.deepEqual(again.firstAttempt(C, S), rec(100, false, true));
  assert.equal(again.recordAttempt(C, S, { correct: true, hint: false }), false);
  assert.equal(JSON.parse(before).v, 2);
});
test("unknown concepts and malformed attempts are refused", () => {
  const p = make(fakeStorage());
  assert.equal(p.recordAttempt("nope", S, { correct: true, hint: false }), false);
  assert.equal(p.recordAttempt(C, "Bad Id", { correct: true, hint: false }), false);
  assert.equal(p.recordAttempt(C, S, { correct: 1, hint: false }), false);
  assert.equal(p.firstAttempt(C, S), null);
});
test("two open tabs: each sees the other's first attempt, and no status change loses one", () => {
  const s = fakeStorage(), a = make(s, 10), b = make(s, 20);
  a.recordAttempt(C, S, { correct: false, hint: false });
  assert.equal(b.recordAttempt(C, S, { correct: true, hint: false }), false);
  b.recordAttempt(C, "slope", { correct: true, hint: true });
  a.setStatus(C, "complete");
  assert.deepEqual(savedQuiz(s), { [K]: rec(10, false), [`${C}/slope`]: rec(20, true, true) });
});
test("a tab holding an attempt that storage lost puts it back on its next change", () => {
  const s = fakeStorage(), a = make(s, 10);
  a.recordAttempt(C, S, { correct: true, hint: false });
  s.data[STORAGE_KEY] = JSON.stringify({ v: 2, concepts: {}, last: null, open: {}, quiz: {} });
  a.setStatus(C, "complete");
  assert.deepEqual(savedQuiz(s), { [K]: rec(10) });
});
test("export and import carry attempts; importing merges them (earliest wins) and replaces statuses", () => {
  const from = make(fakeStorage(), 5);
  from.recordAttempt(C, S, { correct: false, hint: false });
  from.recordAttempt(C, "slope", { correct: true, hint: false, at: at(50) });
  const s = fakeStorage(), to = make(s, 20);
  to.setStatus("m00-trig", "complete");
  to.recordAttempt(C, S, { correct: true, hint: false });
  to.recordAttempt(C, "slope", { correct: false, hint: true });
  make(s, 30).recordAttempt("m00-trig", "trig", { correct: true, hint: false });   // another tab, no storage event yet
  const before = to.exportJSON();
  assert.equal(to.importJSON(from.exportJSON()).ok, true);
  assert.deepEqual(savedQuiz(s), { [K]: rec(5, false), [`${C}/slope`]: rec(20, false, true), "m00-trig/trig": rec(30) });
  assert.equal(to.status("m00-trig"), "not-started");
  assert.equal(to.importJSON(before, { exact: true }).ok, true);   // Undo import
  assert.deepEqual(savedQuiz(s), JSON.parse(before).progress.quiz);
  assert.equal(to.status("m00-trig"), "complete");
});
test("blocked storage: the first attempt is kept in memory", () => {
  const blocked = { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("SecurityError"); } };
  const p = make(blocked, 3);
  assert.equal(p.recordAttempt(C, S, { correct: true, hint: false }), true);
  assert.equal(p.recordAttempt(C, S, { correct: false, hint: false }), false);
  assert.deepEqual(p.firstAttempt(C, S), rec(3));
});
test("data from a later version is not written to by an attempt", () => {
  const future = '{"v":3,"quiz":"new shape"}', s = fakeStorage({ [STORAGE_KEY]: future });
  make(s).recordAttempt(C, S, { correct: true, hint: false });
  assert.equal(s.data[STORAGE_KEY], future);
});
