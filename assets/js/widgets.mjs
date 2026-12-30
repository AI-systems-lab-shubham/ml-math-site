// Small helpers shared by every module: SVG drawing, controls, stepper, checks.
import { renderTex } from "./math-render.mjs";
import { seedFor, shuffled } from "./quiz-core.mjs";

const SVG_NS = "http://www.w3.org/2000/svg";

export function svg(tag, attrs = {}, parent) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (parent) parent.append(el);
  return el;
}

export function html(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else el.setAttribute(k, v);
  }
  el.append(...children.filter((c) => c != null));
  return el;
}

let uid = 0;
export const nextId = (prefix) => `${prefix}-${++uid}`;

/** A labelled slider with a live value. Returns {el, input, set(value)}. */
export function slider({ label, min, max, step, value, format = String, onInput, unit = "" }) {
  const id = nextId("range");
  const out = html("output", { for: id });
  const input = html("input", { type: "range", id, min, max, step, value });
  const show = () => { out.textContent = `${format(Number(input.value))}${unit}`; };
  input.addEventListener("input", () => { show(); onInput(Number(input.value)); });
  show();
  const el = html("div", { class: "control" },
    html("div", { class: "control-head" }, html("label", { for: id, text: label }), out), input);
  return { el, input, show };
}

/** A radio group. options: [{value,label}]. */
export function radios({ legend, name, options, value, onChange, columns = 1 }) {
  const group = html("fieldset", columns > 1 ? { class: "radio-grid" } : {}, html("legend", { text: legend }));
  options.forEach((o) => {
    const id = nextId("radio");
    const input = html("input", { type: "radio", name, id, value: o.value });
    input.checked = o.value === value;
    input.addEventListener("change", () => onChange(o.value));
    group.append(html("label", { class: "radio-row", for: id }, input, html("span", { text: o.label })));
  });
  return html("div", { class: "control" }, group);
}

/** Fill a readout with a fixed number of rows (always rows.length spans, an unused row is empty), so the readout's height is set
 *  by CSS (`.readout-rows .readout-row` heights per widget in site.css) and never by how the text wraps on this platform. */
export function setReadoutRows(readout, rows) {
  readout.classList.add("readout-rows");
  while (readout.children.length < rows.length) readout.append(html("span", { class: "readout-row" }));
  rows.forEach((t, i) => { readout.children[i].textContent = t; });
}

/** Build a widget shell: title, drawing area (with aria-label), controls, readout.
 *  narrowViewBox (optional): a tighter view used while the drawing is narrower than NARROW_FIGURE px, so a phone shows a bigger picture of the middle. */
const NARROW_FIGURE = 480;
export function widgetShell({ title, description, viewBox = "0 0 640 400", narrowViewBox = null }) {
  const root = html("div", { class: "widget" });
  root.append(html("p", { class: "widget-title", text: title }));
  const figure = html("figure", { class: "widget-draw", role: "img", "aria-label": description });
  const canvas = svg("svg", { viewBox, preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true" });
  figure.append(canvas);
  const controls = html("div", { class: "widget-controls" });
  const readout = html("p", { class: "readout", "aria-live": "polite" });
  root.append(figure, controls, readout);
  // Keep drawn text readable when the 640-unit drawing is squeezed onto a phone.
  const rescale = () => {
    const box = narrowViewBox && figure.clientWidth > 0 && figure.clientWidth < NARROW_FIGURE ? narrowViewBox : viewBox;
    if (canvas.getAttribute("viewBox") !== box) canvas.setAttribute("viewBox", box);
    const [, , viewWidth, viewHeight] = box.split(" ").map(Number);
    // preserveAspectRatio "meet" scales by the tighter of the two axes.
    const scale = Math.min(figure.clientWidth / viewWidth, figure.clientHeight / viewHeight);
    figure.style.setProperty("--ts", scale > 0 ? String(Math.max(1, 1 / scale)) : "1");
  };
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(rescale).observe(figure);
  return { root, canvas, controls, readout, figure };
}

/* ---------- lazy mounting ----------
 * One API for every heavy widget: mountWhenNeeded(el, mountFn). `el` holds a static placeholder
 * (title and description as plain text, nothing focusable, a reserved height). mountFn(el) runs
 * once, when any of these happens:
 *   - el comes within NEAR_VIEWPORT of the viewport (IntersectionObserver);
 *   - focus moves anywhere: the next unmounted widget after the focused element, and the one
 *     before it, mount at once, so Tab and Shift+Tab never skip a widget;
 *   - the URL hash (on load, hashchange, or a click on a link to this page) names el, an
 *     ancestor of el, or something inside el; mounting happens before the browser scrolls;
 *   - the page is about to print, or print media is active;
 *   - the placeholder is clicked or tapped.
 * It also runs when a closed <details> that holds the widget opens.
 * Calling it again for the same element does nothing. Session B (four-state progress) and any
 * later module must mount widgets through this function, never directly.
 */
const NEAR_VIEWPORT = "600px 0px";
const lazy = new Map(); // host element -> { mountFn, done }
let lazyObserver = null;
let lazyReady = false;

function mountNow(el) {
  const entry = lazy.get(el);
  if (!entry || entry.done) return;
  entry.done = true;
  lazyObserver?.unobserve(el);
  const placeholder = [...el.childNodes];
  el.replaceChildren();
  try {
    entry.mountFn(el);
    el.dataset.lazy = "mounted";
  } catch (err) {
    console.error("widget failed to mount", err);
    el.replaceChildren(...placeholder); // keep the title and description readable
    el.dataset.lazy = "failed";
  }
}

export const mountAllLazy = () => [...lazy.keys()].forEach(mountNow);
/** Mount every lazy widget inside `root` (used when a closed section opens: a widget in it was never near the viewport). */
export const mountLazyWithin = (root) => { for (const el of lazy.keys()) if (root.contains(el)) mountNow(el); };

const byId = (hash) => {
  if (!hash || hash.length < 2) return null;
  try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; }
};

/** Mount every lazy widget that is, contains, or sits inside the element a hash names. */
export function mountForHash(hash) {
  const target = byId(hash);
  if (!target) return false;
  for (const el of lazy.keys()) if (el === target || el.contains(target) || target.contains(el)) mountNow(el);
  return true;
}

function initLazy() {
  if (lazyReady) return;
  lazyReady = true;
  if (typeof IntersectionObserver !== "undefined") {
    lazyObserver = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) mountNow(e.target);
    }, { rootMargin: NEAR_VIEWPORT });
  }
  document.addEventListener("focusin", (e) => {
    const t = e.target;
    let before = null;
    let after = null;
    for (const el of lazy.keys()) {
      if (lazy.get(el).done) continue;
      if (el.contains(t)) { mountNow(el); continue; }
      const pos = t.compareDocumentPosition(el);
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) { if (!after || (after.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) after = el; }
      else if (pos & Node.DOCUMENT_POSITION_PRECEDING) { if (!before || (before.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) before = el; }
    }
    if (after) mountNow(after);
    if (before) mountNow(before);
  });
  document.addEventListener("click", (e) => {
    const host = e.target.closest?.("[data-lazy=pending]");
    if (host && lazy.has(host)) mountNow(host);
    const a = e.target.closest?.("a[href]");
    if (!a || !a.hash || a.target) return;
    const here = new URL(location.href);
    const there = new URL(a.href, document.baseURI);
    if (there.origin === here.origin && there.pathname === here.pathname && there.search === here.search) mountForHash(a.hash);
  }, true);
  // A section that opens (click, Expand all, a link to an anchor inside it) mounts the widgets it holds.
  document.addEventListener("toggle", (e) => { if (e.target.open) mountLazyWithin(e.target); }, true);
  const afterHash = () => { if (mountForHash(location.hash)) byId(location.hash)?.scrollIntoView(); };
  window.addEventListener("hashchange", afterHash);
  window.addEventListener("beforeprint", mountAllLazy);
  const print = window.matchMedia?.("print");
  print?.addEventListener?.("change", (e) => { if (e.matches) mountAllLazy(); });
  if (print?.matches) mountAllLazy();
}

export function mountWhenNeeded(el, mountFn) {
  if (lazy.has(el)) return;
  initLazy();
  lazy.set(el, { mountFn, done: false });
  el.dataset.lazy = "pending";
  if (!lazyObserver) { mountNow(el); return; } // no IntersectionObserver: mount everything
  lazyObserver.observe(el);
  // Registration runs after the browser has already honoured a hash in the URL: mount, then scroll again.
  if (location.hash && mountForHash(location.hash)) requestAnimationFrame(() => byId(location.hash)?.scrollIntoView());
}

/** Linear map from a data window onto an SVG box. */
export function makeScale(domain, range) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

/** Axes, grid and tick labels for an x-y plot. Returns {sx, sy, plot}. */
export function drawAxes(canvas, { xMin, xMax, yMin, yMax, left = 48, right = 616, top = 24, bottom = 364, xStep = 1, yStep = 1 }) {
  const sx = makeScale([xMin, xMax], [left, right]);
  const sy = makeScale([yMin, yMax], [bottom, top]);
  const clipId = nextId("clip");
  const defs = svg("defs", {}, canvas);
  const clip = svg("clipPath", { id: clipId }, defs);
  svg("rect", { x: left, y: top, width: right - left, height: bottom - top }, clip);
  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax + 1e-9; x += xStep) {
    svg("line", { class: x === 0 ? "axis" : "grid", x1: sx(x), x2: sx(x), y1: top, y2: bottom }, canvas);
    const t = svg("text", { class: "tick-label", x: sx(x), y: bottom + 18, "text-anchor": "middle" }, canvas);
    t.textContent = minusSign(Math.round(x * 100) / 100);
  }
  for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax + 1e-9; y += yStep) {
    svg("line", { class: y === 0 ? "axis" : "grid", x1: left, x2: right, y1: sy(y), y2: sy(y) }, canvas);
    if (y === yMin) continue; // the corner label would collide with the first x label
    const t = svg("text", { class: "tick-label", x: left - 8, y: sy(y) + 4, "text-anchor": "end" }, canvas);
    t.textContent = minusSign(Math.round(y * 100) / 100);
  }
  const plot = svg("g", { "clip-path": `url(#${clipId})` }, canvas);
  return { sx, sy, plot };
}

/** Axis names placed inside the plot so they never collide with tick labels. */
export function axisNames(canvas, { sx, sy }, { xMax, yMax, right = 616 }, names = { x: "x", y: "y" }) {
  const xt = svg("text", { class: "label", x: right - 6, y: sy(0) - 8, "text-anchor": "end" }, canvas);
  xt.textContent = names.x;
  const yt = svg("text", { class: "label", x: sx(0) + 8, y: sy(yMax) + 16, "text-anchor": "start" }, canvas);
  yt.textContent = names.y;
}

/** Display only: the real minus sign (−) for a negative number, never the hyphen-minus. */
export const minusSign = (s) => String(s).replace(/(^|[^\w.])-(?=\d)/g, "$1−");

export const fmt = (n, digits = 2) => {
  const r = Math.round(n * 10 ** digits) / 10 ** digits;
  return minusSign(String(Object.is(r, -0) ? 0 : r));
};

/* ---------- worked-example stepper ---------- */
/** steps: [{title, text, tex?}] computed by tested code. One step visible at a time. */
export function mountStepper(host, steps) {
  const body = html("div", { class: "stepper-body", "aria-live": "polite" });
  const count = html("span", { class: "stepper-count" });
  const back = html("button", { type: "button", class: "button-secondary button-small", text: "Back" });
  const next = html("button", { type: "button", class: "button-secondary button-small", text: "Next step" });
  host.classList.add("stepper");
  host.append(body, html("div", { class: "stepper-nav" }, back, next, count));
  let i = 0;
  const show = () => {
    const s = steps[i];
    body.replaceChildren(html("p", { class: "step-title", text: s.title }), html("p", { text: s.text }));
    if (s.tex) {
      const m = html("div", { class: "math-display" });
      renderTex(s.tex, m, true);
      body.append(m);
    }
    count.textContent = `Step ${i + 1} of ${steps.length}`;
    back.disabled = i === 0;
    next.disabled = i === steps.length - 1;
    // A disabled button cannot keep keyboard focus, so hand it to the other one.
    if (next.disabled && document.activeElement === next) back.focus();
    if (back.disabled && document.activeElement === back) next.focus();
  };
  back.addEventListener("click", () => { i = Math.max(0, i - 1); show(); });
  next.addEventListener("click", () => { i = Math.min(steps.length - 1, i + 1); show(); });
  show();
}

/* ---------- checks ---------- */
const feedbackText = (ok, lead, text) => html("p", {}, html("span", { class: "tag", text: `${ok ? "✓" : "◐"} ${lead} ` }), text);
const feedbackBox = (ok, lead, text) => html("div", { class: `feedback ${ok ? "ok" : "try"}` }, feedbackText(ok, lead, text));

function feedback(host, ok, lead, text) {
  let box = host.querySelector(".feedback");
  if (!box) { box = html("div", { class: "feedback", role: "status" }); host.append(box); }
  box.className = `feedback ${ok ? "ok" : "try"}`;
  box.hidden = false;
  box.replaceChildren(feedbackText(ok, lead, text));
}

/** How far a typed or computed answer may be from the exact one: computed answers carry rounding noise (0.9999999999999998 for 1). */
const ANSWER_TOLERANCE = 1e-9;
const isWholeAnswer = (n) => Math.abs(n - Math.round(n)) < ANSWER_TOLERANCE;

/**
 * Predict-then-reveal. The learner types a number first; the expected value and
 * the explanation come from tested code via `resolve()`.
 */
export function mountPredict(host, resolve, onAttempt = () => {}) {
  const input = host.querySelector("input");
  const check = host.querySelector("[data-check]");
  const hint = host.querySelector("[data-hint]");
  const hintText = host.querySelector(".hint-text");
  let hintOpened = false;
  check.addEventListener("click", () => {
    if (input.validity.badInput) { feedback(host, false, "That is not a number yet.", "Please type digits, like 3 or -2."); input.focus(); return; }
    if (input.value.trim() === "") { feedback(host, false, "Commit to a guess first.", "Type a number, even if you are unsure. Guessing before the reveal is what makes the answer stick."); input.focus(); return; }
    const guess = input.valueAsNumber;
    if (input.validity.badInput || !Number.isFinite(guess)) { feedback(host, false, "That is not a number yet.", "Please type digits, like 3 or -2."); input.focus(); return; }
    let result;
    try { result = resolve(); } catch { feedback(host, false, "Sorry, that could not be checked.", "Please try another number."); return; }
    const { expected, explain } = result;
    if (isWholeAnswer(expected) && !Number.isInteger(guess)) { feedback(host, false, "Whole numbers only here.", `${guess} is not a whole number. Please try one, like 3 or -2.`); input.focus(); return; }
    const ok = Math.abs(guess - expected) < ANSWER_TOLERANCE;
    onAttempt(host.dataset.predict, ok, hintOpened);
    feedback(host, ok, ok ? "Yes." : `Not quite: the answer is ${fmt(expected, 4)}.`, explain);
  });
  // Enter in the box presses the button, once for each press of the key: holding it down repeats the event, not the answer.
  input.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" || ev.isComposing) return;
    ev.preventDefault();
    if (!ev.repeat) check.click();
  });
  hint?.addEventListener("click", () => { hintText.hidden = !hintText.hidden; hintOpened = true; });
}

/**
 * Spot it: choose an option, then press Check my answer. Choosing (click, tap, arrows, Space) only selects; the option's own
 * plain-language feedback comes with the button, and clears when the selection changes.
 * The options are put in a random order once, here, by moving the real nodes, so reading and Tab order match what is seen.
 * The CSS reserves the button's space until `is-ready` is set.
 */
export function mountSpotIt(host, { seed = 0, onAttempt = () => {} } = {}) {
  const radios = [...host.querySelectorAll("input[type=radio]")];
  const itemId = radios[0].name;
  // Without this a browser may restore a choice by position after a reload, onto a different option.
  radios.forEach((r) => r.setAttribute("autocomplete", "off"));
  if (!host.contains(document.activeElement) && !radios.some((r) => r.checked)) {
    const rows = radios.map((r) => r.closest(".radio-row"));
    rows[0].parentElement.append(...shuffled(rows, seedFor(seed, itemId)));
  }
  const check = html("button", { class: "button-secondary button-small", type: "button", "data-check": "", text: "Check my answer" });
  // In the page from the start, and empty: screen readers announce what is later put inside it.
  const status = html("div", { role: "status" });
  host.append(html("div", { class: "row" }, check), status);
  host.classList.add("is-ready");

  radios.forEach((r) => r.addEventListener("change", () => status.replaceChildren()));
  check.addEventListener("click", () => {
    const chosen = radios.find((r) => r.checked);
    check.focus({ preventScroll: true });   // Safari does not focus a clicked button
    if (!chosen) { status.replaceChildren(feedbackBox(false, "Choose an option first.", "Pick the one that seems to fit best, even if you are unsure.")); return; }
    const ok = chosen.hasAttribute("data-correct");
    onAttempt(itemId, ok, false);
    status.replaceChildren(feedbackBox(ok, ok ? "That's it." : "Not quite.", chosen.dataset.why));
  });
}

/** Explain it back: write first, then reveal a model answer to compare. The note says that the text is not kept; the CSS reserves its space until
 *  `is-ready` is set. */
export function mountExplain(host) {
  const area = host.querySelector("textarea");
  const model = host.querySelector(".model-answer");
  const note = html("p", { class: "explain-note muted", id: `${area.id}-note`, text: "This text isn’t saved. It’s gone once you leave the page." });
  area.after(note);
  area.setAttribute("aria-describedby", note.id);
  host.classList.add("is-ready");
  // In the page from the start, and empty: screen readers announce what is later put inside it.
  const status = html("div", { role: "status" });
  model.before(status);
  host.querySelector("[data-reveal]").addEventListener("click", () => {
    if (area.value.trim() === "") {
      status.replaceChildren(feedbackBox(false, "Write something first.", "One sentence is enough. Then you can compare it with the model answer."));
      area.focus();
      return;
    }
    status.replaceChildren();
    model.hidden = false;
  });
}
