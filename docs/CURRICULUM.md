# Curriculum

Order follows *Mathematics for Machine Learning* (MML), with extra modules where MML has no coverage (marked **outside MML**). Tick a module only when it meets the definition of done in `CLAUDE.md`.

Card sizes: **F** = full interactive card, **C** = compact card (mini diagram, same seven stages, shorter).

## Page structure
One page per concept (`modules/NN-slug/<concept-slug>/`) and one overview per module (`modules/NN-slug/`), since Session S1. New concepts get their own page and a `path` in `data/course.json`; the overview lists only built concepts. See `docs/LEARNING-UX.md` section 2a.

## Build phases
- **Phase 1:** design system, site shell, glossary engine, Module 0 (vertical slice for UX review).
- **Phase 2:** Modules 1 to 3, then the core path of Modules 4 to 7 (`docs/CORE-PLAN.md`).
- **Phase 3:** Module 10, the capstone.
- **Later (if usage allows):** the "Going deeper" topics of Modules 4 to 9.

---

## [x] Module 0: Foundations (high-school refresher). MML Ch 1 (motivation)
_Retrofitted to the course shell and lesson template (LEARNING-UX Session A). Since Session S1 each concept is its own page (`modules/00-foundations/<slug>/`) and `modules/00-foundations/` is the overview. All ten cards built and verified. Claims are logged in `docs/CLAIMS.md`; items marked Verify there need a source check before publishing._
- Variables and expressions (C)
- **Equations, e.g. x + y = 4** (F): a rule linking quantities, not an instruction; one equation with two unknowns gives a line of solutions; two equations pin down a point. Real life: a fixed total split two ways (time, volume, mass conservation).
  *In an LLM:* next-token probabilities satisfy p₁ + … + p_V = 1 over the vocabulary; prompt tokens + output tokens must fit within the context window; a neuron's w·x + b = 0 is a line (or plane) through the data.
- Functions and graphs (F)
- Slope and linear functions, y = mx + b (F). *LLM:* a neuron is a weighted sum plus a bias.
- Exponents, growth and decay (F)
- **Logarithms** (F): a log counts steps (how many times you multiply by the base to get from 1 to the number); log(ab) = log a + log b; squeezes huge ranges. Spot it: decibels, pH, earthquake magnitude, octaves, bits. *LLM:* log-probabilities, bits per token, perplexity = exp(cross-entropy in nats).
- Σ notation (F). *LLM:* dot products and loss sums.
- Ratios, percentages, averages (C)
- Sine and cosine basics (C), needed for the dot-product angle
- Reading mathematical notation: subscripts, hats, ∈, ∀, vectors in bold (C)

## [x] Module 1: Linear algebra. MML Ch 2
_All eight concepts built, one page each under `modules/01-linear-algebra/` (which is the overview), on the full lesson template. Part 2 (transpose-inverse, systems, span-rank, transformations) was added in the one-concept-per-page structure; no card previews or links to a later concept, and the Systems card links back to Module 0's Equations and the Transformations card links back to Matrices. Claims are in `docs/CLAIMS.md`._
- Vectors as arrows and as lists (F). *LLM:* an embedding is a vector (the original Transformer base model uses d_model = 512).
- Vector addition, scaling, linear combinations (F)
- Matrices as tables and as machines (F). *LLM:* weights are matrices.
- Matrix-vector and matrix-matrix multiplication (F). *LLM:* most of a transformer's computation is matrix multiplication (Q, K, V projections, feed-forward layers); GPUs are built for it.
- Transpose, identity, inverse (C)
- Systems of linear equations (F), linking back to x + y = 4 (a relative link to `modules/00-foundations/equations/` from the card). Built.
- Span, linear independence, basis, rank (C)
- Linear transformations: rotate, scale, shear, project (F). Built; links back to Matrices. The earlier plain-text forward pointers were removed rather than turned into links, since a card must not point at a later one.

## [x] Module 2: Analytic geometry. MML Ch 3
_All seven concepts built, one page each under `modules/02-analytic-geometry/` (the overview). Cards link backward only; the checks now fail on a forward link. Claims are in `docs/CLAIMS.md`._
- Norms: L1 and L2 (F). *LLM:* weight decay penalises the L2 norm.
- Distance (C)
- **Dot product** (F): how much of one arrow lies along another (shadow); zero when perpendicular; scales with length. Spot it: work done by a force along a path, light on a tilted surface. *LLM:* attention scores are dot products of query and key vectors.
- Angle and cosine similarity (F). *LLM:* embedding similarity search.
- Orthogonality (C)
- Projections (F)
- **Why divide by √d_k** (C, "How to arrive" = Derived): dot products of d-dimensional vectors with independent, zero-mean, unit-variance components have variance d, so scaling by √d keeps them stable before the softmax.

## [x] Module 3: Matrix decompositions. MML Ch 4
_All six concepts built, one page each under `modules/03-matrix-decompositions/` (the overview). Cards link backward only, so no card names or previews a later topic. The Predict, Spot it, reveal and Explain-it-back items are data in `data/checks/<concept-id>.json`, drawn by `assets/js/checks.mjs` (the first module to use them). Claims are in `docs/CLAIMS.md`._
- Determinant as area scaling (C), with orientation and the zero case. *LLM:* conceptual only (a determinant needs a square matrix; the learned projections are not square).
- Trace (C): sum of the diagonal, tr(AB) = tr(BA), tr(AᵀA) = sum of squared entries. No eigenvalue mention on this card.
- Eigenvalues and eigenvectors (F): directions a transformation only stretches; every 2×2 case (two, repeated and defective, none). Real life: vibration modes, principal axes, PageRank. *LLM:* nothing specific to claim.
- Eigendecomposition (C): A = PDP⁻¹, A^n = PD^nP⁻¹, symmetric A = QΛQᵀ.
- **SVD** (F): any matrix is rotate, stretch, rotate; singular values, rank tolerance, non-uniqueness. *LLM:* nothing specific to claim.
- Low-rank approximation (F): Eckart–Young, storage k(m + n + 1). *LLM:* LoRA (Hu et al., 2021), related to low-rank approximation but it does not compute an SVD.

## Core path, Modules 4 to 7
Thirteen concepts, planned in `docs/CORE-PLAN.md` (examples, questions, sources). Everything else in Modules 4 to 9 is under "Going deeper (later)" below and stays out of `course.json` until we decide to build it.

## [x] Module 4: Vector calculus. MML Ch 5
_All five core concepts built, one page each under `modules/04-vector-calculus/` (the overview), following `docs/CORE-PLAN.md`. Partial derivatives to Backpropagation share the fit-a-line example; every loss number is labelled as a total or an average. Drawings shared with later modules are in `assets/js/calculus-shared.mjs`. Claims are in `docs/CLAIMS.md`._
- Derivatives as slope and rate of change (F), with limits explained in plain words
- Partial derivatives (F)
- **Chain rule** (F)
- **Gradients** (F): direction of steepest increase
- Backpropagation (F): a small computation graph with every number computed by tested code

## [x] Module 5: Probability and distributions. MML Ch 6
_All three core concepts built, one page each under `modules/05-probability/` (the overview), following `docs/CORE-PLAN.md`. One set of invented next-word counts runs through them, and each card says that it is invented. The probability bars drawing is in `assets/js/calculus-shared.mjs`. Claims are in `docs/CLAIMS.md`._
- Probability basics, events, rules (F)
- Conditional probability and independence (F)
- Categorical distributions and softmax (F)

## [x] Module 6: Continuous optimization. MML Ch 7
_All three core concepts built, one page each under `modules/06-optimisation/` (the overview), following `docs/CORE-PLAN.md`. Loss gives the total first and then the average; Gradient descent and Learning rate use the total, on the line and points from Module 4. The contour map and the curve with its tangent are shared drawings in `assets/js/calculus-shared.mjs`. Claims are in `docs/CLAIMS.md`._
- Loss (F)
- **Gradient descent** (F): walking downhill in fog by feeling the slope
- Learning rate (F): too high overshoots, too low crawls

## [x] Module 7: Information theory. **Outside MML**
_Both core concepts built, one page each under `modules/07-information-theory/` (the overview), following `docs/CORE-PLAN.md`. The invented next-word counts from Module 5 run through both, and every surprise is given in bits or in nats. With this module the core path of Modules 4 to 7 is complete. Claims are in `docs/CLAIMS.md`._
- Information as surprise, −log p (F): why a log is forced (rarer = more informative; independent events add)
- **Cross-entropy** (F)

## Going deeper (later): the rest of Modules 4 to 9
Not scheduled.

### Module 4. MML Ch 5
- Jacobians (C). Hessians (C): curvature. *LLM:* second-order information is rarely used at LLM scale because it is expensive.
- Taylor approximation (F): why a gradient step works locally.
- Automatic differentiation in general, beyond the Backpropagation card

### Module 5. MML Ch 6
- **Bayes' theorem** (F), with natural frequencies. *LLM:* a language model is not literally Bayesian. It outputs P(next token | previous tokens), and the chain rule of probability gives P(sequence) = ∏ P(tokenₜ | earlier tokens).
- Random variables (F); discrete vs continuous, PMF, PDF, CDF (C)
- Expectation and variance (F)
- Other common distributions: Bernoulli, Gaussian (F)
- Covariance and correlation (F)
- Sampling and estimation (F). *LLM:* temperature and top-p sampling draw from the next-token distribution.

### Module 6. MML Ch 7
- Stochastic gradient descent and mini-batches (F)
- Momentum (F)
- Adam (F, **outside MML**). *LLM:* Adam-family optimisers are widely used to train transformers.
- Convex vs non-convex, saddle points (C)
- Constrained optimisation and Lagrange multipliers (C)
- Learning-rate schedules and warmup (C). *LLM:* the original Transformer paper used a warmup schedule.

### Module 7. Outside MML
- Entropy (F). *LLM:* temperature changes the entropy of the output distribution.
- KL divergence (F). Relation: H(p, q) = H(p) + KL(p‖q).
- Mutual information (C). Information gain (F), used in decision trees.
- Coding and Huffman codes (C). *LLM:* bits per token and perplexity.

### Module 8: When models meet data. MML Ch 8
- Models as functions with parameters (F); the "From Math to ML" map (F)
- Empirical risk and loss (F)
- **Maximum likelihood** (F). *LLM:* minimising cross-entropy on next-token prediction is maximum likelihood.
- MAP and priors (C): L2 regularisation as a Gaussian prior
- Overfitting and underfitting (F); regularisation (F)
- Train, validation, test; cross-validation (F). *LLM:* validation loss.
- Bias and variance (C)

### Module 9: Models. MML Ch 9 to 12, plus extras
- Linear regression (F), MML Ch 9: least squares equals maximum likelihood under Gaussian noise
- PCA (F), MML Ch 10: variance maximisation equals low-rank approximation (SVD)
- Gaussian mixture models and EM (F), MML Ch 11
- Support vector machines (C), MML Ch 12
- Logistic regression and classification (F, **outside MML**), decision trees (F, **outside MML**), k-means (C, **outside MML**)
- *LLM:* a mixture of experts is a different mechanism; do not conflate it with a GMM.

## [ ] Module 10: Capstone. **Outside MML**
_Core. Planned in `docs/CAPSTONE-PLAN.md` (ten lessons, their order, the live demo and its honesty rules), approved 2026-12-31._
- Slopes over several paths (F): when a number reaches the loss by more than one route, add the contributions
- A neuron and a small network, with activations (F)
- Backpropagation through a small network (F)
- Softmax with cross-entropy (F): the slopes of eˣ and ln x, and why the slope is p − y
- Embeddings and word order (C): a lookup table, plus positions
- Inventing attention (F): each idea fixes a problem in the one before; a teaching reconstruction, not history
- Self-attention in full (F): softmax(QKᵀ/√d_k)V with small numbers
- A tiny next-word predictor (F), trained live, with and without attention. Label it clearly: a small demo, not a transformer.
- Why stack layers? (C): a second look that uses what the first one found, tested on bAbI questions
- The full picture (C): the decoder-only stack from public knowledge only
