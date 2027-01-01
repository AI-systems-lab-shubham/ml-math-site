// Which lesson titles of other modules does an overview's text mention? Used by tests/e2e/structure.mjs; covered by tests/foreign-titles.test.mjs.
/**
 * `own` holds the titles of the module's own built lessons. They're taken out of the text first, longest first, because one may contain another
 * module's title ("Backpropagation through a small network"). A line break takes their place, so the text on both sides can't join into a title.
 */
export function foreignTitles(text, own, others) {
  const rest = [...own].sort((a, b) => b.length - a.length).reduce((t, title) => t.replaceAll(title, "\n"), text);
  return others.filter((title) => rest.includes(title));
}
