import test from "node:test";
import assert from "node:assert/strict";
import { rawMarkup, staticText } from "../tools/lib/raw-markup.mjs";
import { renderInline } from "../assets/js/course.mjs";

const why = (t) => rawMarkup(t).map((h) => h.why);

test("the glossary mistake of Modules 5 and 6: id and text the wrong way round is left as raw marks, and the check sees it", () => {
  // The five objectives as they were before commit 4e1ba3c.
  for (const s of [
    "Check that a [[probability-distribution|probability distribution]] adds up to 1",
    "Compute a [[conditional-probability|conditional probability]] by keeping only part of a table of counts",
    "Describe a [[categorical-distribution|categorical distribution]] as a list of probabilities, one per option",
    "Carry out one update of [[gradient-descent|gradient descent]] by hand",
    "Predict whether a [[learning-rate|learning rate]] will crawl, settle, bounce or blow up",
  ]) assert.deepEqual(why(staticText(`<li>${renderInline(s)}</li>`)), ["glossary mark not rendered", "glossary mark not rendered"], s);
  assert.deepEqual(rawMarkup(staticText(`<li>${renderInline("Check that a [[probability distribution|probability-distribution]] adds up to 1")}</li>`)), []);
});
test("matrices written with numbers are not glossary marks, but one with letters is", () => {
  for (const ok of ["[[1, 2, 3], [4, 5, 6]]", "[[0.5, −1], [1, 1]]", "[[7]]"]) assert.deepEqual(rawMarkup(`A = ${ok} and so on`), []);
  assert.ok(why("see [[slope]]").length); assert.ok(why("[[1, 2], [slope|slope]]").length); assert.ok(why("a mark cut off [[slope").length);
});
test("bold marks, LaTeX and leaked values are found", () => {
  assert.deepEqual(why("a **bold** word"), ["bold mark not rendered", "bold mark not rendered"]);
  for (const t of ["\\frac{1}{2}", "x_{new}", "e^{2}", "$x_1$", "$$x$$", "\\(x\\)", "\\eta"]) assert.ok(why(t).includes("LaTeX not rendered"), t);
  assert.deepEqual(why("w = NaN"), ["NaN"]); assert.deepEqual(why("Total: [object Object]"), ["an object written as text"]);
  assert.deepEqual(why("Total: undefined"), ["undefined"]); assert.deepEqual(why("Cosine similarity: undefined"), ["undefined"]);
});
test("ordinary text passes: prices, subscripts in words, set braces, the word undefined where mathematics means it", () => {
  for (const t of ["It costs $5 or $6.", "x² and x_i", "{1, 2, 3}", "Banana", "P(A | B)", "Projecting onto the zero vector is undefined: it has no direction.", "cosine similarity is\n undefined for it"]) assert.deepEqual(rawMarkup(t), [], t);
  assert.deepEqual(why("The slope is undefined for w"), ["undefined"]);
});
test("staticText: reads text, noscript, title, description and labels, and leaves out scripts, comments and data attributes", () => {
  const t = staticText('<title>T [[a</title><meta name="description" content="D **"><noscript>N NaN</noscript><script>const a = undefined;</script><!-- [[x|y]] --><div data-tex="\\frac12">half</div><button aria-label="L &gt; \\pi">b</button><p>[<b>[z</b>');
  assert.deepEqual(why(t).sort(), ["LaTeX not rendered", "NaN", "bold mark not rendered", "glossary mark not rendered", "glossary mark not rendered"].sort());
  assert.ok(t.includes("L > \\pi")); assert.ok(!t.includes("frac"));
});
