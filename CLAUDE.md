# ML Math Site: project rules

## What this is
An interactive static website that teaches the maths behind machine learning and large language models to learners who know high-school maths. A learner should be able to follow alone, then teach the ideas to someone else. Curriculum order follows *Mathematics for Machine Learning* (Deisenroth, Faisal, Ong). Design and UX follow the principles in Don Norman's *The Design of Everyday Things*.

## Read on demand (do not load everything every session)
- `DESIGN.md`: visual system. Read before writing any HTML or CSS.
- `docs/CURRICULUM.md`: module order, concept lists, status. Read at session start.
- `docs/CONCEPT-CARD.md`: the template every concept follows. Read before writing lesson content.
- `docs/GLOSSARY.md`: glossary and popover spec. Read before adding terms.
- `docs/LEARNING-UX.md`: course shell, progress, lesson template and home page patterns. Read before touching the shell or any page chrome.
- `docs/VOICE.md`: how the course sounds. Read before writing or editing any lesson text.

## Hard constraints
- Static site for GitHub Pages: plain HTML, CSS and JavaScript (ES modules are fine). No framework, no build step, no bundler, no runtime CDN.
- Vendor KaTeX and the fonts (Fraunces, Inter, JetBrains Mono, all open-licensed) in `/vendor` so the site works offline.
- Diagrams and animations are hand-written SVG or canvas. No chart libraries.
- Use relative paths only (GitHub Pages serves from `/<repo>/`).
- Progress is saved in `localStorage` inside try/catch. The site must work when storage is empty or blocked.
- Do not install packages, run network commands, or push to GitHub without asking me first.

## Folder layout
`index.html`, `modules/NN-slug/index.html` (module overview: outcomes, time, list of built concepts, Start/Continue), `modules/NN-slug/<concept-slug>/index.html` (one page per concept), `assets/css`, `assets/js`, `data/glossary.json`, `vendor/`, `tools/` (checks), `tests/` (Node tests for all maths code).

## Page structure (one thing at a time)
- A concept page shows only that concept: no other concept's content, no "Up next", no list of upcoming concepts. Its only forward action is the single filled primary button at the end (Mark complete and continue / Continue; on the last concept of the course, Mark complete plus a Back to course home link). "Builds on" and Previous look backwards only.
- A module overview shows only that module: title, outcomes, time, its BUILT concepts with status icons, Start or Continue. Never list planned concepts there. Choosing a module goes to its overview; choosing a concept goes straight to its page. The home page shows every module (planned ones "Coming soon").
- "Concept N of M in this module" counts all the module's concepts in `course.json`, built and planned. So **never merge a module to `main` while some of its concepts are still planned.** "Going deeper" topics stay out of `course.json` until we decide to build them.
- Every concept has `path` in `data/course.json`; `check-course` verifies the page exists and the Continue chain. Add a concept with `node tools/page-chrome.mjs --new <concept-id>` (a skeleton to fill in; the split tool was a one-off for Modules 0 and 1; see `docs/LEARNING-UX.md` section 2a). Measure a new widget with `node tools/measure-widgets.mjs --write --pages <concept-id>`.
- The top of a card (the "About N min" and "Before this" line, and the objectives box) is static HTML generated from `data/course.json` by `node tools/lesson-top.mjs --write`, between `lesson-top:start` and `lesson-top:end` comments. Never edit it by hand: change `course.json` (minutes, `requires`, objectives, a title) and run `--write`. `--check` runs in `--fast`. The card hash and the word-for-word comparison leave the block out.
- The header, the no-script outline (`#site-nav`) and the breadcrumb are static HTML generated from `data/course.json` by `node tools/page-chrome.mjs --write`, between `chrome-*:start` and `chrome-*:end` comments, on every page except `404.html`. Never edit them by hand: after a change to a title, a status or the order in `course.json`, run `--write`. The header's markup lives only in `assets/js/header-html.mjs`. The pages are still plain HTML committed to the repo; publishing runs nothing.
- `page-chrome.mjs --check` (in `--fast`) also reports, without fixing: "Concept N of M" or the home page's syllabus list out of step with `course.json`, a link to a planned module or concept, a built module's overview that is unfinished or out of step, and any concept page with an empty stage. So `--fast` fails from `--new` until that card is finished: one skeleton at a time.
- Moving between pages is a ~200ms cross-fade of the content only (`site.css`, no animation under reduced motion).

## Non-negotiable quality rules
**Teaching**
- Every concept follows the seven-stage Concept Card. Nothing is too simple to explain (even x + y = 4).
- Each card has 2 to 3 objectives and 3 to 4 takeaways (`check-course` enforces the objectives in `--fast`; `tests/e2e/lesson-nav.mjs` enforces both on the rendered page; run `node tools/verify.mjs --only e2e-lesson-nav` after changing either list).
- Each card needs a voice mode (`"voice": "A" | "AB" | "B"` in `data/course.json`, see `docs/VOICE.md` section 12) and an entry in `docs/CARD-BRIEFS.md` headed `**Title** (concept-id). Mode X.`; `check-course` fails if either is missing or they disagree.
- Start from meaning and a real or physical picture, then give the notation. Never open with a bare formula.
- Every concept ends with an "In an LLM" connection. State it precisely, from publicly documented knowledge. If the link is only conceptual, say so. Never claim insider knowledge of any company's systems.
- Tag every "How to arrive at it" as Derived, Motivated or Convention.

**Accuracy**
- Every number shown (worked examples, widget outputs) must come from code covered by `tests/`. Do not hand-type results.
- State simplifications where they are made. Do not invent mechanisms to make a story work.
- Cite MML chapters by number as further reading. Do not copy text or figures from MML or any other book.

**Design**
- Follow `DESIGN.md`. One idea per section, generous space, nothing overlapping, one animation at a time, nothing autoplays, reduced motion respected.

**Glossary**
- Every technical term goes through the glossary system (plain-language and mathematical definition on hover or tap). First use per section is highlighted, plus every use inside formulas, plus a "Highlight all terms" toggle on each page.

## Workflow (I am on a Claude Pro plan with shared, limited usage)
1. One module (or half a module) per session. Read only the files you need.
2. Plan first: list the module's concepts and widgets, then wait for my OK before building.
3. Write the maths code and its tests first, then the page.
4. Verify once per module, not after every edit:
   - `node --test tests/*.test.mjs`
   - glossary check: `node tools/check-glossary.mjs`
   - Playwright screenshots at 375, 768 and 1280 px wide; look for overlap, clipping and horizontal scroll
   - keyboard-only pass over popovers, sliders and collapsibles
   - `node tests/e2e/structure.mjs` and `node tests/e2e/redirects.mjs` (page structure and old links)
   - `node tests/e2e/nav-reachable.mjs` (rail/Menu reachable at 375, 768, 899, 900, 1000, 1100 and 1280 px; exits non-zero, with a loud SKIPPED message, if Playwright is not importable)
   - run the `web-design-guidelines` skill on the files changed
5. Fix what you find, commit as `Module N: <summary>`, and tick the module in `docs/CURRICULUM.md`.
6. Keep replies short. No recaps of files already read.

## CI and where to run what
- GitHub Actions (`.github/workflows/verify.yml`) runs the `--full` steps on every push to main, on pull requests and on manual dispatch, as three parallel jobs (`ui`, `ui-dark` plus the two slowest e2e steps, and the rest). The final job `verify` passes only if every part succeeded; it is the result to look at. A new step in `verify.mjs` must also be added to one part's list in the workflow: `tests/ci-split.test.mjs` fails if a step is missing or runs twice, or if a part narrows the pages. It uploads `reports/` on failure (7 days). No secrets, so the email check is skipped there.
- Locally use `--fast` after every change. In a module session, check each finished card with the per-card commands in the `module-session` skill (section 4), and run `--full` once, at the end of the module; CI runs `--full` again on the pull request. For other work use `--changed` at checkpoints.
- Parallelism is capped at 2 (ui-verify pages, measure-widgets pages, `node --test` files). `MLMATH_JOBS=N` overrides it. `verify.mjs` prints swap and memory pressure on macOS and warns when high; a `TimeoutError` is labelled "environment busy" but is still a failure.
- CI uses the same Playwright as the local machine (global `@playwright/cli@0.1.22`) and axe-core 4.10.2 from `.github/ci/package-lock.json`. Actions are pinned by full commit SHA with a `# vX.Y.Z` comment; update them by hand.

## What the first CI run taught us
- **e2e scripts are already isolated.** Each launches its own browser, uses only in-memory contexts (no persistent profile) and a random port, so no browser state (localStorage, `hintPages`, the rail state) can carry from one step to the next. When a step fails in CI after others but passes alone, look for a timing race under load first, not shared state. Reproduce with `node tools/verify.mjs --only a,b,c` (steps run in the order given) and CDP CPU throttling (`Emulation.setCPUThrottlingRate`, at most 2 copies at once).
- **Scroll events arrive a frame late.** `focus()` scrolls the outline and the event can land after a menu has opened. `status-menu.mjs` therefore repositions the menu on scroll and closes only when its button's centre leaves the outline's visible area. `tests/e2e/progress-menu.mjs` 6c covers a late event and a real scroll.
- **A reserved height must not depend on text wrapping.** Platforms differ in glyph widths and fallback fonts, so a height measured on macOS can be one line off on Linux. Use `setReadoutRows` (`widgets.mjs`): a fixed number of rows, each with a CSS height in lines per widget width (worst case over every state, steps start 16 px later than measured). `tests/e2e/widget-readout.mjs` checks every state at many widths: no clipping, one readout height. Do this for any widget whose readout can wrap; the angle widget is done.
- On a failing CI run, the job summary has the runner image, CPU and memory, and reserved vs measured heights per widget (`measure-widgets.mjs --report-md`). If a reserve must follow measurements, take the maximum across platforms plus a small margin; never loosen `e2e-widgets`.
- macOS: run long checks with `caffeinate -i` (for example `caffeinate -i node tools/verify.mjs --full`) so sleep cannot cause a false timeout.
- macOS: `verify.mjs` warns when swap use is above 75%. Close apps before browser steps; measure-widgets with `--write` is the slowest step.

## Check tools
- `node tools/verify.mjs`: three tiers; add `--timings` to print each step's time and `--plan` to print what would run. `--only a,b,c` runs just those steps in that order (names as in `--plan`).
  - `--fast` (unit tests, check-course, lesson-top `--check`, page-chrome `--check`, check-glossary, check-claims, check-fonts, check-markup `--static`; no browser): after every change.
  - `--changed`: at checkpoints outside a module session (marking a card built edits `course.json`, which always escalates to `--full`). Diffs from the commit recorded in git-ignored `reports/last-full-pass` (written by a passing `--full` on a clean tree), plus uncommitted and untracked files, and prints the base it used. It selects the pages that load a changed file (following imports), runs the e2e tests that matter for them and `ui-verify` on those pages at 375, 900 and 1280 px. A core file (`site.css`, `shell.mjs`, `widgets.mjs`, the progress code, ...), a file no page loads, anything it cannot classify, `data/course.json`, `DESIGN.md`, `tools/**`, `tests/**`, or a missing or stale marker runs `--full` instead.
  - `--full` (the default): unit tests, course, lesson top, page chrome, glossary, claims, fonts, every e2e test, `ui-verify` at six widths and the email check, in one run (a SKIPPED e2e counts as a failure). Run it once before you push.
- `node tools/check-markup.mjs`: fails when a page shows a learner raw markup or a leaked value (`[[...]]`, `**`, LaTeX, `undefined`, `NaN`, `[object Object]`). `--static` (in `--fast`) reads the pages without JavaScript and the texts in `data/`; `--browser` (in `--full`) works every step, control, answer and glossary pop-up. Sentences where mathematics means "undefined" are listed word for word in `tools/lib/raw-markup.mjs`.
- `node tools/ui-verify.mjs`: per-page layout, keyboard, console, structure, glossary and motion checks at six widths, plus axe-core if `AXE_PATH` is set; writes `reports/` and exits non-zero on any finding. Pages come from `data/course.json` (home, each overview `mNN`, each concept page `mNN-slug`, 404). Use `--pages m00-slope,m01-*` and `--widths 375,900,1280` at checkpoints and the full run once at the end; `--jobs N` sets how many pages run at once. `node tools/measure-widgets.mjs` takes `--pages` (exact ids) and `--widths`; `--write --pages <id>` updates only that page and its rules, and `--write` cannot be combined with `--widths`. If a page cannot be measured it is named, the exit status is 1 and nothing is written.

## Definition of done for a module
- [ ] Every concept in CURRICULUM has its full or compact card
- [ ] Each has Real life, Spot it, and In an LLM
- [ ] Every term is in the glossary and the check passes
- [ ] Widgets are keyboard-operable and labelled
- [ ] Tests pass; screenshots at three widths are clean
- [ ] Audit run; findings fixed or listed
- [ ] Committed

## Tools available
Playwright CLI (`.claude/skills/playwright-cli`) for screenshots and browser checks. `web-design-guidelines` (`.claude/skills/web-design-guidelines`) for UI audits.
