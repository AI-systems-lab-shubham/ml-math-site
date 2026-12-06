import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolveTheme, otherTheme, toggleLabel, THEME_COLOR, parseColor, over, contrast } from "../assets/js/theme-math.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const css = read("assets/css/site.css");

// Token declarations inside one CSS block: { name: value }.
const tokensIn = (block) => Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const blockAfter = (selector) => {
  const start = css.indexOf(selector);
  assert.ok(start >= 0, `site.css has ${selector}`);
  const open = css.indexOf("{", start);
  return css.slice(open + 1, css.indexOf("}", open));
};
const isColour = (v) => /^#[0-9a-f]{6}$/i.test(v) || /^rgba?\(/i.test(v);
const LIGHT = tokensIn(blockAfter(":root {"));
const DARK = tokensIn(blockAfter(':root[data-theme="dark"] {'));
const DARK_MEDIA = tokensIn(blockAfter(":root:not([data-theme]) {"));
const THEMES = { light: LIGHT, dark: DARK };

// Paint a token (which may be translucent) over an opaque background token.
const solid = (t, name, bg) => over(t[name], t[bg]);
const ratio = (t, fg, bg, base = "paper") => contrast(t[fg], isColour(t[bg]) && parseColor(t[bg]).a < 1 ? solid(t, bg, base) : t[bg]);

test("a saved choice wins; with none, the device setting decides", () => {
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme(undefined, true), "dark");
  assert.equal(resolveTheme(null, false), "light");
  assert.equal(resolveTheme("sepia", true), "dark", "an unknown saved value is ignored");
});

test("the button names the action it performs", () => {
  assert.equal(otherTheme("light"), "dark");
  assert.equal(otherTheme("dark"), "light");
  assert.equal(toggleLabel("light"), "Switch to dark theme");
  assert.equal(toggleLabel("dark"), "Switch to light theme");
});

test("colour maths: parse, composite and WCAG contrast", () => {
  assert.deepEqual(parseColor("#7A1F3D"), { r: 122, g: 31, b: 61, a: 1 });
  assert.deepEqual(parseColor("rgba(20, 33, 61, .06)"), { r: 20, g: 33, b: 61, a: 0.06 });
  assert.equal(over("rgba(0, 0, 0, .5)", "#FFFFFF"), "#808080");
  assert.equal(contrast("#000000", "#FFFFFF").toFixed(1), "21.0");
  assert.equal(contrast("#14213D", "#F6F1E7").toFixed(1), "14.2"); // DESIGN.md light table
});

test("the dark theme sets every colour token the light theme sets, and nothing else", () => {
  const colourNames = (t) => Object.keys(t).filter((k) => isColour(t[k]) || k === "shadow-pop").sort();
  assert.deepEqual(Object.keys(DARK).sort(), colourNames(LIGHT));
});

test("the data-theme block and the no-script media-query block are identical", () => {
  assert.deepEqual(DARK_MEDIA, DARK);
});

test("text tokens reach 4.5:1 on every background in both themes", () => {
  const text = ["navy", "muted", "burgundy", "c-navy", "c-burgundy", "c-teal", "c-blue", "c-ochre", "ok", "try"];
  for (const [name, t] of Object.entries(THEMES)) {
    for (const fg of text) for (const bg of ["bone", "paper", "surface"]) {
      const r = ratio(t, fg, bg);
      assert.ok(r >= 4.5, `${name}: --${fg} on --${bg} is ${r.toFixed(2)}:1`);
    }
  }
});

test("text on tints, washes and buttons reaches 4.5:1", () => {
  const pairs = [
    ["c-teal", "teal-tint"], ["c-blue", "info-tint"], ["c-ochre", "try-tint"], ["ok", "ok-tint"], ["try", "try-tint"],
    ["c-navy", "design-tint"], ["navy", "hover"], ["navy", "accent-wash"], ["burgundy", "accent-wash"], ["navy", "accent-wash-strong"],
  ];
  for (const [name, t] of Object.entries(THEMES)) {
    for (const [fg, bg] of pairs) for (const base of ["paper", "bone"]) {
      const r = ratio(t, fg, bg, base);
      assert.ok(r >= 4.5, `${name}: --${fg} on --${bg} over --${base} is ${r.toFixed(2)}:1`);
    }
    for (const bg of ["hi-row", "hi-col"]) {
      const r = ratio(t, "navy", bg, "surface");
      assert.ok(r >= 4.5, `${name}: --navy on --${bg} over --surface is ${r.toFixed(2)}:1`);
    }
    for (const bg of ["burgundy", "accent-hover"]) {
      const r = contrast(t["on-accent"], t[bg]);
      assert.ok(r >= 4.5, `${name}: --on-accent on --${bg} is ${r.toFixed(2)}:1`);
    }
  }
});

test("control borders reach 3:1 (non-text contrast) in both themes", () => {
  for (const [name, t] of Object.entries(THEMES)) for (const bg of ["bone", "paper", "surface"]) {
    const r = ratio(t, "line-strong", bg);
    assert.ok(r >= 3, `${name}: --line-strong on --${bg} is ${r.toFixed(2)}:1`);
  }
});

test("dark diagram navy is in the navy family (lesson text names it) and stays apart from blue", () => {
  assert.notEqual(DARK["c-navy"], DARK.navy, "diagram navy is not the cream text colour");
  const { r, g, b } = parseColor(DARK["c-navy"]);
  assert.ok(b > r && b > g, `--c-navy ${DARK["c-navy"]} is blue-dominant`);
});

test("dark text stays below 14:1, so letters do not glare on the dark ground", () => {
  const r = contrast(DARK.navy, DARK.bone);
  assert.ok(r < 14, `--navy on --bone is ${r.toFixed(2)}:1`);
});

test("contrast figures quoted in DESIGN.md (dark theme)", () => {
  const got = Object.fromEntries(["navy", "muted", "burgundy", "c-navy", "c-teal", "c-blue", "c-ochre", "ok"].map((k) => [k, contrast(DARK[k], DARK.bone).toFixed(1)]));
  assert.deepEqual(got, { navy: "12.7", muted: "7.6", burgundy: "8.5", "c-navy": "8.3", "c-teal": "8.6", "c-blue": "8.5", "c-ochre": "8.9", ok: "9.4" });
  assert.equal(contrast(DARK["line-strong"], DARK.bone).toFixed(2), "3.65");
  assert.equal(contrast(DARK["line-strong"], DARK.surface).toFixed(2), "3.16");
  assert.equal(contrast(DARK["on-accent"], DARK.burgundy).toFixed(1), "8.5");
  const design = read("DESIGN.md");
  for (const k of ["12.7", "7.6", "8.5", "8.3", "8.6", "8.9", "9.4", "3.65", "3.16"]) assert.ok(design.includes(`${k}:1`), `DESIGN.md quotes ${k}:1`);
});

test("browser bar colour, pre-paint script and 404 page agree with site.css", () => {
  assert.equal(THEME_COLOR.light, LIGHT.bone);
  assert.equal(THEME_COLOR.dark, DARK.bone);
  const init = read("assets/js/rail-init.js");
  assert.ok(init.includes(`"${THEME_COLOR.dark}"`) && init.includes(`"${THEME_COLOR.light}"`), "rail-init.js uses THEME_COLOR");
  const page404 = read("404.html");
  const dark404 = tokensIn(page404.slice(page404.indexOf(':root[data-theme="dark"]')).split("}")[0]);
  for (const k of ["bone", "navy", "burgundy", "muted", "on-accent"]) assert.equal(dark404[k], DARK[k], `404 --${k}`);
});

test("labels drawn on coloured fills (--on-accent) are readable in both themes", () => {
  for (const [name, t] of Object.entries(THEMES)) {
    for (const bg of ["c-blue", "c-burgundy"]) {
      const r = contrast(t["on-accent"], t[bg]);
      assert.ok(r >= 4.5, `${name}: --on-accent on --${bg} is ${r.toFixed(2)}:1`);
    }
    // Bold widget labels and the complete tick are graphics or large text: 3:1.
    for (const bg of ["fill-ochre", "ok"]) {
      const r = contrast(t["on-accent"], t[bg]);
      assert.ok(r >= 3, `${name}: --on-accent on --${bg} is ${r.toFixed(2)}:1`);
    }
  }
});

test("no hard-coded colours outside the token blocks, so both themes reach every widget", () => {
  const hex = /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b|rgba?\(/;
  const js = readdirSync(new URL("../assets/js/", import.meta.url)).filter((f) => /\.m?js$/.test(f) && !["theme-math.mjs", "rail-init.js"].includes(f));
  for (const f of js) {
    read(`assets/js/${f}`).split("\n").forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
      assert.ok(!hex.test(line), `assets/js/${f}:${i + 1} hard-codes a colour: ${line.trim().slice(0, 100)}`);
    });
  }
  // site.css: colours only inside :root blocks (light, dark, dark media query).
  const outside = css.replace(/:root(?:\[data-theme="dark"\]|:not\(\[data-theme\]\))?\s*\{[^}]*\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const found = outside.match(new RegExp(hex.source, "g")) ?? [];
  assert.deepEqual(found, [], "site.css uses tokens outside :root");
});
