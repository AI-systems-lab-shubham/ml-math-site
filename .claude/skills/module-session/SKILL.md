---
name: module-session
description: Build a whole module of the ML Math site in one session, from plan to checkpointed commits, following CLAUDE.md. Use when the user asks to build, extend or polish a module, or says "start module N".
---

# Module session

Build every concept that `docs/CURRICULUM.md` lists for the module, in one session. The user is on a limited plan: read only the files you need, keep replies short, never recap a file already read. Do not push, install packages or run network commands without asking. Never touch git config or history (no rebase, amend, reset, force).

## 0. Resume (when the session starts on a half-built module)
1. `git status` and `git log --oneline -10`: find the last `Module N:` checkpoint commit and any uncommitted work.
2. Compare `docs/CURRICULUM.md` and `data/course.json` with the pages on disk: which concepts have a page, which have tests, which have CLAIMS lines.
3. Run `node tools/verify.mjs --fast`. Fix what it reports before adding anything. "Unfinished" lines from `page-chrome` name the card that was in progress: finish that one first.
4. Tell the user in three lines where things stand, then continue at the first missing item. Do not redo finished cards.

## 1. Read
`docs/CURRICULUM.md` first. Then, only when the work touches them: `DESIGN.md`, `docs/CONCEPT-CARD.md`, `docs/GLOSSARY.md`, `docs/LEARNING-UX.md`, `docs/CLAIMS.md`.

## 2. Plan, then wait
Reply with a concept table and stop for the user's OK. Build nothing first.

| Page (slug) | Size (full or compact) | Widget (or none) | Claims (the "In an LLM" claim, source or "conceptual") |
|---|---|---|---|

Under the table list: the checkpoints (four or five, each a commit), the maths code and tests to write, glossary terms to add, and anything in CURRICULUM that looks wrong or missing. Say what you are unsure of.

## 3. Build
- **Maths first, tests first.** Write each piece of maths code and its test in `tests/` before the page that uses it. Every number on a page or in a widget comes from tested code; never type a result by hand.
- **One card at a time** with the `new-concept-card` skill, in this order. `--fast` fails while a skeleton is unfinished, so never have two.
  1. Once, at the start: add all the module's concepts to `data/course.json` as `planned` (the module stays `planned` too). "Concept N of M" counts them all, so list only what this module will build: "Going deeper" topics stay out until the user decides to build them. Nothing links to them yet.
  2. `node tools/page-chrome.mjs --new <concept-id>` (the module's first card also needs `--script <name>.mjs`, its script in `assets/js`).
  3. Finish the card. `node tools/page-chrome.mjs --check` lists what is left.
  4. Mark it built: `status` in `course.json`, the module's `minutes` (the sum of its built concepts), its `docs/CARD-BRIEFS.md` entry (a test wants one per built card and none for planned ones), and its row on the module overview. `--check` names every line that is out of step. For the first card, do the wiring below as well.
  5. `node tools/page-chrome.mjs --write`, `node tools/lesson-top.mjs --write`, then the per-card checks in section 4. Commit, and only then start the next card.
- Seven stages for every card, compact or full. Follow `DESIGN.md`; widgets are keyboard-operable and labelled.
- **Links point backwards only.** A card may say "builds on" an earlier concept. It never previews, names or links a later concept, and the page shows no "Up next". Its only forward action is the single primary button.
- **"In an LLM".** Every claim is from publicly documented knowledge with a source, or is labelled conceptual. No insider claims about any company's systems. Add a CLAIMS line for each in `docs/CLAIMS.md` in its format `page · claim · basis`, where the basis is a source, "conceptual", or `Test: <function>` for a computed number.
- **Questions as data (from Module 3 on).** Write each concept's Predict, Spot it and Explain it back items in `data/checks/<concept-id>.json` (prompt, type, choices or a numeric answer computed by tested code, hint, explanation) and render them with a shared script; do not hand-write them into pages. Include these files in the preservation and claims checks. At the end of the module, offer a script to convert earlier cards.
- **Glossary.** Every technical term has an entry in `data/glossary.json`, plain and mathematical definitions, with no circular definitions (a term is never defined using itself, or in a loop of two or three terms). Run the check.
- **Wiring the module in.** In the first commit, add the module's concepts (path, anchor, size, minutes, voice, objectives, takeaways, `requires`; all `planned`) and its outcomes. The rest happens once, when the first card is marked built:
  - set the module to `built` too (a built module needs a built concept, and a built concept a built module). Every outline and breadcrumb then follows from `page-chrome.mjs --write`; never edit them by hand;
  - `node tools/page-chrome.mjs --new <module-id>` writes the overview from the title, summary, outcomes and built concepts. Write its real lede; rows for later cards are added by hand (`--check` prints them);
  - on the home page turn the module's card into a link, and add its outcomes and its syllabus row (`check-course` and `page-chrome --check` name what is missing). Progress totals are derived from `course.json`; never type them;
  - Continue from the previous module's last concept now goes to this overview by itself. The tests read the course's size from `course.json`. What stays fixed on purpose: each built card's question ids go into `tests/fixtures/question-ids.json` (add, never change one), and when the module is finished add its order and its Continue link to `tests/course-flow.test.mjs`, as for Modules 2 and 3.

## 4. Checkpoints and verification
Checkpoints: the planned entries in `course.json` with the glossary terms; each finished card; module polish; the final audit. At each, commit as `Module N: <summary>` and do not push. End commit messages with the attribution lines in the session's system reminder.

| When | Run |
|---|---|
| After every change | `node tools/verify.mjs --fast` |
| Each finished card, once it is marked built | `--fast`, then the per-card commands below. Not `--changed`: `course.json` has changed, so it would run everything |
| End of the module | `node tools/verify.mjs --full --timings` once (`caffeinate -i`, on a clean tree), then `node tools/ui-verify.mjs` output reviewed by the `ui-reviewer` agent, a keyboard-only pass over popovers, sliders and collapsibles, and the `web-design-guidelines` skill on the files changed |

Per card (`<id>` is the concept id; at most two browser commands at the same time):
```
AXE_PATH=~/.dev-tools/axe/node_modules/axe-core/axe.min.js node tools/ui-verify.mjs --pages <id> --widths 375,900,1280
node tests/e2e/widgets-lazy.mjs --pages <id>     # the widget: placeholder, keyboard, no layout shift
node tests/e2e/widget-inputs.mjs --pages <id>    # its number boxes, if it has any
node tests/e2e/checks.mjs --pages <id>           # its questions from data/checks
node tests/e2e/quiz.mjs                          # Spot it order and saved answers (always every page)
```
A new or changed widget first needs `node tools/measure-widgets.mjs --write --pages <id>`. These commands do not cover other pages: if a card needed a change to a shared file (`site.css`, `shell.mjs`, `widgets.mjs`, ...), say so and let the user choose between a `--full` then and waiting for the one at the end. CI runs `--full` again on the pull request, which is opened only when no concept of the module is still planned.

Anything FAIL, or a browser step that is SKIPPED, counts as a failure. The email check may be SKIPPED while NOREPLY_EMAIL is unset; that is not a failure. If the user's prompt gives a different check plan for this session, follow the prompt. Fix each real finding and re-run; stop after two fix rounds and list what is still open. Never loosen an allow-list or a budget to make a check pass; if a check looks wrong, say so and let the user decide. If `ui-reviewer` cannot view images, say so and treat visual judgement as unverified.

Finally tick the module in `docs/CURRICULUM.md` and commit.

## 5. Definition of done
Every concept in CURRICULUM has its card with all seven stages, Real life, Spot it and In an LLM; every number comes from tested code written tests-first; CLAIMS lines exist; the glossary check passes; no concept of the module is still `planned` (never merge to `main` before that); the previous module continues into this one; the home card and totals are right; `--full` passes on a clean tree; the module is ticked and committed.

## 6. Final report
Use exactly these four headings.
- **Built:** files, concepts and widgets. For each card give its objectives, its takeaways and the new CLAIMS lines (quote them).
- **Verified:** commands run and what each showed (counts, widths, pages, timings). Say what each check does not cover.
- **Not verified:** anything skipped, not run, or outside the checks (axe-core, real devices, live site, screen readers).
- **Decisions:** choices made, anything the user must decide, conflicts between instructions.
