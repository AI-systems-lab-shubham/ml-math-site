---
name: new-concept-card
description: Write one concept card (full or compact) for a module page, following the seven-stage template in docs/CONCEPT-CARD.md. Use when adding or rewriting a single concept inside a module session.
---

# New concept card

Read `docs/CONCEPT-CARD.md` (template and skeleton) and `docs/GLOSSARY.md` before writing. Use `DESIGN.md` for components. Start from meaning and a real or physical picture; never open with a bare formula. Nothing is too simple to explain.

## Steps
1. **Confirm the concept** in `docs/CURRICULUM.md` and `data/course.json` (id, anchor, size full or compact, minutes). The article id is the course.json `anchor` (for example `concept-vectors`). For a new card, the entry is in `course.json` as `planned`; then `node tools/page-chrome.mjs --new <concept-id>` writes the page: head, header, outline, breadcrumb, lesson top, seven empty stages and the question slots. It never overwrites a page. A module's first card also needs `--script <name>.mjs`. Finish one skeleton before making the next.
2. **Maths code and tests first.** Any number shown (worked example, widget output, stepper) is computed by code in `assets/js/*-math.mjs` and covered by `tests/`. No hand-typed results.
3. **Write the article** inside the skeleton (do not copy another page). Fill in the `<head>` description and the one-line summary, and delete each `todo:` comment and any question slot the card does not use. `node tools/page-chrome.mjs --check` lists what is left. It has exactly these sections, in this order, using `data-stage`:
   `meaning`, `picture`, `real-life`, `worked-example`, `why-when`, `how-to-arrive`, `in-an-llm`.
   Heading levels: the card title is the page's only `h1`; each stage opens with `<h2 class="stage-heading">`; sub-parts inside a stage are `h3`. Never skip a level (see `docs/CONCEPT-CARD.md`).
   - `real-life`: three to five everyday scenarios, a recognition rule, and a `.spot-it` exercise.
   - `picture`: a widget with the drawing on top and controls below (see DESIGN.md); keyboard-operable and labelled; describe the diagram in text or `aria-label`.
   - `how-to-arrive`: a guided "reinvent it" sequence with predict-then-reveal, tagged with one `.badge`: Derived, Motivated, Convention or Design choice.
   - `in-an-llm`: state the link precisely from publicly documented work and say what is simplified. If the link is only conceptual, say so. Never claim insider knowledge of any company's systems.
   - Full cards end with a `details.teach-it` panel; every card ends with a `<footer>` citing MML chapter numbers (no copied text or figures).
4. **Glossary.** Mark every technical term and symbol with `data-term` / `data-sym`; add missing entries to `data/glossary.json` (plain-language and mathematical definitions).
5. **Course data.** Set the concept's status in `data/course.json` to built only when the card is complete. Each card has 2 to 3 objectives and 3 to 4 takeaways (`check-course` checks the objectives; `e2e-lesson-nav` checks both, so run `node tools/verify.mjs --only e2e-lesson-nav` after changing either list). Each card also needs a voice mode (`voice`: A, AB or B in `data/course.json`; choose it with `docs/VOICE.md` section 12) and an entry in `docs/CARD-BRIEFS.md` headed `**Title** (concept-id). Mode X.`; `check-course` fails if either is missing or they disagree.
   Then run `node tools/page-chrome.mjs --write`: it brings the header, the outline and the breadcrumb on every page up to date (blocks between `chrome-*` comments; never edit them by hand). Its `--check`, in `--fast`, also names an overview row or a "Concept N of M" that is out of step; edit those by hand.
   Then run `node tools/lesson-top.mjs --write`: it writes the meta line (time and "Before this" links) and the objectives box into the card's `<header>` from `data/course.json`. Never write or edit that block by hand, and run it again after changing the minutes, `requires`, objectives or a title (`--check` runs in `verify --fast`).
6. **Check the card**, not the whole site: `node --test tests/*.test.mjs`, `node tools/check-glossary.mjs`, `node tools/check-claims.mjs`, then `node tools/ui-verify.mjs --pages <module id> --checks structure,glossary-ids,hscroll,overlap`. Fix and re-run. The full verify belongs to the end of the module session.

## Do not
- Skip a stage, or merge two stages into one.
- Use red for wrong answers (amber "not quite").
- Autoplay anything; one animation at a time; respect reduced motion.
