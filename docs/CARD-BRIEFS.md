# CARD-BRIEFS.md: one entry per card

How to read an entry.
- **Heading:** every entry starts with exactly `**Title** (concept-id). Mode X.` The id is the card's id in data/course.json. `tools/check-course.mjs` parses this pattern, fails (with the line number) on any entry that does not match it, and compares the mode with the card's `voice` in course.json.
- **Mode:** A Foundation, AB Bridge, B Build (see VOICE.md section 12).
- **Basis:** "Study" means published learner research on that topic. "Judgement" means no study found; chosen by the mode rules. Judgement entries are to be corrected by the reader test.
- **Open with:** a suggestion for stage 1, not a script.
- **Name this trip-up:** only where research documents one. Blank means find it in the reader test; do not invent one.
- **Don't lean on:** things that make the card harder, per the research.

Evidence limits: studies are mostly university students, small samples. Several were read only as abstracts (Thomas and Stewart on eigenvectors, Zazkis on summation, the APS dot-product abstract). Moore on trigonometry and the Plaxco/Wawro eigenvector papers were not read at all.

## Module 0

**Variables** (m00-variables). Mode A. Basis: study (Küchemann's letter interpretations: letters first read as objects or specific numbers, general variable much later). Open with: the labelled box that can hold different things. Trip-up: a letter is not a fixed object or an abbreviation (not "a for apple"). Don't lean on: a general-variable definition up front.

**Equations** (m00-equations). Mode A. Basis: judgement. Open with: pouring 4 litres into two glasses (already in the pilot-quality text). Trip-up: (find in reader test). Don't lean on: solving procedures before the balance idea.

**Functions** (m00-functions). Mode AB. Basis: study (Carlson and Oehrtman: students treat a function as a calculation and miss how output changes as input changes). Open with: a machine you feed numbers, then drag the input and watch the output move. Trip-up: a function is a relationship you can watch change, not only a rule you evaluate. Don't lean on: formula-only presentations.

**Slope** (m00-slope). Mode A. Basis: study (slope is held as several separate conceptions: ratio, steepness, rate). Open with: a ramp or a road. Trip-up: steepness, rise over run and rate of change are the same thing seen three ways; show them together. Don't lean on: the formula alone.

**Exponents** (m00-exponents). Mode A. Basis: study (exponential growth bias: people underestimate exponential growth; framing as doubling times reduced the bias, short graph interventions did not reliably help). Open with: doubling (a rumour, folded paper). Trip-up: growth from repeated multiplying outruns what intuition predicts. Don't lean on: growth graphs as the first picture.

**Ratios** (m00-ratios). Mode A. Basis: judgement. Open with: a recipe scaled up or down. Trip-up: (find in reader test).

**Notation** (m00-notation). Mode A. Basis: judgement. Open with: shorthand you already use (tally marks, a recipe's abbreviations). Trip-up: (find in reader test).

**Logarithms** (m00-logarithms). Mode AB. Basis: study (Kastberg: students struggle to see a logarithm as an exponent; it worked when built from exponents). Open with: the Exponents card's doubling story, asked backwards with a number already on the card that is an exact power of 2 ("how many doublings take 1 to 8?" Exactly 3), so that "a log is an exponent" stays exactly true. Trip-up: a log is an exponent, not a new kind of operation. Don't lean on: log-axis charts as the first picture (reading values off log axes was far less accurate than linear in one study: 42% vs 86%).

**Σ (sigma notation)** (m00-sigma). Mode AB. Basis: study, abstract only (Zazkis on summation notation). Open with: a receipt added line by line, then the same sum written compactly. Trip-up: (find in reader test). Don't lean on: the symbol before the receipt.

**Sine and cosine** (m00-trig). Mode AB. Basis: thin (Moore's work on trigonometry and angle measure was not read; this is mostly judgement). Open with: a point going round a circle, with its shadow on the floor and the wall. Trip-up: (find in reader test). Don't lean on: triangle-only (SOH CAH TOA) definitions as the only picture.

## Module 1

**Vectors** (m01-vectors). Mode A. Basis: judgement. Open with: a step on a map (direction and distance), then the same step as a list of two numbers. Trip-up: arrow and list are the same object seen two ways.

**Combining vectors** (m01-combine). Mode A. Basis: judgement. Open with: two walks, one after the other. Trip-up: (find in reader test).

**Matrices** (m01-matrices). Mode A. Basis: judgement. Open with: a table of numbers you already read (a spreadsheet, a timetable). Trip-up: (find in reader test).

**Matrix multiplication** (m01-matmul). Mode AB. Basis: thin (one small preliminary study on how students reason about matrix composition). Open with: two machines in a row, one feeding the next. Trip-up: (find in reader test). Don't lean on: the row-times-column rule before the idea of doing one transformation after another.

**Systems of equations** (m01-systems). Mode AB. Basis: judgement. Open with: the Equations card's two glasses, now with a second clue. Trip-up: (find in reader test).

**Span** (m01-span). Mode AB. Basis: study (Wawro et al.: students hold weak mental pictures of subspace; Dorier and Harel: formal definitions arrive as an obstacle unless concreteness and a felt need come first). Open with: "where can you get to using only these moves?" Trip-up: (find in reader test). Don't lean on: the formal definition before the reachable-places picture.

**Linear transformations** (m01-transformations). Mode AB. Basis: judgement (consistent with Harel's concreteness first, then generalising). Open with: a grid being stretched or turned. Trip-up: (find in reader test).

**Transpose, identity, inverse** (m01-transpose). Mode B. Basis: judgement. Open with: the question "how do I undo this?" and one line recalling Matrices and Matrix multiplication, each linked back (Linear transformations comes later in the course, so it cannot be recalled here). Trip-up: (find in reader test).

## Module 2

**Norms** (m02-norms). Mode AB. Basis: judgement. Open with: how long is this arrow (Pythagoras you already know), then ask which "length" suits which job. Trip-up: (find in reader test).

**Dot product** (m02-dot-product). Mode AB. Basis: study, abstract only (APS abstract: on the dot product's magnitude, students scored 28 to 59%, depending on whether it was framed in maths or physics; consistency across tasks 15 to 58%; some computed correctly yet called the result a vector). Open with: the shadow of one arrow on another. Trip-up: you can compute it correctly and still mistake it for a vector; it is a single number. Show the component formula and the shadow/cosine formula side by side and say how they connect.

**Angle and cosine** (m02-angle-cosine). Mode AB. Basis: study, same abstract (the trigonometric definition was the most common strategy, but using it did not always match a correct answer). Open with: Dot product's shadow, now used to read off an angle. Trip-up: the cosine formula is a way to read the dot product, not a separate recipe. Don't lean on: the formula before the picture.

**Projections** (m02-projections). Mode AB. Basis: judgement. Open with: the shadow, again, and what is left over. Trip-up: (find in reader test).

**Distance** (m02-distance). Mode B. Basis: judgement. Open with: the question "how far apart are these two?" and one line recalling Norms and Combining vectors (distance is the norm of the difference). Trip-up: (find in reader test).

**Orthogonality** (m02-orthogonality). Mode B. Basis: judgement. Open with: the question "when does one arrow tell you nothing about another?" and a recall of Dot product (zero dot product). Trip-up: (find in reader test).

**Why divide by √d_k** (m02-sqrt-dk). Mode B. Basis: judgement. Open with: the small mystery in the original Transformer paper, and a recall of Dot product and Orthogonality. Trip-up: (find in reader test).

## Module 3

**Determinant** (m03-determinant). Mode AB. Basis: study (Wawro et al.: students reinvented the determinant from area scaling; formula-first is the documented failure). Open with: the area of the unit square after the grid is transformed. Trip-up: (find in reader test). Don't lean on: the formula before area scaling.

**Trace** (m03-trace). Mode B. Basis: judgement. Open with: the question "is there one number that sums up a matrix?" and a recall of Matrices. Trip-up: (find in reader test).

**Eigenvalues and eigenvectors** (m03-eigenvectors). Mode AB. Basis: partial (Thomas and Stewart, abstract only; the Plaxco/Wawro eigenvector papers not read). Open with: pushing on a rubber sheet (already in the pilot). Trip-up: (find in reader test). Don't lean on: the characteristic-equation procedure before the "stays on its line" picture.

**Eigendecomposition** (m03-eigendecomposition). Mode B. Basis: judgement. Open with: the question "can I describe a matrix purely by its stretching directions?" and a recall of Eigenvectors. Trip-up: (find in reader test).

**SVD** (m03-svd). Mode AB. Basis: judgement. Open with: pressing a round lump of dough (already in the text). Trip-up: (find in reader test).

**Low-rank approximation** (m03-low-rank). Mode B. Basis: judgement. Open with: the question "how much of a big table can I throw away and keep the picture?" and a recall of SVD. Trip-up: (find in reader test).

## Module 4

**Derivatives** (m04-derivatives). Mode AB. Basis: judgement (two representations to join: the slope of a curve at a point, and a rate of change; no study was opened). Open with: the Slope card's ramp, swapped for a hill that gets steeper. Trip-up: (find in reader test); the text names two on judgement, "slope needs two points" and mixing up the height with the slope. Don't lean on: the limit formula before the settling numbers.

**Partial derivatives** (m04-partial-derivatives). Mode B. Basis: judgement (the derivative again, with the other inputs held still; no study was opened). Open with: the question “how fast, when there are two inputs?” and a recall of Functions and Derivatives. Trip-up: (find in reader test); the text names one on judgement, treating “held still” as “set to 0”. Don’t lean on: the limit formula before the two nudges.

**Chain rule** (m04-chain-rule). Mode AB. Basis: judgement (joins functions feeding functions to rates that multiply; no study was opened). Open with: the machine from Functions and graphs, three of them in a row. Trip-up: (find in reader test); the text names one on judgement, taking every slope at the original input. Don’t lean on: “the d’s cancel”.

**Gradients** (m04-gradients). Mode AB. Basis: judgement (joins a list of partial derivatives to an arrow on a map; no study was opened). Open with: the hillside from Partial derivatives and the question of which way is steepest. Trip-up: (find in reader test); the text names two on judgement, following the gradient when you want to go down, and expecting it to point at the lowest place. Don’t lean on: “gradient” as a synonym for the slope of a line.

**Backpropagation** (m04-backpropagation). Mode B. Basis: judgement (the chain rule plus reuse; no study was opened). Open with: the question “do we have to start again for every weight?” and a recall of the Chain rule and Gradients cards. Trip-up: (find in reader test); the text names two on judgement, multiplying by the weight itself and thinking that backpropagation changes the weights. Don’t lean on: matrix notation.

## Module 5

**Probability basics** (m05-probability-basics). Mode A. Basis: judgement (a first meeting with something you can hold; no study was opened). Open with: eight word cards in a bag and a bet on the next one. Trip-up: (find in reader test); the text names two on judgement, counting an overlap twice and treating every description as equally likely. Don’t lean on: set notation.

**Conditional probability** (m05-conditional-probability). Mode AB. Basis: judgement (joins counts in a table to the notation P(A | B); no study was opened). Open with: the bag from Probability basics, tipped out together with a second bag. Trip-up: (find in reader test); the text names one on judgement, swapping P(A | B) and P(B | A). Don’t lean on: the ratio formula before the shrinking table, or Bayes’ theorem.

**Categorical distributions and softmax** (m05-softmax). Mode AB. Basis: judgement (joins raw scores to probabilities; no study was opened). Open with: the bag from Probability basics written as a list, then scores with no bag behind them. Trip-up: (find in reader test); the text names one on judgement, dividing the scores by their total. Don’t lean on: the formula before the two moves.

## Module 6

**Loss** (m06-loss). Mode A. Basis: judgement (a first meeting you can see: how far each prediction misses; no study was opened). Open with: two friends’ rules for taxi fares, held against two receipts. Trip-up: (find in reader test); the text names two on judgement, letting raw misses cancel and comparing totals over different amounts of data. Don’t lean on: the Σ formula before the two scores, or a loss number without the word total or average.

**Gradient descent** (m06-gradient-descent). Mode AB. Basis: judgement (joins walking downhill in fog to the update rule; no study was opened). Open with: the bowl from Gradients, now in fog. Trip-up: (find in reader test); the text names two on judgement, taking the gradient itself as the next step and adding it when it should be subtracted. Don’t lean on: the update rule before the first step.

**Learning rate** (m06-learning-rate). Mode B. Basis: judgement (one number in a rule the learner already has; no study was opened). Open with: how large should the number in front of the slope be? Trip-up: (find in reader test); the text names one on judgement, answering a climbing loss with more steps. Don’t lean on: limits given as if they held for every curve.

## Module 7

**Surprise** (m07-surprise). Mode AB. Basis: judgement (joins the logarithm as a count to probability; no study was opened). Open with: the doublings from Logarithms, counted the other way as halvings. Trip-up: (find in reader test); the text names two on judgement, hearing “surprise” as a feeling and reading 3 bits as three times as rare as 1 bit. Don’t lean on: the formula before the halvings, or a surprise without its unit.

**Cross-entropy** (m07-cross-entropy). Mode B. Basis: judgement (an average of surprises, from pieces the reader has; no study was opened). Open with: how do you score a prediction that is a list of chances? Then a recall of Loss, Softmax and Surprise. Trip-up: (find in reader test); the text names two on judgement, putting the logarithm on the true shares and averaging the probabilities before taking the logarithm. Don’t lean on: the word entropy, which has no card, or a score without its unit.

## Module 10

**Slopes over several paths** (m10-several-paths). Mode AB. Basis: judgement (joins the chain rule, one row of steps, to a drawing that branches and meets again; no study was opened). Open with: the row of machines from the Chain rule, with one number now feeding two of them. Trip-up: (find in reader test); the text names one on judgement, stopping after the first path. Don’t lean on: the Σ formula before the two nudges.

**A neuron and a small network** (m10-network). Mode A. Basis: judgement (a first meeting with something you can see, a line that gets a bend; no study was opened). Open with: a day at a fruit stall, where you add up the takings and never go below 0. Trip-up: (find in reader test); the text names one on judgement, cutting each product at 0 before the bias is added. Don’t lean on: the matrix form before both neurons are done one at a time.

**Backpropagation through a small network** (m10-network-backprop). Mode B. Basis: judgement (backpropagation plus the path rule, nothing else new; no study was opened). Open with: how do you find ten slopes in one trip? Then a recall of Backpropagation, Slopes over several paths and A small network. Trip-up: (find in reader test); the text names one on judgement, multiplying by the weight itself where the number that went into it belongs. Don’t lean on: a general formula with several indices.

**Softmax with cross-entropy** (m10-p-minus-y). Mode AB. Basis: judgement (joins two known formulas to one short slope; no study was opened). Open with: the bars from Softmax, and the question who could say what a score should be. Trip-up: (find in reader test); the text names one on judgement, turning p − y around. Don’t lean on: the slope of softmax by itself, which is a table and is not needed here.

**Embeddings and word order** (m10-embeddings). Mode AB. Basis: judgement (joins a table you read from to a matrix product; no study was opened). Open with: the inputs 1 and 2 of the small network, and the word they stand for. Trip-up: (find in reader test); the text names one on judgement, feeding in the word’s number in the list. Don’t lean on: sines and cosines.

**Inventing attention** (m10-inventing-attention). Mode AB. Basis: judgement (joins the weighted average to a dot product that sets the weights; no study was opened). Open with: two stories that need different answers, while the network sees the same word in both. Trip-up: (find in reader test); the text names one on judgement, averaging the keys where the values belong. Don’t lean on: the matrix form, which hides who asks and who answers.

**Self-attention in full** (m10-self-attention). Mode B. Basis: judgement (the pieces of the last card written as matrices; no study was opened). Open with: what if every word looks back at once? Then a recall of Inventing attention, Matrix multiplication and Transpose. Trip-up: (find in reader test); the text names one on judgement, setting shares to 0 after the softmax. Don’t lean on: a story for the rows other than “from”.

**A tiny next-word predictor** (m10-tiny-predictor). Mode B. Basis: judgement (the parts of this module running at once; no study was opened). Open with: could a small model find such numbers by itself? Then a recall of Self-attention, Softmax with cross-entropy and Gradient descent. Trip-up: (find in reader test); the text names one on judgement, taking a loss that levels off above 0 for a model that has stopped learning. Don’t lean on: “understanding”, or the shade as the reason for an answer.

**Why stack layers?** (m10-why-stack-layers). Mode AB. Basis: judgement (joins one attention step to a second one that reads its results; no study was opened). Open with: a question where a story names several places and one look doesn’t say whose they are. Trip-up: (find in reader test); the text names one on judgement, asking for a bigger layer where a second look is missing. Don’t lean on: “cannot” for the one-layer model, or one story as evidence.

**The full picture** (m10-full-picture). Mode AB. Basis: judgement (joins the learner’s own pieces to the published plan; no study was opened). Open from the look back in the tiny predictor, then name the gap: a diagram that looks like a machine full of strange parts. Trip-up: (find in reader test); the text names one on judgement, that same diagram. Don’t lean on: jobs assigned to layers.

## Count
12 A, 28 AB, 14 B = 54 cards. A: Variables, Equations, Slope, Exponents, Ratios, Notation, Vectors, Combining vectors, Matrices, Probability basics, Loss, A neuron and a small network. B: Transpose/identity/inverse, Distance, Orthogonality, √d_k, Trace, Eigendecomposition, Low-rank, Partial derivatives, Backpropagation, Learning rate, Cross-entropy, Backpropagation through a small network, Self-attention in full, A tiny next-word predictor.

Pilot cards: Variables (A) and Eigenvalues and eigenvectors (AB) are already rewritten. Check them against their briefs before the reader test.
