// Page shell: course outline (rail from 900px, drawer below), header, and the saved progress checklist.
import { createProgress } from "./progress.mjs";
import { chain, builtConcepts, totalMinutes } from "./course.mjs";
import { STATUSES } from "./progress.mjs";
import { stateIcon, stateLabel, statusButtonName } from "./state-icons.mjs";
import { createStatusMenu } from "./status-menu.mjs";
import { cleanUi } from "./ui-state.mjs";
import { wireTheme } from "./theme.mjs";

export { stateIcon };

// ---------------------------------------------------------------------------
// Course shell (header, outline, footer) built from data/course.json.
// The static page keeps a plain fallback (brand link, link list) in case scripts fail.
// ---------------------------------------------------------------------------
const siteRoot = new URL(document.querySelector('meta[name="site-root"]')?.content ?? "./", document.baseURI);
export const hrefTo = (path) => new URL(path, siteRoot).href;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const RING_R = 9;
const RING_C = 2 * Math.PI * RING_R;

export function ringSvg(percent) {
  const dash = (RING_C * percent) / 100;
  return `<svg class="ring" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="${RING_R}" fill="none" stroke="var(--rule)" stroke-width="3"/><circle cx="12" cy="12" r="${RING_R}" fill="none" stroke="var(--ok)" stroke-width="3" stroke-dasharray="${dash.toFixed(2)} ${RING_C.toFixed(2)}" transform="rotate(-90 12 12)"/></svg>`;
}

async function loadCourse() {
  try {
    const res = await fetch(hrefTo("data/course.json"));
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function initShell({ moduleId = null, conceptId = null } = {}) {
  // The header, Menu button and rail toggle come first so navigation works even if course.json fails to load.
  const nav = prepareNav();
  const header = mountHeader(moduleId);
  const shell = { course: null, progress: null, moduleId, conceptId, revealCurrent: () => {}, closeStatusMenu: () => {} };
  if (nav && header) wireRail(header, nav, shell);
  if (header) wireTheme({ readUi, writeUi });
  const course = await loadCourse();
  if (!course) return null;
  shell.course = course;
  shell.progress = createProgress({ course });
  const { progress } = shell;

  fillProgress(shell);
  buildOutline(shell);
  buildFooter(shell);
  buildNotice(shell);
  return shell;
}

// ---------------------------------------------------------------------------
// Outline rail (900px and up) and drawer (below). Rail state is saved on its own key, apart from progress.
// assets/js/rail-init.js reads the same key before first paint, so keep the two in step.
// ---------------------------------------------------------------------------
const UI_KEY = "mlmath:ui:v1";
const RAIL_MIN = "(min-width: 900px)";

export function readUi() {
  try {
    return cleanUi(JSON.parse(localStorage.getItem(UI_KEY)));
  } catch {
    return {};
  }
}

export function writeUi(patch) {
  try {
    // readUi() drops values no longer used (the old outlineOpen), so the next write removes them from storage.
    localStorage.setItem(UI_KEY, JSON.stringify({ ...readUi(), ...patch }));
  } catch { /* storage blocked: the preference lasts for this visit only */ }
}

// Wraps whatever the page ships in the nav (the no-script fallback list) so the outline can replace it.
function prepareNav() {
  const nav = document.getElementById("site-nav");
  if (!nav) return null;
  const body = document.createElement("div");
  body.className = "outline-body";
  body.append(...nav.childNodes);
  nav.append(body);
  return nav;
}

const THEME_ICONS = '<svg class="icon-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><svg class="icon-sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg>';
const OUTLINE_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h10M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

// Pages ship this header in their static HTML at its final size, so nothing moves when scripts run.
// It is rebuilt here only for a page that does not ship it.
function mountHeader(moduleId) {
  const header = document.getElementById("site-header");
  if (!header) return null;
  if (!header.querySelector("[data-nav-toggle]")) {
    header.innerHTML = `
    <button class="button-secondary button-small outline-toggle" type="button" data-nav-toggle aria-controls="site-nav" aria-expanded="false" aria-label="Show outline">${OUTLINE_ICON}<span class="outline-toggle-text">Outline</span></button>
    <a class="brand" translate="no" href="${hrefTo("index.html")}">ML Math</a>
    <div class="topbar-actions">
      <a class="topbar-progress" href="${hrefTo("index.html#syllabus")}" data-course-progress aria-label="– of – complete, course progress">${ringSvg(0)}<span class="topbar-progress-text">– of – complete</span></a>
      ${moduleId ? '<button class="button-secondary button-small" type="button" data-highlight-toggle aria-label="Highlight all terms" aria-pressed="false"><span class="long">Highlight all terms</span><span class="short">Terms</span></button>' : ""}
      <button class="button-secondary button-small theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme" title="Switch to dark theme">${THEME_ICONS}</button>
    </div>`;
  }
  return header;
}

function fillProgress({ progress }) {
  const slot = document.querySelector("#site-header [data-course-progress]");
  if (!slot) return;
  const paint = () => {
    const p = progress.courseProgress();
    // The accessible name begins with the visible text (WCAG 2.5.3, Label in Name) and then says what it is.
    slot.setAttribute("aria-label", `${p.done} of ${p.total} complete, course progress`);
    slot.innerHTML = `${ringSvg(p.percent)}<span class="topbar-progress-text">${p.done} of ${p.total} complete</span>`;
  };
  paint();
  progress.subscribe(paint);
}

// Two states: a saved preference for the rail (wide screens) and a transient drawer (narrow screens).
// One header button serves both. It is always visible; its accessible name switches between "Hide outline" and
// "Show outline" and aria-expanded tells whether the outline is showing.
function wireRail(header, nav, shell) {
  const root = document.documentElement;
  const toggle = header.querySelector("[data-nav-toggle]");
  const wide = window.matchMedia(RAIL_MIN);
  let railHidden = readUi().railHidden === true;
  let drawerOpen = false;

  const render = () => {
    root.classList.toggle("rail-collapsed", railHidden);
    nav.classList.toggle("is-open", !wide.matches && drawerOpen);
    shell.closeStatusMenu();
    const showing = wide.matches ? !railHidden : drawerOpen;
    toggle.setAttribute("aria-expanded", String(showing));
    toggle.setAttribute("aria-label", showing ? "Hide outline" : "Show outline");
    if (showing) shell.revealCurrent();
  };

  toggle.addEventListener("click", () => {
    if (wide.matches) {
      railHidden = !railHidden;
      writeUi({ railHidden });
      render();
    } else {
      drawerOpen = !drawerOpen;
      render();
      if (drawerOpen) nav.querySelector("summary, a")?.focus();
    }
  });
  wide.addEventListener("change", () => { drawerOpen = false; render(); });
  document.addEventListener("keydown", (ev) => {
    const popoverOpen = document.querySelector(".glossary-popover")?.hidden === false;
    if (ev.key === "Escape" && !wide.matches && drawerOpen && !popoverOpen) { drawerOpen = false; render(); toggle.focus(); }
  });
  nav.addEventListener("click", (ev) => { if (ev.target.closest("a") && !wide.matches) { drawerOpen = false; render(); } });
  render();
}

// Only the current module starts open. A learner can open the others while on the page; that is not remembered.
// A module row is a chevron button (shows or hides its concepts) beside a link to the module's overview page.
// A concept row is a status button beside a link straight to the concept page.
function buildOutline(shell) {
  const { course, progress, moduleId, conceptId } = shell;
  const nav = document.getElementById("site-nav");
  const body = nav?.querySelector(".outline-body");
  if (!body) return;
  const onOverview = moduleId && !conceptId;
  const modules = course.modules.map((m, i) => {
    const num = `<span class="outline-mod-num" aria-hidden="true">${i}</span><span class="sr-only">Module ${i}: </span>`;
    if (m.status !== "built") {
      return `<li class="outline-module is-planned"><div class="outline-planned"><span class="outline-planned-title">${num}${esc(m.title)}</span><span class="outline-soon">Coming soon</span></div></li>`;
    }
    const open = m.id === moduleId;
    const rows = m.concepts.map((c) => c.status === "built"
      ? `<li class="outline-row"><button type="button" class="outline-state-btn" data-status-of="${c.id}" aria-haspopup="menu" aria-expanded="false" aria-describedby="ol-${c.id}"></button><a id="ol-${c.id}" href="${hrefTo(c.path)}" data-cid="${c.id}"><span class="outline-title">${esc(c.title)}</span></a></li>`
      : `<li><span class="outline-disabled" aria-disabled="true"><span class="outline-state">${stateIcon("not-started")}</span><span class="outline-title">${esc(c.title)}</span><span class="outline-soon">Coming soon</span></span></li>`).join("");
    return `<li class="outline-module"><div class="outline-mod-head">
      <button type="button" class="outline-mod-toggle" aria-expanded="${open}" aria-controls="ol-sub-${m.id}" aria-label="Concepts in ${esc(m.title)}"><span class="chev" aria-hidden="true"></span></button>
      <a class="outline-mod-link" href="${hrefTo(m.path)}" data-module-link="${m.id}"${onOverview && open ? ' aria-current="page"' : ""}><span class="outline-mod-title">${num}${esc(m.title)}</span><span class="outline-mod-progress" data-mod-progress="${m.id}"></span></a></div>
      <ul class="sub" id="ol-sub-${m.id}"${open ? "" : " hidden"}>${rows}</ul></li>`;
  }).join("");
  const legend = STATUSES.map((st) => `<li><span class="outline-state state-${st}">${stateIcon(st)}</span>${stateLabel(st)}</li>`).join("");
  body.innerHTML = `<p class="outline-heading" id="outline-title">Course outline</p><ul class="outline-legend" aria-label="Legend">${legend}</ul><ol aria-labelledby="outline-title">${modules}</ol><p class="outline-help"><a href="${hrefTo("index.html#how")}" data-show-hint>How to use this site</a></p>`;
  nav.setAttribute("aria-label", "Course outline");
  if (conceptId) nav.querySelector(`a[data-cid="${conceptId}"]`)?.setAttribute("aria-current", "page");

  // On a concept page the link shows the first-visit hint again; anywhere else (or without scripts) it goes to the home page's "How this course works".
  nav.querySelector("[data-show-hint]")?.addEventListener("click", (ev) => {
    if (!window.mlmathHint) return;
    ev.preventDefault();
    if (nav.classList.contains("is-open")) document.querySelector("[data-nav-toggle]")?.click();
    window.mlmathHint.show();
  });

  nav.querySelectorAll(".outline-mod-toggle").forEach((t) => t.addEventListener("click", () => {
    const open = t.getAttribute("aria-expanded") !== "true";
    t.setAttribute("aria-expanded", String(open));
    nav.querySelector(`#${t.getAttribute("aria-controls")}`).hidden = !open;
  }));

  const paint = () => {
    // Updated in place, never rebuilt, so a focused status button keeps focus when another tab changes a status.
    nav.querySelectorAll("[data-status-of]").forEach((el) => {
      const st = progress.status(el.dataset.statusOf);
      if (el.dataset.status === st) return;
      el.dataset.status = st;
      el.className = `outline-state-btn outline-state state-${st}`;
      el.setAttribute("aria-label", statusButtonName(st));
      el.innerHTML = stateIcon(st);
    });
    nav.querySelectorAll("[data-mod-progress]").forEach((el) => {
      const p = progress.moduleProgress(el.dataset.modProgress);
      el.innerHTML = `${ringSvg(p.percent)}<span class="outline-count"><span class="sr-only">: </span>${p.done} of ${p.total}<span class="sr-only"> concepts complete</span></span>`;
    });
  };
  paint();
  progress.subscribe(paint);
  const titleOf = (id) => nav.querySelector(`a[data-cid="${id}"] .outline-title`)?.textContent ?? "this concept";
  const menu = createStatusMenu({ nav, progress, titleOf });
  shell.closeStatusMenu = () => menu.close();

  // Scroll the outline itself (not the page) so the current concept is inside its visible area.
  shell.revealCurrent = () => {
    const a = nav.querySelector("a[aria-current]");
    if (!a || nav.clientHeight === 0) return;
    const n = nav.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    const pad = 16;
    if (r.top < n.top + pad) nav.scrollTop -= n.top + pad - r.top;
    else if (r.bottom > n.bottom - pad) nav.scrollTop += r.bottom - (n.bottom - pad);
  };
}

// Details that are a closed one-line summary on narrow screens and plain open content when wide (summary hidden by
// site.css via [data-wide]). Wide means viewport >= 768px, or, with `watch`, that element being >= 520px across.
// A widget watches its own width because its reserved height (widget-reserve.css) is keyed on that width.
export function syncPhoneDetails(root, watch = null) {
  const list = root.matches("details.phone-details") ? [root] : [...root.querySelectorAll("details.phone-details")];
  const set = (wide) => list.forEach((d) => { d.open = wide; d.toggleAttribute("data-wide", wide); });
  if (watch) {
    let last = null;
    new ResizeObserver(() => { const wide = watch.getBoundingClientRect().width >= 520; if (wide !== last) { last = wide; set(wide); } }).observe(watch);
    return;
  }
  const wide = window.matchMedia("(min-width: 768px)");
  set(wide.matches);
  wide.addEventListener("change", () => set(wide.matches));
}

function buildFooter({ course }) {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  footer.innerHTML = `
    <details class="phone-details footer-details"><summary>About, sources and licences</summary>
    <div class="footer-grid">
      <section aria-labelledby="f-sources"><h2 id="f-sources">Sources and further reading</h2>
        <p>Topic order follows <em>Mathematics for Machine Learning</em> by Deisenroth, Faisal and Ong (Cambridge University Press, 2020). Each concept points to the relevant chapter by number. The explanations and figures here are original.</p>
        <p>The interface follows ideas from <em>The Design of Everyday Things</em> by Don Norman.</p></section>
      <section aria-labelledby="f-use"><h2 id="f-use">How to use the site</h2>
        <p>Terms with a dotted underline open a plain-language and a mathematical definition on hover, focus or tap. Nothing is locked: the checklist is yours. Set a card to <strong>Complete</strong> when you could explain the idea to someone else, or to <strong>Revisit</strong> if you want to come back to it.</p>
        <p>Progress is saved only in this browser: the status of each card, and whether your first answer to each Predict and Spot it question was right, when you gave it and whether you opened a hint. What you write in Explain it back is not saved. Use Export and Import on the <a href="${hrefTo("index.html#how")}">course home page</a> to move it between devices.</p></section>
      <section aria-labelledby="f-a11y"><h2 id="f-a11y">Accessibility</h2>
        <p>Everything works from the keyboard. Animations start only when you press a button, and they stay still if your system asks for reduced motion. Every diagram has a text description.</p></section>
      <section aria-labelledby="f-lic"><h2 id="f-lic">Licences</h2>
        <p>Fonts: Fraunces, Inter and JetBrains Mono, under the SIL Open Font Licence (<a href="${hrefTo("licenses/Fraunces-OFL.txt")}">Fraunces</a>, <a href="${hrefTo("licenses/Inter-OFL.txt")}">Inter</a>, <a href="${hrefTo("licenses/JetBrainsMono-OFL.txt")}">JetBrains Mono</a>). Maths rendering: <a href="${hrefTo("vendor/katex/LICENSE")}">KaTeX, MIT licence</a>. Everything is bundled, so the site works offline.</p></section>
    </div></details>`;
  syncPhoneDetails(footer);
}

// Says so when saved progress was unreadable or cannot be saved (never silent).
function buildNotice({ progress }) {
  const header = document.getElementById("site-header");
  if (!header) return;
  const box = document.createElement("div");
  box.className = "notice";
  box.setAttribute("role", "status");
  box.hidden = true;
  header.after(box);
  const paint = () => {
    const msgs = [];
    if (progress.recovered) msgs.push("Saved progress could not be read, so it was reset to empty.");
    if (!progress.persistent) msgs.push("This browser is blocking storage, so progress will be lost when you close the tab.");
    if (progress.needsReload) msgs.push("Your saved progress was written by a newer version of this site. It has been left untouched and changes will not be saved. Reload to update.");
    box.textContent = msgs.join(" ");
    if (progress.needsReload) {
      const btn = Object.assign(document.createElement("button"), { type: "button", className: "button-secondary button-small notice-reload", textContent: "Reload" });
      btn.addEventListener("click", () => location.reload());
      box.append(" ", btn);
    }
    box.hidden = msgs.length === 0;
  };
  paint();
  progress.subscribe(paint);
}
