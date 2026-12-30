# Ideas parked for later

Not planned work. Nothing here is committed to; it is a place to keep ideas so they are not lost. The repository is public, so keep personal details, keys and account names out of this file.

## Installable app
- **PWA first.** A web app manifest, icons, and a versioned service worker so the site installs and works offline. It reuses the static site as it is.
- **Then Capacitor** to wrap the same site for the app stores, adding native features: study reminders for concepts set to Revisit, and offline use.
- **Store costs and rules.** Apple and Google charge developer fees, and Google requires a closed test with a minimum number of testers before a new app can go to production. Check the current rules before starting.
- **Never commit signing keys,** keystores, provisioning profiles or store credentials. Keep them outside the repository.

## Sync and accounts
- Progress that follows the learner across devices needs accounts and a backend, and a privacy policy to go with them. Until then, Export and Import of the progress file is the workaround.

## Study features
- A **review mode and flashcards** built from the Predict checks.
- **Quizzes** at the end of a module, with the amber "not quite" style.
- **Spaced repetition** over the flashcards and the Revisit list.
- **Search** over concepts and the glossary.
- **Cheat sheets** per module that print well.
- A **prerequisite map** of the modules.

## Quality
- **Layout shift on a mid-page reload.** A fresh load scores close to 0, but reloading while a Spot it question is in view shifts: up to 0.558 on Trace at 375 px and 0.198 at 1280 px, and 0.12 to 0.16 on Systems at 1280 px, depending on the scroll position (measured 2026-12-23, before the Check my answer button). Every Module 3 page does it (0.15 to 0.61), because its questions load after first paint into empty slots; reserving each slot's height would be the likely fix.
- **Header jump on a slow first paint** (small fix). If the browser paints before the whole header has been parsed, `.topbar-actions` widens as its last buttons arrive and scores about 0.003. `ui-verify` counts it against its 0.1 limit. Reserving the width of the header's buttons would be the likely fix.
- **Small page-top movement on Σ notation.** A CI run on 2026-12-25 scored 0.0018 on a fresh load at 1280 px: text moved inside paragraphs at the bottom of the first screen (about 850 px down), while the paragraphs kept their place and size. The cause is not known. It is far below the 0.1 limit in `ui-verify`.
- **Outline: "Coming soon" covers a planned concept's title.** In a module that is only partly built, the outline shows planned concepts with a "Coming soon" label beside the title. A long word does not wrap, so it runs into the label. Measured on Module 4: "Backpropagation" by 67 px at 900 px, 63 px at 1100 px and 20 px at 1280 px; "Partial derivatives" and "Gradients" by 11 to 24 px at 900 and 1100 px. Left for now, because a half-built module never goes live. `ui-verify` misses it: its overlap check compares only interactive elements (these rows are plain text) and skips everything inside a sticky or fixed container, which the outline is. A fix should add a check for text running out of its box in the outline.
- **Numbers split from their units.** "5 km" or "12 min" can break at the end of a line. A no-break space between a number and its unit would keep them together (web guidelines audit, 2026-12-30).
- **Plain carets on older cards**, as part of the Module 2 and 3 voice rewrite. Some texts show `A^T`, `V^T`, `A^n` or `b^j` as typed, where the formulas show a raised T, n or j. They are on Logarithms, Exponents, Transpose and inverse, Trace, Eigendecomposition, SVD and Low-rank, in page text, worked steps, widget texts, `data/checks`, `data/course.json` and `data/glossary.json`; Softmax has them in the text shown without JavaScript. Fix the few outside Modules 2 and 3 in the same round, then add a caret rule to `tools/lib/raw-markup.mjs` (with exceptions for the hat entry and the hat drawn by KaTeX).
- Run the browser tests in **Safari (WebKit) and Firefox** engines as well as Chromium.
- **GitHub Actions** to run `tools/verify.mjs` on every push.
- **Lighthouse** runs for performance and accessibility.
- A **VoiceOver** pass, and a check on **a real phone**.
- Three **learner think-aloud sessions**, to see where real learners get stuck.
- An **expert review** of the maths and the "In an LLM" claims in Modules 0 to 2, including the items marked Verify in `docs/CLAIMS.md`.

## An experiment
- A throwaway **Lovable** experiment: import the site as a ZIP into Lovable to see what it produces. Treat the result as disposable and do not merge it.

## Publishing hygiene
- Add a **licence** for the code and for the text.
- An **About and sources** page that lists the books, papers and fonts used.
- A **privacy statement** (today progress stays in the browser; say so, and update it if that changes).
- **Commit-email cleanup:** check which email address appears in the public git history and use a no-reply address going forward.
