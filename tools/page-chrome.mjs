// The parts every page shares, written into the static HTML from data/course.json between comment markers: the header,
// the no-script outline (#site-nav) and the breadcrumb. Adding a module or a concept is a change to course.json plus --write.
// Never edit a block by hand. The pages stay plain HTML committed to the repo; nothing runs when the site is published.
// Usage: node tools/page-chrome.mjs --write | --check | --new <concept-id> [--script name.mjs] | --new <module-id>
//   --write  brings the blocks on every page up to date (adds the markers when missing). It changes nothing else.
//   --check  only reports (in verify --fast): blocks out of date, "Concept N of M" or the home syllabus not matching
//            course.json, a planned module whose label differs from course.json, a link to a planned module or concept, and unfinished pages (empty stages, "todo:" comments).
//   --new    writes one page skeleton for a concept, or a module's overview, that is already in course.json. Never overwrites.
// 404.html shares none of these parts (it loads no other file), so it is not covered.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, posix } from "node:path";
import { builtConcepts, builtModules, findConcept, findModule, plannedLabel } from "../assets/js/course.mjs";
import { headerHtml } from "../assets/js/header-html.mjs";
import { insertTop } from "./lesson-top.mjs";
import { textOf } from "./lib/html-text.mjs";

export const STAGES = [["meaning", "Meaning"], ["picture", "Picture"], ["real-life", "Real life"], ["worked-example", "Worked example"], ["why-when", "Why and when"], ["how-to-arrive", "How to arrive at it"], ["in-an-llm", "In an LLM"]];
const PARTS = ["header", "outline", "breadcrumb"];
export const startOf = (part) => `<!-- chrome-${part}:start (generated from data/course.json by tools/page-chrome.mjs; do not edit) -->`;
export const endOf = (part) => `<!-- chrome-${part}:end -->`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rel = (from, to) => { const r = posix.relative(from || ".", to || "."); return r ? `${r}/` : "./"; };
const rootOf = (path) => "../".repeat(path.split("/").filter(Boolean).length);
const moduleName = (course, m) => `Module ${course.modules.indexOf(m)}: ${m.title}`;
const conceptCount = (n) => `${n} concept${n === 1 ? "" : "s"}`;

// ---------------------------------------------------------------------------
// The shared parts. A page is { path, module?, concept? }: neither on the home page, no concept on an overview.
// ---------------------------------------------------------------------------

/** Module links go to overviews, concept links to concept pages; anything planned is plain text. */
export function outlineHtml(course, { path, module = null, concept = null }) {
  const items = course.modules.flatMap((m, i) => {
    const label = `${i} · ${esc(m.title)}`;
    if (m.status !== "built") return [`    <li><span class="soon"><span>${label}</span> <span class="outline-soon">${esc(plannedLabel(course, m))}</span></span></li>`];
    if (m.id !== module?.id) return [`    <li><a href="${rel(path, m.path)}">${label}</a></li>`];
    return [
      "    <li>",
      `      <a href="${rel(path, m.path)}"${concept ? "" : ' aria-current="page"'}>${label}</a>`,
      '      <ul class="sub">',
      ...builtConcepts(m).map((c) => `        <li><a href="${rel(path, c.path)}"${c.id === concept?.id ? ' aria-current="page"' : ""}>${esc(c.title)}</a></li>`),
      "      </ul>",
      "    </li>",
    ];
  });
  return ['<nav class="site-nav" id="site-nav" aria-label="Course outline">', '  <p class="outline-heading">Modules</p>', "  <ol>", ...items, "  </ol>", "</nav>"].join("\n");
}

/** Course > Module > Concept. A module that is still planned is named but not linked. */
export function breadcrumbHtml(course, { path, module, concept = null }) {
  const name = esc(moduleName(course, module));
  const items = [`<a href="${rootOf(path)}index.html">Course</a>`];
  if (concept) items.push(module.status === "built" ? `<a href="${rel(path, module.path)}">${name}</a>` : `<span>${name}</span>`);
  items.push(`<span aria-current="page">${concept ? esc(concept.title) : name}</span>`);
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>\n${items.map((i) => `      <li>${i}</li>`).join("\n")}</ol></nav>`;
}

function partHtml(course, page, part) {
  if (part === "header") return headerHtml({ root: rootOf(page.path), terms: !!page.concept });
  if (part === "outline") return outlineHtml(course, page);
  return breadcrumbHtml(course, page);
}
const partsOf = (page) => PARTS.filter((p) => p !== "breadcrumb" || page.module);

// Where each part sits in a page. The leading spaces are kept.
const ELEMENT = {
  header: /^([ \t]*)<header class="topbar"[^>]*>[\s\S]*?<\/header>/m,
  outline: /^([ \t]*)<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/m,
  breadcrumb: /^([ \t]*)<nav class="breadcrumb"[^>]*>[\s\S]*?<\/nav>/m,
};

/** The page without the marker lines; everything between them stays. */
export const stripMarkers = (html) => html.replace(/^[ \t]*<!-- chrome-[a-z]+:(?:start|end)[^\n]*-->\n/gm, "");

/** The page with every shared part up to date and inside its markers. */
export function writeChrome(html, course, page) {
  let out = html;
  for (const part of partsOf(page)) {
    const block = (pad) => `${pad}${startOf(part)}\n${pad}${partHtml(course, page, part)}\n${pad}${endOf(part)}`;
    // A whole block is replaced, so anything typed inside it goes. Without one, the bare element is found and wrapped.
    const a = out.indexOf(startOf(part)), b = a < 0 ? -1 : out.indexOf(endOf(part), a);
    if (b > 0) { const line = out.lastIndexOf("\n", a) + 1; out = out.slice(0, line) + block(out.slice(line, a)) + out.slice(b + endOf(part).length); continue; }
    if (!ELEMENT[part].test(out)) throw new Error(`${page.path}index.html: no ${part} to write into`);
    out = out.replace(new RegExp(`^[ \\t]*<!-- chrome-${part}:[^\\n]*-->\\n`, "gm"), "").replace(ELEMENT[part], (_, pad) => block(pad));
  }
  return out;
}

/** Problems with one page's shared parts (empty list = fine). */
export function checkChrome(html, course, page) {
  const at = `${page.path}index.html`;
  const count = (s) => html.split(s).length - 1;
  const problems = [];
  for (const part of partsOf(page)) {
    const n = html.match(new RegExp(ELEMENT[part].source, "gm"))?.length ?? 0;
    if (n !== 1) problems.push(`${at}: has ${n} ${part}s, expected 1`);
    else if (count(`chrome-${part}:`) === 0) problems.push(`${at}: the ${part} has no markers`);
    else if (count(startOf(part)) !== 1 || count(endOf(part)) !== 1 || count(`chrome-${part}:`) !== 2) problems.push(`${at}: expected exactly one ${part} block with untouched markers`);
  }
  if (!problems.length && writeChrome(html, course, page) !== html) problems.push(`${at}: the shared parts do not match data/course.json`);
  return problems;
}

// ---------------------------------------------------------------------------
// Checks on hand-written text that repeats course.json. Reported, never rewritten.
// ---------------------------------------------------------------------------

// Its place among all the module's concepts in course.json, built and planned (as tests/e2e/lesson-nav.mjs counts), so a
// finished card's line does not change when a later card is marked built.
const positionText = ({ module, concept }) => `Concept ${module.concepts.findIndex((c) => c.id === concept.id) + 1} of ${module.concepts.length} in this module`;

/** "Concept N of M in this module" is part of the card (and of its recorded hash), so it is only checked. */
export function checkPosition(html, page) {
  const want = positionText(page);
  const got = html.match(/<article class="concept-card"[\s\S]*?<p class="eyebrow">([\s\S]*?)<\/p>/)?.[1] ?? "nothing";
  return got === want ? [] : [`${page.path}index.html: says "${got}", course.json gives "${want}" (edit the card by hand; this changes its recorded hash)`];
}

/** The home page's static syllabus lists the built modules, in order, as links: what assets/js/home.mjs shows. */
export function checkSyllabus(html, course) {
  const list = html.match(/<ol class="syllabus" data-syllabus>([\s\S]*?)<\/ol>/)?.[1];
  if (list === undefined) return ["index.html: no syllabus list"];
  const got = [...list.matchAll(/<li>[\s\S]*?<\/li>/g)].map((m) => m[0]);
  const row = (m) => `<li><a class="module-item" href="${m.path}"><span class="num">Module ${course.modules.indexOf(m)}</span><strong>${esc(m.title)}</strong></a></li>`;
  const problems = [];
  for (const m of course.modules) {
    const shown = got.some((r) => r.includes(`<strong>${esc(m.title)}</strong>`) || r.includes(`href="${m.path}"`));
    if (m.status !== "built" && shown) problems.push(`index.html: the syllabus shows ${m.id}, which is still planned`);
    if (m.status === "built" && !got.includes(row(m))) problems.push(`index.html: the syllabus ${shown ? "shows the wrong status, number, title or link for" : "is missing"} ${m.id}; expected ${row(m)}`);
  }
  if (!problems.length && got.join() !== builtModules(course).map(row).join()) problems.push("index.html: the syllabus has extra rows or is out of order");
  return problems;
}

/** The words for planned modules live only in course.json (plannedLabels): each planned module names one that exists. */
export function checkLabelKeys(course) {
  const labels = course.plannedLabels ?? {};
  const problems = ["soon", ...Object.keys(labels)].filter((k) => typeof labels[k] !== "string" || !labels[k].trim()).map((k) => `data/course.json: plannedLabels has no text for "${k}"`);
  for (const m of course.modules) if (m.status !== "built" && !Object.hasOwn(labels, m.plannedLabel ?? "")) problems.push(`data/course.json: ${m.id} is planned, so its plannedLabel must be one of ${Object.keys(labels).join(", ")} (got ${JSON.stringify(m.plannedLabel)})`);
  return [...new Set(problems)];
}

/** The home page's hand-written cards: each planned module shows exactly the label course.json gives it. */
export function checkHomeLabels(html, course) {
  return course.modules.flatMap((m, i) => {
    if (m.status === "built") return [];
    const card = [...html.matchAll(/<div class="module-card soon">[\s\S]*?<\/div>/g)].map((x) => x[0]).find((x) => x.includes(`<span class="num">Module ${i}</span>`));
    const got = card?.match(/<span class="module-card-meta">([^<]*)<\/span>/)?.[1] ?? "nothing", want = esc(plannedLabel(course, m));
    return got === want ? [] : [`index.html: the card of ${m.id} says "${got}", course.json gives "${want}"`];
  });
}

/** No script may carry its own copy of a label: the outline, the switcher and the home page read it from course.json. */
export function checkScriptLabels(file, source, course) {
  return Object.values(course.plannedLabels).filter((l) => source.includes(l)).map((l) => `${file}: contains the text "${l}"; use plannedLabel() from assets/js/course.mjs`);
}

/** Nothing may link into a planned module, or to a planned concept. */
export function checkPlannedLinks(html, course, page) {
  const planned = course.modules.flatMap((m) => (m.status === "built" ? m.concepts.filter((c) => c.status !== "built" && c.path) : [m]));
  const problems = [];
  for (const [, href] of html.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) continue;
    const target = `${posix.join("/", page.path, href.split(/[?#]/)[0])}/`.slice(1).replace(/\/+$/, "/");
    const hit = planned.find((x) => target.startsWith(x.path));
    if (hit) problems.push(`${page.path}index.html: links to ${hit.id}, which is still planned (${href})`);
  }
  return problems;
}

const overviewRow = (m, c) => `<li><a href="${rel(m.path, c.path)}" data-cid="${c.id}"><span class="ov-state" data-ov-state="${c.id}" aria-hidden="true"></span><span class="ov-title">${esc(c.title)}</span><span class="ov-min muted">${c.minutes} min</span></a></li>`;
const overviewMeta = (m) => `About ${m.minutes} min · ${conceptCount(builtConcepts(m).length)}`;

/** What is still missing on a page (empty list = finished). `exists` says whether a file is in the repo. */
export function checkFinished(html, course, page, exists = () => true) {
  const at = `${page.path}index.html`;
  const problems = [...html.matchAll(/<!-- todo: ([\s\S]*?) -->/g)].map((m) => `${at}: unfinished: ${m[1]}`);
  if (/<meta name="description" content="\s*">/.test(html)) problems.push(`${at}: unfinished: the description in <head> is empty`);
  for (const [, src] of html.matchAll(/<script type="module" src="([^"]+)"/g)) {
    const file = posix.join(page.path, src);
    if (!exists(file)) problems.push(`${at}: unfinished: ${file} does not exist`);
  }
  if (page.concept) {
    if (/<header>[\s\S]*?<p class="muted">\s*<\/p>/.test(html)) problems.push(`${at}: unfinished: the one-line summary under the title is empty`);
    for (const [stage] of STAGES) {
      const body = html.match(new RegExp(`<section data-stage="${stage}">([\\s\\S]*?)</section>`))?.[1];
      if (body === undefined) { problems.push(`${at}: unfinished: stage ${stage} is missing`); continue; }
      const rest = body.replace(/<h2 class="stage-heading">[\s\S]*?<\/h2>/, "");
      if (!textOf(rest) && !/\sdata-(?:widget|stepper)="/.test(rest)) problems.push(`${at}: unfinished: stage ${stage} is empty`);
    }
    return problems;
  }
  const m = page.module, built = builtConcepts(m);
  const list = (cls, tag) => [...(html.match(new RegExp(`<${tag} class="${cls}">([\\s\\S]*?)</${tag}>`))?.[1] ?? "").matchAll(/<li>[\s\S]*?<\/li>/g)].map((x) => x[0]);
  if (!textOf(html.match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1] ?? "")) problems.push(`${at}: unfinished: the lede is empty`);
  if (!m.outcomes.length || list("overview-outcomes", "ul").join() !== m.outcomes.map((o) => `<li>${esc(o)}</li>`).join()) problems.push(`${at}: the outcomes are empty or do not match course.json`);
  if (!html.includes(`<p class="overview-meta">${overviewMeta(m)}</p>`)) problems.push(`${at}: the time and count should read "${overviewMeta(m)}"`);
  if (built.length && !html.includes(`<a class="button" href="${rel(m.path, built[0].path)}" data-overview-action>`)) problems.push(`${at}: Start should go to ${rel(m.path, built[0].path)}`);
  const rows = list("overview-list", "ol"), want = built.map((c) => overviewRow(m, c));
  if (rows.join() !== want.join()) {
    const missing = want.filter((r) => !rows.includes(r));
    problems.push(`${at}: the concept list does not match course.json${missing.length ? `; missing rows:\n      ${missing.join("\n      ")}` : ""}`);
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Page skeletons (--new). Also the fixed parts of a page that tools/split-modules.mjs writes.
// ---------------------------------------------------------------------------
export const noscriptNotice = (root) => `<noscript><p class="notice">This course uses JavaScript for its widgets, outline and progress. The text still reads without it. <a href="${root}index.html">Course home</a></p></noscript>`;

export const PAGE_TOC = `  <nav class="page-toc" id="page-toc" aria-label="On this page" data-page-toc>
    <button class="page-toc-toggle" type="button" aria-expanded="false" aria-controls="page-toc-panel"><span class="page-toc-label">On this page</span><span class="page-toc-current" data-toc-current></span><span class="chev" aria-hidden="true"></span></button>
    <div class="page-toc-panel" id="page-toc-panel" data-toc-panel><p class="page-toc-title">On this page</p></div>
  </nav>`;

// The "···" page menu beside the breadcrumb.
export const PAGE_TOOLS = `      <div class="page-tools" data-page-tools>
        <button class="page-menu-btn" type="button" data-page-menu aria-haspopup="menu" aria-expanded="false" aria-controls="page-menu" aria-label="Page options" title="Page options"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg></button>
        <div class="page-menu" id="page-menu" role="menu" aria-label="Page options" hidden>
          <button class="status-item" type="button" role="menuitem" tabindex="-1" data-expand-all>Expand all</button>
          <button class="status-item" type="button" role="menuitem" tabindex="-1" data-collapse-all>Collapse all</button>
        </div>
        <p class="sr-only" role="status" data-tools-status></p>
      </div>`;

function headHtml({ root, moduleId, conceptId = null, title, description, script, extra = [] }) {
  const font = (f) => `<link rel="preload" href="${root}vendor/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`;
  return [
    "<!doctype html>", '<html lang="en">', "<head>",
    ...[
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta name="color-scheme" content="light">',
      '<meta name="theme-color" content="#F6F1E7">',
      `<meta name="site-root" content="${root}">`,
      `<meta name="module-id" content="${moduleId}">`,
      ...(conceptId ? [`<meta name="concept-id" content="${conceptId}">`] : []),
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(description)}">`,
      `<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">`,
      font("Inter-Regular"), font("Fraunces-SemiBold"), font("Inter-SemiBold"),
      ...(conceptId ? [font("JetBrainsMono-Regular"), `<link rel="stylesheet" href="${root}vendor/katex/katex.min.css">`] : []),
      `<link rel="stylesheet" href="${root}assets/css/site.css">`,
      ...(conceptId ? [`<link rel="stylesheet" href="${root}assets/css/widget-reserve.css">`] : []),
      "<noscript><style>[data-nav-toggle], [data-theme-toggle], [data-highlight-toggle], [data-page-toc], [data-page-tools] { display: none; } .topbar-progress-text { visibility: hidden; }</style></noscript>",
      `<script src="${root}assets/js/rail-init.js"></script>`,
      ...(conceptId ? [`<script src="${root}vendor/katex/katex.min.js"></script>`] : []),
      `<script type="module" src="${root}assets/js/${script}"></script>`,
      ...extra,
    ].map((l) => `  ${l}`),
    "</head>",
  ].join("\n");
}

const pageHtml = (course, page, head, main) => writeChrome(`${head}
<body>
<a class="skip-link" href="#main">Skip to content</a>
${headerHtml({ root: rootOf(page.path), terms: !!page.concept })}
${noscriptNotice(rootOf(page.path))}

<div class="layout">
${outlineHtml(course, page)}

<main id="main">
${main}
</main>
</div>
<footer class="site-footer" id="site-footer"></footer>
</body>
</html>
`, course, page);

/** A concept page with everything but the lesson: seven empty stages and the four question slots. */
export function conceptSkeleton(course, module, concept, script) {
  const page = { path: concept.path, module, concept }, root = rootOf(concept.path);
  const slotIn = { "real-life": "spot", "worked-example": "predict", "how-to-arrive": "reveal", "in-an-llm": "explain" };
  const stages = STAGES.map(([id, name], i) => `    <section data-stage="${id}">
      <h2 class="stage-heading"><span class="stage-number">0${i + 1}</span> ${name}</h2>${slotIn[id] ? `\n      <div data-checks="${slotIn[id]}"></div>` : ""}
    </section>
`).join("\n");
  const html = pageHtml(course, page, headHtml({ root, moduleId: module.id, conceptId: concept.id, title: `${concept.title} - ${module.title} - ML Math`, description: "", script }), `${PAGE_TOC}

  <div class="column page-hero">
    <div class="page-bar">
      ${breadcrumbHtml(course, page)}
${PAGE_TOOLS}
    </div>
    <script src="${root}assets/js/first-hint.js"></script>
  </div>

  <article class="concept-card" id="${concept.anchor}" data-size="${concept.size}">
    <header>
      <p class="eyebrow">${positionText(page)}</p>
      <h1>${esc(concept.title)}</h1>
      <p class="muted"></p>
    </header>

${stages}
    <details class="teach-it">
      <summary>Teach it</summary>
      <!-- todo: write the Teach it panel, then delete this line -->
    </details>
    <!-- todo: name the MML chapter in the footer, then delete this line -->
    <footer>Further reading: MML Ch</footer>
  </article>`);
  return insertTop(html, course, concept);
}

/** A module overview from course.json: title, summary, outcomes and the concepts built so far. */
export function overviewSkeleton(course, module) {
  const page = { path: module.path, module }, root = rootOf(module.path), built = builtConcepts(module);
  const links = JSON.stringify(Object.fromEntries(built.map((c) => [c.anchor, rel(module.path, c.path)])));
  const li = (rows) => rows.map((r) => `      ${r}\n`).join("");
  return pageHtml(course, page, headHtml({
    root, moduleId: module.id, title: `${moduleName(course, module)} - ML Math`, description: module.summary, script: "overview.mjs",
    extra: [`<script type="application/json" id="old-links">${links}</script>`, `<script type="module" src="${root}assets/js/old-links.mjs"></script>`],
  }), `  <div class="column page-hero overview">
    ${breadcrumbHtml(course, page)}
    <p class="eyebrow">Module ${course.modules.indexOf(module)}</p>
    <h1>${esc(module.title)}</h1>
    <!-- todo: this lede is the summary from course.json; write the real one, then delete this line -->
    <p class="lede">${esc(module.summary)}</p>
    <p class="overview-meta">${overviewMeta(module)}</p>
    <h2>By the end of this module you’ll be able to…</h2>
    <ul class="overview-outcomes">
${li(module.outcomes.map((o) => `<li>${esc(o)}</li>`))}    </ul>
    <p class="module-progress muted" data-module-progress aria-live="polite"></p>
    <p class="overview-action"><a class="button"${built.length ? ` href="${rel(module.path, built[0].path)}"` : ""} data-overview-action>Start</a></p>
    <h2>Concepts</h2>
    <ol class="overview-list">
${li(built.map((c) => overviewRow(module, c)))}    </ol>
  </div>`);
}

/** { file, html } for --new, or an Error that says why not. `read` returns a file's text or null. */
export function newPage(course, id, { read, script = null }) {
  const module = findModule(course, id), hit = module ? null : findConcept(course, id);
  if (!module && !hit) throw new Error(`${id} is not in data/course.json; add it there first`);
  const it = module ?? hit.concept;
  const need = module ? ["title", "path", "summary", "outcomes"] : ["title", "path", "anchor", "size", "minutes", "objectives"];
  const missing = need.filter((k) => it[k] === undefined || it[k] === "" || (Array.isArray(it[k]) && !it[k].length));
  if (missing.length) throw new Error(`${id}: data/course.json has no ${missing.join(", ")} yet`);
  const file = `${it.path}index.html`;
  if (read(file) !== null) throw new Error(`${file} already exists; --new never overwrites a page`);
  if (module) return { file, html: overviewSkeleton(course, module) };
  // The script of the nearest earlier page of the module (else of any page of it), unless --script names one.
  const at = hit.module.concepts.indexOf(it);
  const scripts = hit.module.concepts.map((c) => (c.path && read(`${c.path}index.html`))?.match(/<script type="module" src="[^"]*\/([\w-]+\.mjs)"/)?.[1]);
  const use = script ?? scripts.slice(0, at).filter(Boolean).at(-1) ?? scripts.find(Boolean);
  if (!use) throw new Error(`${id}: no other page in ${hit.module.id} to take the module script from; add --script <name>.mjs (a file in assets/js)`);
  if (!/^[\w-]+\.mjs$/.test(use)) throw new Error(`--script must be a file name such as calculus.mjs (got ${use})`);
  return { file, html: conceptSkeleton(course, hit.module, it, use) };
}

// ---------------------------------------------------------------------------

/** Every page there should be (built), plus planned ones whose file already exists. */
export function pagesOf(course, exists) {
  const wanted = (x) => x.path && (x.status === "built" || exists(`${x.path}index.html`));
  return [{ path: "" }, ...course.modules.flatMap((m) => [
    ...(wanted(m) ? [{ path: m.path, module: m }] : []),
    ...m.concepts.filter(wanted).map((c) => ({ path: c.path, module: m, concept: c })),
  ])];
}

/** All problems of one page. An overview may stay unfinished while its module is planned; a started card may not. */
export function checkPage(html, course, page, exists) {
  return [
    ...checkChrome(html, course, page),
    ...checkPlannedLinks(html, course, page),
    ...(page.module ? [] : [...checkSyllabus(html, course), ...checkHomeLabels(html, course)]),
    ...(page.concept ? checkPosition(html, page) : []),
    ...(page.concept || page.module?.status === "built" ? checkFinished(html, course, page, exists) : []),
  ];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const [mode, id, ...more] = process.argv.slice(2);
  const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : null);
  const exists = (p) => existsSync(join(root, p));
  const usage = () => { console.error("Usage: node tools/page-chrome.mjs --write | --check | --new <concept-id> [--script name.mjs] | --new <module-id>"); process.exit(2); };
  const course = JSON.parse(read("data/course.json"));

  if (mode === "--new") {
    if (!id || id.startsWith("--") || (more.length && (more.length !== 2 || more[0] !== "--script"))) usage();
    try {
      const { file, html } = newPage(course, id, { read, script: more[1] ?? null });
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), html, { flag: "wx" });   // wx: fails if the file has appeared meanwhile
      console.log(`wrote ${file}\n--check lists what is left to fill in.`);
    } catch (e) { console.error(`✗ ${e.message}`); process.exit(1); }
  } else if (["--write", "--check"].includes(mode) && id === undefined) {
    const problems = checkLabelKeys(course);
    if (problems.length) { console.error(problems.map((p) => `✗ ${p}`).join("\n")); process.exit(1); }
    for (const f of readdirSync(join(root, "assets/js"))) if (/\.m?js$/.test(f)) problems.push(...checkScriptLabels(`assets/js/${f}`, read(`assets/js/${f}`), course));
    let written = 0;
    const pages = pagesOf(course, exists);
    for (const page of pages) {
      const file = `${page.path}index.html`;
      let html = read(file);
      if (html === null) { problems.push(`${file}: missing (node tools/page-chrome.mjs --new ${(page.concept ?? page.module).id})`); continue; }
      if (mode === "--write") {
        try {
          const next = writeChrome(html, course, page);
          if (next !== html) { writeFileSync(join(root, file), next); written++; html = next; }
        } catch (e) { problems.push(e.message); continue; }
      }
      problems.push(...checkPage(html, course, page, exists));
    }
    if (mode === "--write") console.log(`${written} of ${pages.length} pages written`);
    if (problems.length) { console.error(problems.map((p) => `✗ ${p}`).join("\n") + (problems.some((p) => /markers|shared parts/.test(p)) ? "\nFor the shared parts run: node tools/page-chrome.mjs --write" : "")); process.exit(1); }
    console.log(`page chrome OK on ${pages.length} pages`);
  } else usage();
}
