# CORE-PLAN.md: the core of Modules 4 to 7

Approved 2026-12-27. Work from this file when building any of these 13 cards. If the plan turns out to be wrong, stop and ask; do not quietly change it. Everything else in Modules 4 to 9 is "Going deeper (later)" in `docs/CURRICULUM.md`. Module 10 is planned separately (section 6 lists what it needs).

**Session scope.** Session 1 builds Derivatives, stops for review, then builds the rest of Module 4 and runs one `--full`. Later sessions take one module each. Never merge a module to `main` with a planned concept in it.

## 1. Rules for every card
1. Follow `docs/VOICE.md` from the first draft. Links point backwards only.
2. **Total or average.** On every Module 4 and Module 6 card, each loss or squared-miss number is labelled as a total or an average. With one data point, say the two are the same number.
3. **Predict answers.**
   - Each is a whole number or a decimal of at most 3 places, because marking uses a 1e-9 tolerance (`tests/checks.test.mjs`).
   - None appears on the page before its question. `tests/e2e/checks.mjs` scans the rendered text, every worked-example step and the widget's opening state for cards from Module 4 on. An exception needs a reason in that file.
4. **Spot it options.** The correct option must not stand out by length or wording. `tests/checks.test.mjs` checks length for cards from Module 4 on; read the wording yourself.
5. Every derivative on a page or in a widget is tested against a numerical estimate.
6. **LLM claims.** Use the wording in section 3. "Checked" means the paper was opened and the text supports that wording. A new or reworded claim starts as "Verify".

## 2. Running example
Two threads. One example cannot honestly cover both halves.

### Thread 1: fit a line (Modules 4 and 6)
The Slope card's points (0, 1) and (2, 5), whose line is y = 2x + 1. The learner starts from a wrong guess.

| Quantity | Value |
|---|---|
| Guess | w = 1, b = 1 |
| Prediction at x = 2 (target 5) | 3 |
| Miss (prediction − target), squared miss | −2, 4 |
| Slope of the squared miss in the prediction, w, b | −4, −8, −4 |
| Both points: misses | 0 and −2 |
| Both points: **total** squared miss, **average** | 4, 2 |
| Gradient of the **total** | (−8, −4), length √80 ≈ 8.94 |
| One step of size 0.05 on the **total** | (1.4, 1.2), total 4 → 1.04 |

- The first point's miss is 0 at (1, 1), so it adds nothing there and −8 and −4 carry over when the second point joins.
- One data point gives a trough, not a bowl: a whole line of perfect answers (2w + b = 5, as on the Equations card). Two points give a bowl with one lowest point, (2, 1).

### Backpropagation numbers
The known w = 1 is split into 4 × ¼, so everything after it is familiar.
- Forward: x = 2 → h = 4·2 = 8 → ŷ = ¼·8 + 1 = 3 → squared miss 4 (one data point: total and average are the same).
- Backward: ŷ −4, b −4, w₂ −32, h −1, w₁ −2.
- Cross-check with w: −8·¼ = −2 and −8·4 = −32.
- **State on the card:** each weight here has a single path to the loss; in real networks a weight can reach the loss by many paths, and their contributions are added. There is also no activation, so the two layers collapse into one.

### Thread 2: the next word (Modules 5 and 7)
Invented counts. Say so on the cards.

| | cat | dog | mat | sky | Total |
|---|---|---|---|---|---|
| after "the" | 4 | 2 | 1 | 1 | 8 |
| after "a" | 2 | 4 | 2 | 0 | 8 |

- After "the" the probabilities are ½, ¼, ⅛, ⅛. The Σ card already used ½, ¼, ⅛ as 1, 2 and 3 bits.
- The scores (ln 4, ln 2, 0, 0) give exactly these through softmax.

## 3. The cards
All full size. Every voice mode rests on judgement; no learner study was opened for this plan.

### Module 4: Vector calculus (73 min)

**Derivatives** · `m04-derivatives` · AB (joins the ramp's slope to rate of change on a curve) · 16 min
- Objectives: compute an average slope between two points; say in plain words what a limit is; find and interpret the derivative of x² at a point.
- Limits in plain words: at x = 3, steps of 1, 0.5, 0.1 and 0.01 give average slopes 7, 6.5, 6.1 and 6.01. They settle on 6. The step is never 0, because 0/0 has no answer. For |x| at 0 the two sides settle on different numbers, so there is no derivative.
- Also needed later: derivatives of a constant, a line, a multiple and a sum.
- Widget: a curve with a second point slid in until the secant becomes the tangent.
- Predict: average slope of x² from 2 to 2.5 (**4.5**). Spot: speedometer or trip average. Reveal: what 2x + h settles on.
- Needs: Slope, Functions.
- LLM: training uses the slope of the loss for each weight. Rumelhart et al. 1986, p. 534; Brown et al. 2020, Appendix B. **Checked.**

**Partial derivatives** · `m04-partial-derivatives` · B (the derivative again, other inputs held still) · 12 min
- Objectives: compute a partial derivative by holding the other input fixed; read it as the slope of a slice.
- Worked, squared miss for one data point: the slice b = 1 expands to 4w² − 16w + 16, slope −8. The slice w = 1 gives −4. No chain rule needed.
- Widget: two linked slices through (w, b).
- Predict: ∂/∂x of x² + 3xy at (2, 1) (**7**). Spot: changing one oven setting at a time. Reveal: what happens to a term without x.
- Needs: Derivatives.
- LLM: one partial derivative per weight; GPT-3 has 175 billion parameters. Rumelhart et al. 1986, p. 534; Brown et al. 2020, abstract and Table 2.1. **Checked.**

**Chain rule** · `m04-chain-rule` · AB (joins nested functions to multiplied rates) · 14 min
- Objectives: split a nested function into steps; multiply the local slopes; check the result numerically.
- Worked: 2·(−2) · 1 · 2 = −8, matching the expansion on the card before.
- Widget: computation graph, three steps.
- Predict: slope of (3x − 1)² at x = 1 (**12**). Spot: linked gears. Reveal: why rates multiply rather than add.
- Needs: Derivatives, Partial derivatives, Functions.
- LLM: a layered network is functions fed into functions, and the 1986 paper applies the chain rule to get its slopes. Rumelhart et al. 1986, p. 534, Eqs. 4 to 6. **Checked.**

**Gradients** · `m04-gradients` · AB (joins a list of partial derivatives to an arrow on a map) · 15 min
- Objectives: build the gradient from partial derivatives; explain why it points along steepest increase; find the slope in another direction with a dot product.
- **Say on the card:** one data point gives a trough, two give the bowl, so the contour map uses both points. All values are totals.
- Worked: direction (0.8, 0.6) gives −8.8. Straight downhill gives −8.94.
- Widget: contour map of the two-point bowl with a direction to turn.
- Predict: steepest slope of x² + y² at (3, 4) (**10**; the earlier draft's 5 is the target on this card). Spot: contour lines on a hiking map. Reveal: the slope along a contour.
- Needs: Partial derivatives, Dot product, Angle and cosine.
- LLM: the gradient has one entry per weight. Conceptual, from the definition.

**Backpropagation** · `m04-backpropagation` · B (the chain rule plus reuse) · 16 min
- Objectives: run the forward pass; run the backward pass; say which results are reused and why that saves work.
- Widget: the same graph, two layers, stepped forward then backward.
- Predict: slope for w₂ if w₁ = 2 and w₂ = ½ (**−16**). Spot: tracing a fault back along a production line. Reveal: why we start at the loss.
- Needs: Chain rule, Gradients.
- LLM: the backward pass finds the slopes; changing the weights is a separate step. Rumelhart et al. 1986, pp. 534–535 (Eqs. 4 to 8). **Checked.**

### Module 5: Probability (44 min)

**Probability basics** · `m05-probability-basics` · A (a first meeting you can hold: eight word cards in a bag) · 14 min
- Objectives: compute a probability from equally likely outcomes; use the "not" and "or" rules; check that a distribution sums to 1.
- Widget: a bag of eight cards; choose events and see the overlap.
- Predict: P(animal or contains a "t") (**0.875**, not 11/8). Spot: a rain forecast's complement. Reveal: why the overlap is subtracted.
- Needs: Ratios.
- LLM: a softmax converts the decoder's output to next-token probabilities. Vaswani et al. 2017, §3.4. **Checked.** That they are non-negative and sum to 1 follows from the definition.

**Conditional probability** · `m05-conditional-probability` · AB (joins counts in a table to P(A | B)) · 15 min
- Objectives: compute it by shrinking the table; tell P(A | B) from P(B | A); multiply conditionals and test independence.
- Worked: P(cat | the) = ½, P(the | cat) = ⅔, P(cat) = ⅜. P(the and cat) = ½ · ½ = ¼, not 3/16, so the two are dependent.
- Widget: the count table with a selectable row or column.
- Predict: 50 emails, 20 are spam, 12 of the spam ones contain "free"; P("free" | spam) (**0.6**; the earlier draft's ½ is in the worked example). Spot: "most accidents happen near home". Reveal: which total to divide by.
- Needs: Probability basics.
- LLM: a language model gives the probability of each token from the ones before it, within its context window. Radford et al. 2018, Eq. 1. **Checked.** The product rule itself is mathematics.

**Categorical distributions and softmax** · `m05-softmax` · AB (joins raw scores to probabilities) · 15 min
- Objectives: describe a categorical distribution; compute a softmax; explain why adding a constant changes nothing.
- Worked: (2, 1, 0, 0) → 0.610, 0.225, 0.083, 0.083. Tag: Motivated (other maps also give valid probabilities).
- Widget: four score sliders above probability bars.
- Predict: first output for (ln 3, 0) (**0.75**). Spot: which outputs are a valid distribution. Reveal: what adding 3 to every score does.
- Needs: Probability basics, Exponents, Logarithms.
- LLM: as Probability basics. Vaswani et al. 2017, §3.4. **Checked.** Include one sentence on drawing a token: the Functions card promises sampling in Module 5.

### Module 6: Continuous optimisation (39 min)

**Loss** · `m06-loss` · A (a first meeting you can see: how far each guess misses) · 12 min
- Objectives: compute squared misses, their total and their average; explain why raw misses can cancel; compare two models by loss.
- **Order:** the total first (4), then the average (2), and say plainly which one is in use at each point.
- Widget: drag the line; squares grow on the misses.
- Predict: average squared miss for misses 1 and −5 (**13**; the earlier draft's 5 is the target on this card). Spot: judging two weather apps. Reveal: why misses 2 and −2 are not "no error".
- Needs: Slope, Σ notation, Ratios.
- LLM: Radford et al. 2018, Eq. 1, **maximises a sum** of log-probabilities over tokens. Allowed wording: "Training makes the total of the log-probabilities as large as possible. Flip the sign and it is a loss to make small; divide by the number of tokens and it is an average, with the same best weights." **Checked** for the sum; the rest is arithmetic. Do not say the paper uses an average.

**Gradient descent** · `m06-gradient-descent` · AB (joins walking downhill in fog to the update rule) · 15 min
- Objectives: apply one update; explain the minus sign; say why steps shrink near the bottom.
- **Repeat on the card:** it uses the **total**, because its gradient at (1, 1) is the (−8, −4) already met. Averaging two points would halve the gradient and leave the lowest point where it is.
- Worked: total 4 → 1.04 → 0.349 → 0.175.
- Widget: the bowl map with a Step button and a trail.
- Predict: w after one step of size 0.1 from w = 3, b fixed at 1, on the total (**2.2**). Spot: tuning a shower tap. Reveal: what happens where the gradient is 0.
- Needs: Loss, Gradients.
- LLM: the original Transformer was trained with the Adam optimizer. Vaswani et al. 2017, §5.3. **Checked.** That Adam builds on this rule needs its own source: Verify.

**Learning rate** · `m06-learning-rate` · B (one number in a rule the learner already has) · 12 min
- Objectives: predict crawl, settle, bounce or blow-up; explain overshoot; choose a sensible rate from a loss curve.
- Worked, on the **total** with b fixed at 1:

| Rate | w, step by step | Behaviour |
|---|---|---|
| 0.01 | 1, 1.08, 1.15 | crawls |
| 0.1 | 1, 1.8, 1.96 | settles |
| 0.25 | 1, 3, 1 | bounces forever |
| 0.3 | 1, 3.4, 0.04 | blows up |

- Say that these limits belong to this curve only.
- Widget: steps on the slice, with a loss chart.
- Predict: w after one step of size 0.2 from w = 1 (**2.6**). Spot: over-correcting a steering wheel. Reveal: the rate that lands in one step (0.125).
- Needs: Gradient descent.
- LLM: the original Transformer raised its rate linearly for the first 4,000 steps, then lowered it in proportion to the inverse square root of the step number. Vaswani et al. 2017, §5.3, Eq. 3. **Checked.**

### Module 7: Information theory (28 min)

**Surprise** · `m07-surprise` · AB (joins logarithms to probability) · 13 min
- Objectives: compute −log p in bits and nats; explain why surprises add for independent events; explain why rarer means larger.
- Tag: Derived for the log (given a smooth rule that adds), Convention for the base.
- Widget: the −log p curve with a draggable probability.
- Predict: surprise of 1/32 in bits (**5**). Spot: which message tells you most. Reveal: the surprise of a certain event.
- Needs: Logarithms, Conditional probability.
- LLM: a token's surprise is −log of the probability the model gave it. Conceptual, a definition.

**Cross-entropy** · `m07-cross-entropy` · B (an average of surprises) · 15 min
- Objectives: compute it for one known answer; average it over tokens; compare two sets of predictions.
- Worked: true shares ½, ¼, ⅛, ⅛ cost 1.75 bits with matching predictions and 2.625 with reversed ones. The best score is not 0, because the next word really is uncertain. Equal predictions cost 2 bits.
- Widget: adjustable predictions against fixed true shares. It must not open on an average of 1.5, the Predict answer.
- Predict: average for tokens given ½, ½, ¼ and ¼ (**1.5** bits: 1, 1, 2 and 2). 1.5 must not appear above the question; no exception to the scan. Spot: a confident wrong forecast. Reveal: why only the actual token counts.
- Needs: Surprise, Softmax, Loss.
- LLM: Radford et al. 2018, Eq. 1: use the Loss card's wording (a sum, maximised). **Checked.** The original Transformer also used label smoothing of 0.1. Vaswani et al. 2017, §5.4. **Checked.**

Totals: 2 A, 7 AB, 4 B.

## 4. Sources opened (2026-12-27)
No copies are kept in the repository.

| Paper | Opened from | Read |
|---|---|---|
| Rumelhart, Hinton and Williams, 1986, "Learning representations by back-propagating errors", *Nature* 323, 533–536 | Hinton's page, cs.toronto.edu | pp. 533–535 |
| Vaswani et al., 2017, "Attention Is All You Need" | arXiv:1706.03762 | §3.4, §5.3, §5.4 |
| Radford et al., 2018, "Improving Language Understanding by Generative Pre-Training" | cdn.openai.com | §3.1, §4.1 (model specifications) |
| Brown et al., 2020, "Language Models are Few-Shot Learners" | arXiv:2005.14165 | abstract, Table 2.1, Appendix B |

Opened on 2026-12-30, for claims first written from memory:

| Source | Opened from | Read |
|---|---|---|
| Kingma and Ba, 2015, "Adam: A Method for Stochastic Optimization" | arXiv:1412.6980 | §1, §2, §2.1, Algorithm 1 |
| Vaswani et al., 2017, "Attention Is All You Need" | arXiv:1706.03762 | §5.1 |
| FIDE Rating Regulations effective from 1 March 2024 | handbook.fide.com/chapter/B022024 | 8.1, 8.3 |

## 5. Maths and tests first

| File | Functions |
|---|---|
| `calculus-math.mjs` | `secantSlope`, `numericalDerivative`, `numericalGradient`, `polyDerivative`, `squaredMiss`, `lineLoss`, `lineLossGrad`, `chainSlopes`, `directionalSlope`, `forwardBackward` |
| `probability-math.mjs` | `eventProbability`, `unionProbability`, `conditional`, `joint`, `isIndependent`, `softmax`, `isDistribution` |
| `optimisation-math.mjs` | `meanSquaredLoss`, `descentStep`, `descentPath`, `rateBehaviour` |
| `information-math.mjs` | `surprise`, `crossEntropy`, `averageSurprise` |

- Compare each derivative with (f(x + h) − f(x − h)) / 2h at many seeded points, including every backpropagation slope. The corner of |x| gets a one-sided test. A deliberately wrong derivative must fail.
- Softmax: sums, shift invariance and very large scores.
- Write each function with the first card that uses it.

**Shared drawings**, in `assets/js/calculus-shared.mjs` (`widgets.mjs` stays untouched):

| Drawing | Used by |
|---|---|
| Curve with tangent | Derivatives, Partial derivatives, Learning rate, Surprise |
| Computation graph | Chain rule, Backpropagation, capstone network |
| Bowl contour map | Gradients, Gradient descent |
| Probability bars | Softmax, Cross-entropy, capstone predictor |

## 6. What Module 10 needs that these cards do not cover
**Order:** the several-paths card comes first in Module 10. Without it p − y cannot be derived.

| Gap | Needed for | Where |
|---|---|---|
| Adding slopes over several paths | softmax with cross-entropy, any real network, attention | its own short card, first in Module 10 |
| Slopes of eˣ and ln x | softmax with cross-entropy (p − y) | that card, checked numerically |
| Activations and their slopes | small network | neuron card |
| Gradients for whole weight matrices | small network, predictor | network card |
| Random starts, small batches | predictor | predictor card |
| Table lookup as one-hot × matrix | embeddings | embeddings card |
| Weighted averages of vectors, masking, word order | self-attention | attention card |
| Held-out data and overfitting | an honest predictor demo | a paragraph on the predictor card |

## 7. Changes outside the cards
- **When each module is built:** trim its summary in `course.json` and on the home page to what it really covers (Module 5 promises Bayes, Module 6 momentum and Adam, Module 7 entropy and KL).
- **Module 4:** also needs Module 2 as a prerequisite (`m02`), for Gradients.
- **When Module 7 is finished:** on the home page Modules 8 and 9 change from "Coming soon" to "Going deeper (later)". In the same commit, fix Module 10's `prerequisites` in `course.json`, which point to `m09`: they become `m02`, `m04`, `m05`, `m06` and `m07`.
- **Glossary, Module 4:** derivative, limit, secant line, tangent line, partial derivative, chain rule, gradient, contour line, computation graph, forward pass, backward pass, backpropagation. "Gradient (of a line)" is already an alias of slope; tell the two apart on the Gradients card.
