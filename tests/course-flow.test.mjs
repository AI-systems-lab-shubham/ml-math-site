import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { continueTarget, overviewAction, chain } from "../assets/js/course.mjs";
import { cleanUi } from "../assets/js/ui-state.mjs";

const course = JSON.parse(readFileSync(new URL("../data/course.json", import.meta.url), "utf8"));

test("Continue: same module goes to the next concept page", () => {
  assert.deepEqual(continueTarget(course, "m00-variables"), { kind: "concept", path: "modules/00-foundations/equations/", title: "Equations", id: "m00-equations" });
});
test("Continue: the last concept of a module goes to the next built module's overview", () => {
  const t = continueTarget(course, "m00-notation");
  assert.equal(t.kind, "module");
  assert.equal(t.path, "modules/01-linear-algebra/");
});
test("Continue: Matrix multiplication now continues to the next concept, not to the end of the course", () => {
  assert.deepEqual(continueTarget(course, "m01-matmul"), { kind: "concept", path: "modules/01-linear-algebra/transpose-inverse/", title: "Transpose, identity and inverse", id: "m01-transpose" });
});
test("Continue: each new Module 1 concept continues to the next one", () => {
  assert.equal(continueTarget(course, "m01-transpose").id, "m01-systems");
  assert.equal(continueTarget(course, "m01-systems").id, "m01-span");
  assert.equal(continueTarget(course, "m01-span").id, "m01-transformations");
});
test("Continue: Linear transformations, the last concept of Module 1, continues to the Module 2 overview", () => {
  assert.deepEqual(continueTarget(course, "m01-transformations"), { kind: "module", path: "modules/02-analytic-geometry/", title: "Analytic geometry", id: "m02" });
});
test("Continue: each Module 2 concept continues to the next one", () => {
  const ids = ["m02-norms", "m02-distance", "m02-dot-product", "m02-angle-cosine", "m02-orthogonality", "m02-projections", "m02-sqrt-dk"];
  assert.deepEqual(course.modules.find((m) => m.id === "m02").concepts.map((c) => c.id), ids);
  ids.slice(0, -1).forEach((id, i) => assert.equal(continueTarget(course, id).id, ids[i + 1]));
});
test("Continue: Why divide by the square root of d_k, the last concept of Module 2, continues to the Module 3 overview", () => {
  assert.deepEqual(continueTarget(course, "m02-sqrt-dk"), { kind: "module", path: "modules/03-matrix-decompositions/", title: "Matrix decompositions", id: "m03" });
});
test("Continue: each Module 3 concept continues to the next one", () => {
  const ids = ["m03-determinant", "m03-trace", "m03-eigenvectors", "m03-eigendecomposition", "m03-svd", "m03-low-rank"];
  assert.deepEqual(course.modules.find((m) => m.id === "m03").concepts.map((c) => c.id), ids);
  ids.slice(0, -1).forEach((id, i) => assert.equal(continueTarget(course, id).id, ids[i + 1]));
});
test("Continue: Low-rank approximation, the last concept of Module 3, continues to the Module 4 overview", () => {
  assert.deepEqual(continueTarget(course, "m03-low-rank"), { kind: "module", path: "modules/04-vector-calculus/", title: "Vector calculus", id: "m04" });
});
test("Continue: each Module 4 concept continues to the next one", () => {
  const ids = ["m04-derivatives", "m04-partial-derivatives", "m04-chain-rule", "m04-gradients", "m04-backpropagation"];
  assert.deepEqual(course.modules.find((m) => m.id === "m04").concepts.map((c) => c.id), ids);
  ids.slice(0, -1).forEach((id, i) => assert.equal(continueTarget(course, id).id, ids[i + 1]));
});
test("Continue: Backpropagation, the last concept of Module 4, continues to the Module 5 overview", () => {
  assert.deepEqual(continueTarget(course, "m04-backpropagation"), { kind: "module", path: "modules/05-probability/", title: "Probability and distributions", id: "m05" });
});
test("Continue: each Module 5 concept continues to the next one", () => {
  const ids = ["m05-probability-basics", "m05-conditional-probability", "m05-softmax"];
  assert.deepEqual(course.modules.find((m) => m.id === "m05").concepts.map((c) => c.id), ids);
  ids.slice(0, -1).forEach((id, i) => assert.equal(continueTarget(course, id).id, ids[i + 1]));
});
test("Continue: Softmax, the last concept of Module 5, continues to the Module 6 overview", () => {
  assert.deepEqual(continueTarget(course, "m05-softmax"), { kind: "module", path: "modules/06-optimisation/", title: "Continuous optimisation", id: "m06" });
});
test("Continue: each Module 6 concept continues to the next one", () => {
  const ids = ["m06-loss", "m06-gradient-descent", "m06-learning-rate"];
  assert.deepEqual(course.modules.find((m) => m.id === "m06").concepts.map((c) => c.id), ids);
  ids.slice(0, -1).forEach((id, i) => assert.equal(continueTarget(course, id).id, ids[i + 1]));
});
test("Continue: Learning rate, the last concept of Module 6, continues to the Module 7 overview", () => {
  assert.deepEqual(continueTarget(course, "m06-learning-rate"), { kind: "module", path: "modules/07-information-theory/", title: "Information theory", id: "m07" });
});
test("Continue: Surprise continues to Cross-entropy, which continues to the Module 10 overview, past the modules set aside for later", () => {
  assert.deepEqual(course.modules.find((m) => m.id === "m07").concepts.map((c) => c.id), ["m07-surprise", "m07-cross-entropy"]);
  assert.equal(continueTarget(course, "m07-surprise").id, "m07-cross-entropy");
  assert.deepEqual(continueTarget(course, "m07-cross-entropy"), { kind: "module", path: "modules/10-capstone/", title: "Capstone: a tiny language model", id: "m10" });
});
test("Module 10 needs Modules 2, 4, 5, 6 and 7, and nothing from the modules set aside for later", () => {
  assert.deepEqual(course.modules.find((m) => m.id === "m10").prerequisites, ["m02", "m04", "m05", "m06", "m07"]);
});
test("Continue: each of the ten Module 10 concepts continues to the next one, and The full picture ends the course", () => {
  const ids = ["m10-several-paths", "m10-network", "m10-network-backprop", "m10-p-minus-y", "m10-embeddings", "m10-inventing-attention", "m10-self-attention", "m10-tiny-predictor", "m10-why-stack-layers", "m10-full-picture"];
  assert.deepEqual(course.modules.find((m) => m.id === "m10").concepts.map((c) => c.id), ids);
  ids.slice(0, -1).forEach((id, i) => assert.equal(continueTarget(course, id).id, ids[i + 1]));
  assert.equal(continueTarget(course, "m10-full-picture"), null);
});
test("the home page shows each built module's minutes, and they are the sum of its concepts", () => {
  const home = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const m of course.modules.filter((x) => x.status === "built")) {
    assert.equal(m.minutes, m.concepts.reduce((sum, c) => sum + c.minutes, 0), m.id);
    const card = home.split(`<a class="module-card" href="${m.path}">`)[1].split("</a>")[0];
    assert.ok(card.includes(`>About ${m.minutes} min<`), `${m.id}: the card on the home page has another time`);
  }
});
test("Continue: the last built concept of the course has no target, and every other built concept has one", () => {
  const ids = course.modules.filter((m) => m.status === "built").flatMap((m) => m.concepts).filter((c) => c.status === "built").map((c) => c.id);
  assert.equal(continueTarget(course, ids.at(-1)), null);
  assert.equal(chain(course).at(-1).id, ids.at(-1));
  for (const id of ids.slice(0, -1)) assert.notEqual(continueTarget(course, id), null, id);
});
test("Continue: with every module after Module 2 planned, the Module 2 last concept is the end of the course", () => {
  const partial = structuredClone(course);
  for (const m of partial.modules.slice(3)) m.status = "planned";
  assert.equal(continueTarget(partial, "m02-sqrt-dk"), null);
});
test("Continue: with the last four Module 1 concepts planned again, Matrix multiplication is the end of the course", () => {
  const partial = structuredClone(course);
  for (const c of partial.modules[1].concepts.slice(4)) c.status = "planned";
  for (const m of partial.modules.slice(2)) m.status = "planned";   // nothing after Module 1 is built in this scenario
  assert.equal(continueTarget(partial, "m01-matmul"), null);
});
test("Continue: unknown id has no target", () => assert.equal(continueTarget(course, "nope"), null));

test("overview button: Start, Continue (first not complete, Revisit counts) and Review", () => {
  const m = course.modules[1];
  const st = (map) => (id) => map[id] ?? "not-started";
  assert.deepEqual(overviewAction(m, st({})), { label: "Start", concept: m.concepts[0] });
  assert.equal(overviewAction(m, st({ "m01-vectors": "complete", "m01-combine": "in-progress" })).concept.id, "m01-combine");
  assert.equal(overviewAction(m, st({ "m01-vectors": "revisit" })).label, "Continue");
  assert.equal(overviewAction(m, st({ "m01-vectors": "complete", "m01-combine": "complete", "m01-matrices": "revisit" })).concept.id, "m01-matrices");
  const all = Object.fromEntries(m.concepts.filter((c) => c.status === "built").map((c) => [c.id, "complete"]));
  assert.deepEqual(overviewAction(m, st(all)), { label: "Review from the start", concept: m.concepts[0] });
  assert.equal(overviewAction({ ...m, concepts: [] }, st({})), null);
});

test("saved interface preferences: the old outlineOpen value is dropped, other keys kept, bad values tolerated", () => {
  assert.deepEqual(cleanUi({ railHidden: true, outlineOpen: { m00: true }, sectionsOpen: {} }), { railHidden: true, sectionsOpen: {} });
  for (const bad of [null, undefined, 5, "x", [1], true]) assert.deepEqual(cleanUi(bad), {});
  assert.deepEqual(cleanUi({ outlineOpen: "garbage" }), {});
});
