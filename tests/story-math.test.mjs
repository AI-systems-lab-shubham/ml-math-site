import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { START, buildStories, distanceBack, fingerprint, heldBack, patternProblems } from "../assets/js/story-math.mjs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), patterns = JSON.parse(read("data/story-patterns.json")), S = buildStories(patterns);
const combo = (s) => [s.name, s.place, s.colour, s.thing].join(" ");

test("400 training stories and 60 test stories, all different, the same on every call", () => {
  assert.equal(S.training.length, 400); assert.equal(S.test.length, 60); assert.equal(new Set([...S.training, ...S.test].map((s) => s.text)).size, 460);
  assert.deepEqual(buildStories(patterns).trainingIds, S.trainingIds);
});
test("no combination of name, place, colour and thing in the test stories appears in training", () => {
  const seen = new Set(S.training.map(combo)), held = heldBack(patterns); assert.equal(held.size, 120);
  for (const s of S.test) { assert.ok(!seen.has(combo(s)), s.text); assert.ok(held.has(combo(s))); }
});
test("every place and every colour of the test stories was seen in training", () => {
  for (const k of ["name", "place", "colour", "thing"]) { const seen = new Set(S.training.map((s) => s[k])); for (const s of S.test) assert.ok(seen.has(s[k])); }
});
test("no answer lies within the last 3 words: they are 10 to 26 words back", () => {
  const far = [...S.trainingIds, ...S.testIds].flatMap((ids) => Object.values(S.ask).map((a) => distanceBack(ids, a)));
  assert.equal(Math.min(...far), 10); assert.equal(Math.max(...far), 26);
});
test("the gap is filled by the story's own place and colour", () => {
  S.test.forEach((s, i) => { const ids = S.testIds[i], after = (a) => S.vocabulary[ids[ids.lastIndexOf(a) + 1]]; assert.equal(after(S.ask.place), s.place); assert.equal(after(S.ask.colour), s.colour); });
});
test("the vocabulary: 48 words with the full stop, plus the start marker, and every story can be read back", () => {
  assert.equal(S.vocabulary.length, 49); assert.equal(S.vocabulary[0], START); assert.equal(S.longest, 32);
  S.training.forEach((s, i) => assert.equal(S.trainingIds[i].slice(1).map((k) => S.vocabulary[k]).join(" "), s.text));
});
test("the patterns file passes its rules, and broken ones are named", () => {
  assert.deepEqual(patternProblems(patterns), []); const bad = (change) => patternProblems({ ...patterns, ...change }).join();
  assert.match(bad({ things: ["blue"] }), /used twice/); assert.match(bad({ heldBack: 0 }), /heldBack/); assert.match(bad({ middle: ["a word from me ."] }), /exactly once/);
  assert.match(bad({ first: "{name} {thing} {place} {colour}", middle: ["so"], middleCount: [1, 1], last: ["looked {colour}", "from {place}"] }), /within the last 3 words/);
});
test("the fingerprint changes with the patterns and not with the note", () => {
  assert.equal(fingerprint(patterns), fingerprint({ ...patterns, about: "" })); assert.notEqual(fingerprint(patterns), fingerprint({ ...patterns, heldBack: 119 }));
});
