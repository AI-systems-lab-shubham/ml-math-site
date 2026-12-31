# CAPSTONE-PLAN.md: Module 10

Approved 2026-12-31, with the changes below worked in. Work from this file; if it turns out to be wrong, stop and ask.

Status words: **Measured** = run for this plan with the trial's code. **Computed** = worked out by a scratch script, to be rebuilt with tests. **To repeat** = known only from the trial README.

## 1. What changed since the trial
| Trial README | Measured now | Consequence |
|---|---|---|
| Attention, rate 0.02: 10 of 10 starts at 100% | Starts 1 to 10: 9 solved it. Start 6 stayed at 12 of 60 places | Never write "10 of 10" |
| (not tried) | Query matrix started at a tenth of its size: 29 of 30 starts (1 to 30) got at least 59 of 60 on both questions. Start 18 got 45 and 6 | Not enough by itself: see the reviewer's runs below |
| Whole story, no attention: 93% and 91%, 3 starts | 88% and 87%, 10 starts (22,045 numbers, tanh, 800 steps) | Use the 10-start figures |
| Last 3 words: about 20% | 20% and 18%, 10 starts. With ReLU: 20% and 14% | Same conclusion |

- Lowering the rate during training did not rescue start 6. Rate 0.01 with small queries and positions left one of 10 starts unsolved.
- Small queries make every early share nearly equal. Training then begins as the plain average of lesson 6, step 3.
- ReLU did as well as tanh in both no-attention models, so the demo uses the activation taught in lesson 2.
- Numerical gradient check of the trial code: worst relative error 6.3e-7 (attention) and 1.8e-6 (last 3 words).

**A reviewer's runs of the trial code on a Linux machine** (starts 1 to 20, 1,600 steps, a pass is at least 59 of 60 on both questions):

| Setting | Passed |
|---|---|
| Original | 16 of 20 |
| Query matrix at a tenth | 15 of 20 |
| Query matrix at a tenth, falling rate (0.02 for steps 1 to 800, then a straight line down to 0.001 at step 1,600) | 18 of 20 |

All 18 had passed by step 1,000; starts 6 and 18 failed. Gradient clipping at 1 did not help. On our machine start 6 passed with small queries, so **the same start can pass on one machine and fail on another**.

**Choosing the setting, with our own tested code:**
1. Compare settings on starts 1 to 30, including the falling rate, and a shorter run with the fall scaled to fit.
2. Fix one setting. Only then run fresh starts 31 to 60, once.
3. The page uses only the fresh figure, and says that it comes from our test machine.

## 2. The running example
One small network, one question: "tom went to **school** with a **blue** cup ... tom came back **from** ___". It chooses between school and town. All starting numbers are invented, and the cards say so.

**The network (lessons 1 to 5).** Input x = (1, 2).

| Step | Rule | Values |
|---|---|---|
| Weighted sums | z₁ = x₁ + x₂ − 1, z₂ = 2x₁ − ½x₂ | 2, 1 |
| ReLU | h = max(0, z) | 2, 1 |
| Scores | school = h₁ − h₂, town = ½h₁ + h₂ | 1, 2 |
| Softmax | | school 0.269, town 0.731 |

**Lessons 1 and 3: squared misses.** Targets are 3 for school and 0 for town. The total is 4 + 4 = 8 (one story, so say "total" throughout).

| Slope of the total for | Value |
|---|---|
| The two scores | −4, 4 |
| h₁ (two paths) | −4 × 1 + 4 × ½ = **−2** |
| h₂ (two paths) | −4 × (−1) + 4 × 1 = **8** |
| Score weights | −8, −4 (school); 8, 4 (town) |
| First-layer weights | −2, −4; 8, 16 |
| Biases | −2, 8 |
| Input x (two paths each) | 14, −6 |

- Check without the path rule: with h₂ = 1, the total is (h₁ − 4)² + (½h₁ + 1)², whose slope at 2 is −4 + 2 = −2.
- One step of size 0.05 on all ten weights and biases: 8 → 0.477. Size 0.1 overshoots: 8 → 8.539.

**Lesson 4: the real loss.** Nobody can say why a score should be 3, so the targets go and cross-entropy comes in. The answer is school.

| Quantity | Value |
|---|---|
| Loss | 1.313 nats = 1.895 bits |
| p − y | −0.731, 0.731 |
| Slopes for h₁, h₂ | −0.366, 1.462 |
| One step of size 0.05 | loss 1.313 → 0.562 nats, school 0.269 → 0.570 |

**Lesson 5: where (1, 2) comes from.** The row for "from" is (1, 1). The numbers for position 4 are (0, 1). Their sum is (1, 2). The other rows and places were chosen while building, so that row + place gives the vectors of the next table: tom (−½, 0), school (2, 0), town (1½, −1), blue (−½, 1); places 1 to 3 are (0, −1), (−1, 0), (1, 0).

**Lessons 6 and 7: attention.** The story is shortened to four words: tom, school, blue, from. A second story has town instead of school.

| Word (with its position) | x | Key | Value |
|---|---|---|---|
| tom | −½, −1 | 0, −2 | 1, −1 |
| school | 1, 0 | 2, 0 | 0, 2 |
| town | ½, −1 | 2, −2 | 1, 1 |
| blue | ½, 1 | 0, 2 | −1, 1 |
| from | 1, 2 | 0, 4 | −2, 2 |

Query matrix [2 0; 2 −1], key matrix [2 −1; 0 2], value matrix [0 −1; 2 0]. The query of "from" is (2, 0).

| Idea tried | Shares: tom, place, blue | School story: chance of school | Town story: chance of town |
|---|---|---|---|
| Sees only "from" | none | 0.269 | 0.731 (same guess both times) |
| Plain average | ⅓, ⅓, ⅓ | 0.500 | 0.841 |
| Fixed 5%, 90%, 5% | as named | 0.846 | 0.943 |
| Same fixed weights, place moved to slot 3 | blue gets 90% | 0.741 | **0.259** (wrong) |
| Scores 0, 4, 0, not divided | 0.018, 0.965, 0.018 | 0.869 | 0.949 |
| Divided by √2 | 0.053, 0.894, 0.053 | 0.843 | 0.942 |
| Same, place moved | 0.894 follows the place | 0.843 | 0.942 |

- The average gets the town story right. The card says so: it fails on school (a coin toss), and each extra word shrinks the place's share.
- Dividing by √2 **lowers** the right answer here, from 0.869 to 0.843 (school) and from 0.949 to 0.942 (town). Lesson 6 says so openly.
- Lesson 7 lets "from" also look at itself, as causal self-attention does: shares 0.050, 0.849, 0.050, 0.050. The mix is (−0.100, 1.799). Added to (1, 2) it gives (0.900, 3.799), and the **unchanged network** says school 0.864. In the town story it says town 0.900.
- Only the query of "from" was designed. The other rows of the table are arithmetic without a story, and the card says so.
- Simplification to state: moving a word would also change its position numbers. Lesson 6 keeps them fixed to show one effect at a time.

## 3. The lessons
Order as requested. I found no better one: 1 is needed for 4, and 5 for 6. All voice modes rest on judgement. About 144 minutes in total, first guess.

"Checked" = the paper's text supports this wording. Vaswani = Vaswani et al. 2017; Bahdanau = Bahdanau et al. 2014.

### 1. Slopes over several paths · `m10-several-paths` · AB · full · 12 min
- **Mode:** joins the chain rule (one path) to a graph that branches.
- **Objectives:** find every path from a number to the loss; multiply along each path and add the results; check the sum with a small nudge.
- **Worked:** h₁ above, −4 + 2 = −2; then h₂, 4 + 4 = 8, where the paths help each other.
- **Widget:** branching computation graph. Light up one path at a time, then nudge h₁ and compare.
- **Predict:** x = 2 feeds a = 2x and b = x + 1, loss a² + b²; the slope for x (**22**). **Spot:** a price rise that reaches your budget by two routes. **Reveal:** why add and not multiply.
- **Needs:** Chain rule, Backpropagation. **Tag:** Derived.
- **LLM:** a weight in a deep network reaches the loss along many paths. Conceptual, from the structure.

### 2. A neuron and a small network · `m10-network` · A · full · 16 min
- **Mode:** a first meeting with something you can see: a line that gets a bend.
- **Objectives:** compute a neuron's output; explain why layers need an activation; run a small network forwards.
- **Worked:** the network table in section 2. Also ReLU's slope: 1 when on, 0 when off, and a stated choice at exactly 0.
- **Widget:** two neurons with adjustable weights, the bent output, and an activation switch. With it off, the two layers collapse into one line.
- **Predict:** w = (2, −1), b = 1.5, x = (4, 2), after ReLU (**7.5**). **Spot:** a heater that starts below a set temperature. **Reveal:** what an off neuron passes on.
- **Needs:** Slope, Functions, Matrix multiplication, Linear transformations. **Tag:** Motivated.
- **LLM:** the feed-forward layer is max(0, xW₁ + b₁)W₂ + b₂. Vaswani §3.3, Eq. 2. **Checked.**

### 3. Backpropagation through a small network · `m10-network-backprop` · B · full · 16 min
- **Mode:** backpropagation plus lesson 1, nothing else new.
- **Objectives:** run the backward pass through two layers; collect a layer's slopes in a table shaped like its weights; say what an off neuron does to the slopes.
- **Worked:** the slope table in section 2, then one step 8 → 0.477.
- **Widget:** the network graph, stepped forwards then backwards, with a weight table that fills in.
- **Predict:** town's target becomes 0.5; the slope for the weight from x₂ to z₁ (**−5**). **Spot:** two teams sharing one supplier. **Reveal:** why an off neuron's weights get slope 0.
- **Needs:** Several paths, A small network, Gradient descent. **Tag:** Derived.
- **LLM:** Rumelhart et al. 1986, pp. 534–535, with the wording already checked in Module 4.

### 4. Softmax with cross-entropy · `m10-p-minus-y` · AB · full · 16 min
- **Mode:** joins two known formulas to one very short slope.
- **Objectives:** give the slopes of eˣ and ln x; derive p − y; read it as "too much" or "too little" for each option.
- **Worked:** loss = −(right score) + ln(sum of e to each score). The right score has **two paths**: −1 directly, and p through the sum. Every other score has one path, p. This is lesson 1 at work.
- **Widget:** score sliders with arrows showing p − y under the probability bars.
- **Predict:** p = 0.1, 0.65, 0.25, third option correct; the slope for its score (**−0.75**). **Spot:** which score gets pushed hardest. **Reveal:** why the slopes add up to 0.
- **Needs:** Several paths, Softmax, Cross-entropy, Derivatives. **Tag:** Derived.
- **Units:** p − y holds in nats. In bits, divide by ln 2.
- **LLM:** training to raise the log-probability of the actual next token. Radford et al. 2018, Eq. 1, wording already checked.

### 5. Embeddings and word order · `m10-embeddings` · AB · compact · 12 min
- **Mode:** joins a table you look things up in to a matrix multiplication.
- **Objectives:** look up a word's row; show that it equals one-hot × matrix; explain why position numbers are added, and when they help.
- **Worked:** "from" gives (1, 1), plus (0, 1) gives (1, 2). One step of size 0.05 moves the row by 0.05 × its slope from lesson 4 (2.559, −1.097).
- **Widget:** pick a word and a place in the sentence, and watch the row and the sum.
- **Predict:** 30 words, 8 numbers each: numbers in the table (**240**). **Spot:** coat-check tickets. **Reveal:** what is lost if two words swap places. Adding place numbers does not repair a plain sum (corrected 2026-12-31): they help only when each word plus its place goes through a step that is not just adding, such as a bend or attention.
- **Needs:** Matrices, Matrix multiplication, A small network. **Tag:** one-hot Derived; adding positions a Design choice.
- **LLM:** learned embeddings, §3.4; "inject some information about the relative or absolute position", and learned positions gave "nearly identical results", §3.5. Vaswani. **Checked.**

### 6. Inventing attention · `m10-inventing-attention` · AB · full · 22 min
- **Mode:** joins the weighted average to a dot product that chooses the weights. Told as a rediscovery.
- **Objectives:** say what each simpler idea gets wrong; explain query, key and value by the job each does; compute shares from scores.
- **Worked:** the ideas table in section 2, in the 11 README steps.
- **Widget:** a workbench with three test stories (school, town, place moved). Choose an idea, predict, run it, see which stories fail. The next idea opens after a try, and "show all" skips the wait.
- **The √d step.** Say openly that the right answer drops from 0.869 to 0.843 in our example. The benefit is in training: less extreme shares leave larger slopes, and it matters more as d grows, because the scores then grow too. The numbers: the slope of the place's share, for the number that goes into softmax, is 0.034 undivided and 0.095 divided. Measured from the score before dividing, the second is 0.067, which is still about twice as large.
- **Predict:** scaled scores ln 6, 0, 0; the first share (**0.75**). **Spot:** searching a library by subject, then reading the book. **Reveal:** why the value is not the key.
- **Needs:** Embeddings, Dot product, Why divide by √d_k, Softmax, Ratios. **Tag:** Motivated, not Derived: other scoring rules work.
- **LLM and history** (stated as a teaching reconstruction):
  - Bahdanau used a softmax-weighted sum of annotations for translation, inside a recurrent network, and calls it "a mechanism of attention". §3.1, Eqs. 5 and 6. **Checked.**
  - Their score came from a small jointly trained network, not a dot product. §3.1, Appendix A.1.2. **Checked.**
  - Dividing by √d: Vaswani "suspect" that large dot products push softmax to very small gradients. §3.2.1. **Checked**; keep the word "suspect".
  - Self-attention was in use before 2017. Vaswani §2. **Checked.** Never write that they invented it.

### 7. Self-attention in full · `m10-self-attention` · B · full · 18 min
- **Mode:** the pieces of lesson 6 written as matrices.
- **Objectives:** compute queries, keys and values from x; fill in a masked table of shares; follow one word's result into the network.
- **Worked:** all four words, section 2, ending at school 0.864.
- **Widget:** the table of shares. Choose a row to see its scores, shares, values and mix; switch the mask.
- **Predict:** d = 4, q = (1, 2, 0, 1), k = (3, 2, 5, 0); the scaled score (**3.5**). **Spot:** a meeting where you may only quote earlier speakers. **Reveal:** why the first word's share is always 1.
- **Needs:** Inventing attention, Matrix multiplication, Transpose. **Tag:** Convention for the layout.
- **LLM:** Vaswani Eq. 1; masking by setting illegal scores to −∞ before the softmax, §3.2.3. **Checked.**

### 8. A tiny next-word predictor · `m10-tiny-predictor` · B · full · 20 min
- **Mode:** everything so far, running at once.
- **Objectives:** read two falling loss curves; compare models on stories they never saw; trace one real prediction down to its numbers.
- **Worked:** one real query from the stored trained model, with every number from its file.
- **Widget:** the demo, section 5.
- **Adam, briefly:** it keeps a running average of each weight's slopes and of their squares, and sizes each weight's step from the two. In the trial, plain gradient descent at rate 1 averaged 87% and 60% over 4 starts (**to repeat over 10**). The claim is limited to this model, these steps and the rates we tried.
- **Also here:** batches, random starts, held-out stories, and overfitting in one paragraph.
- **Predict:** batches of 16 from 400 stories: steps to draw 400 stories (**25**). **Spot:** marking a pupil on the practice questions. **Reveal:** why a right answer does not prove the highlighted word was used.
- **Needs:** all earlier lessons here, Learning rate, Cross-entropy.
- **LLM:** a small demo, not a transformer. Adam: Vaswani §5.3 and Kingma and Ba 2015, already checked.

### 9. The full picture · `m10-full-picture` · AB · compact · 12 min, plus "Why stack layers?" (section 6a)
- **Mode:** joins the learner's own pieces to the published diagram.
- **Objectives:** name the parts of a decoder-only stack in order; match each to a lesson; say what the demo leaves out.
- **Worked:** count the allowed scores in a masked table for 4 words: 10.
- **Widget:** the stack as blocks. Choose one to see its job, the lesson behind it, and "in our demo: yes or no".
- **Predict:** allowed scores for 5 words (**15**). **Spot:** which part lets words exchange information. **Reveal:** what the additions around each block are for.
- **Needs:** Self-attention in full, Tiny predictor. **Tag:** Design choice.
- **LLM:** 8 heads of size 64, a residual connection then layer normalisation around each sub-layer, 6 + 6 layers, an encoder and a decoder: Vaswani §3.1, §3.2.2. **Checked.** Decoder-only: Radford et al. 2018, §4.1, already opened. State that newer systems differ, with no detail about any company's models.

### Letters
**One letter, one meaning on each card** (review of lesson 1, 2026-12-31). A plain h is never a nudge in this module: h₁ and h₂ are the network's middle numbers and nothing else. A nudge is t. Check this on every card, its questions included, before it is committed.

| Letter | Meaning in this module |
|---|---|
| x | the network's input or a word's vector. Lesson 1 uses it for "the starting number", lesson 4 for any number in eˣ and ln x; neither card mentions the input |
| w, W and b, z, h | weights, bias, weighted sums, middle numbers (after ReLU) |
| s | a score that goes into the final softmax. The scores inside attention get no letter |
| t | a nudge. Targets get no letter in lessons 1 to 3; from lesson 4 the target is y |
| p, y | predicted chance, target. Position numbers therefore get no letter |
| E, X | the embedding table (lesson 5), the word vectors as rows (lesson 7) |
| q, k, v, d | query, key, value, and how many numbers a query has. k is never a counter |
| a | a share in attention (lessons 6 and 7). In lesson 1’s questions, a and b are what x feeds |
| L | the loss |

## 4. Maths and tests first
| File | Functions |
|---|---|
| `network-math.mjs` | `relu`, `networkForward`, `networkBackward`, `pathSlopes`, `softmaxLoss`, `pMinusY` |
| `attention-math.mjs` | `lookup`, `oneHotTimes`, `attentionForward`, `ideas` (the rows of the lesson 6 table) |
| `story-math.mjs` | seeded generator, held-back combinations, vocabulary, all from the patterns file |
| `predictor-math.mjs` | both demo models and the whole-story model, gradients, Adam, plain descent, scoring |

- **Every gradient is checked numerically.** The demo models are checked at small size for every weight, at random starts, and after 50 training steps. Worst relative error allowed: 1e-5. ReLU checks avoid points within 1e-3 of the corner.
- A deliberately broken gradient must fail, one for each weight table.
- The mask: changing a later word must not change an earlier prediction.
- Stories: no test combination of name, place, colour and thing appears in training, and no answer lies within the last 3 words (the trial's answers were 10 to 26 words back).
- A 100-step training smoke test, where the loss must fall. No accuracy test by retraining: results can differ slightly between machines.
- `tools/train-demo.mjs --write` runs the 10-start experiments and stores the scores, the trained models and a fingerprint of the patterns file. A test fails if the patterns change without a re-run. It runs by hand, never in CI, in parts of about a minute, at most two at a time.

## 5. The demo (lesson 8)
**Files.** `data/story-patterns.json` holds names, places, colours, things and sentences, and is the only file to edit. `assets/js/predictor-worker.mjs` trains. `data/trained-demo.json` holds the trained models.

**At 1280.**
1. A row with Train, Pause and Restart (new random start), the step count, and "Show a trained model".
2. The loss chart beside the score table: right answers out of 60 unseen stories, with and without attention.
3. A story with its gap, "Where from?" and "What colour?", and the two models side by side.
4. Look underneath: the story's words as buttons, then query, keys, scores, shares and values. Values have 24 entries, so show the first 4 and open the rest on request.
5. The training text, with search.

**At 390.** The same order in one column. "With" and "without" become one switch above a single story, and both scores stay visible. The look-underneath table becomes one row per word (word, score, share), which opens to show its key and value. Search shows 25 results at a time. Nothing scrolls sideways.

**Links.** Each number's label links back to its lesson: query, key and score to 6; shares to Softmax; mix to 7; loss to Cross-entropy; p − y to 4.

**When training ends**, the page checks the score on the unseen stories.
- Passed (at least 59 of 60 on both questions): it says so.
- Stuck: it says plainly that this run got stuck and shows the score, then offers "Try another start" and "Show a trained model".
- The page never promises that a start will work, not even the first. Pass rates are labelled as coming from our test machine.
- An e2e test forces the stuck state and checks the message, both buttons, the keyboard and the announcement.

**Behaviour.** Nothing starts by itself. The worker sends one update about every 100 ms, and the chart draws without animation. It pauses when the tab is hidden. The status is announced at start, pause and finish only.

**Cost.**
- Training both: about 13 s of computing (5.9 s + 7.0 s for 1,600 steps, **measured** in Node on an Apple M1). Browser time: the README says about 20 s; I have not re-measured it.
- Numbers held for training: 7,982 adjustable, four copies at 8 bytes, about 0.26 MB. All the story text is 47 KB. A whole worker's memory is not measured.
- The trained file is about 60 KB as text (estimate).

**Slow phone.** No phone has been tested. If one is 4 to 8 times slower than the M1, training takes roughly 50 to 105 s. The worker times its first 20 steps and shows the expected time. Above 45 s it suggests the trained model, and training stays available. If a worker cannot start, the trained model is shown with one line saying why.

## 6. Results to repeat before any wording is final
At least 10 random starts each, stored by the tool:
- both demo models, and the whole-story model
- Adam against plain gradient descent at several rates
- how often the most-watched word is the right one (README: 70% to 100%, 8 starts)

Draft wording: "A model that saw the whole story without attention also did well: 88% and 87% on average over 10 starts. It used about four times as many numbers and took 3.5 times as long to train." This is at 800 steps against 1,600 for attention, and the card must say so.

## 6a. "Why stack layers?" in lesson 9 (bAbI task 1)
Built last, after everything else in the module works. A stored trained model, no live training.

**Scratch result, to be rebuilt:** 9,000 steps, 10 starts each, scored on 1,000 test questions. One layer solved it on 0 of 10 starts (51% on average), a wider one-layer model with more numbers on 0 of 10 (51%), two layers on 7 of 10 (99.7% to 100%, the other three 50% to 51%). Always answering the last place mentioned gets 53%.

- **Our own code, with tests:** `stacked-math.mjs`, with numerical gradient checks for every weight table in both layers.
- **Wording:** one layer "did not learn it in our tests", never that it cannot. Show the counts and the 53% baseline.
- **Test the explanation on every solved model.** At the chosen place word, block layer 1 from looking at that sentence's person, and measure accuracy on the test questions. Control: block a different word of the same sentence. Report both. If the first does not clearly hurt more, reword the explanation.
- **Not comparable with the main demo:** say that it was trained only on the answer word and for longer.
- **Overlap:** leave the 16 test questions that also appear in training out of the scoring, and say so.
- **Licence:** the text is CC BY 3.0 and keeps its own licence, stated on the page and beside the data file, with the credit, the source link, the licence link and our changes. Credit: "bAbI tasks, Facebook Research (Weston et al., 2015; Dodge et al., 2016), CC BY 3.0. Text lowercased and question marks removed."
- **Files:** only the few stories shown and the trained model. Never the full dataset.
- If lesson 9 becomes too long, propose a split at review.

### Results, 2026-12-31 (our tested code, Apple M1, Node 24)
Pass: at least 59 of 60 on both questions. Settings compared on starts 1 to 30; all use Adam with rate 0.02. "Fall" is level for the first half, then a straight line down to 0.001.

| Setting | Passed |
|---|---|
| Level, 1,600 steps (the trial's) | 26 of 30 |
| Fall, 1,600 | 25 of 30 |
| Small queries (a tenth), level, 1,600 | 27 of 30 |
| Small queries, fall, 1,600 | 28 of 30 |
| Small queries, fall, 1,200 | 28 of 30 |
| The same with batches of 32 | 28 of 30 |
| The same with queries at a hundredth | 26 of 30 |
| **Small queries, fall, 1,200, 32 numbers per word instead of 24 (chosen)** | **30 of 30** |

**Fresh starts 31 to 60, run once: 29 of 30.** Start 56 got stuck (60 places, 8 colours). This is the only figure for the page.

| Model, 10 starts (1 to 10) | Numbers | Steps | Places | Colours |
|---|---|---|---|---|
| Last 3 words, no attention | 2,701 | 1,200 | 12.5 of 60 (21%) | 8.0 of 60 (13%) |
| Whole story, no attention, ReLU | 22,045 | 800 | 52.2 of 60 (87%) | 50.4 of 60 (84%) |
| Chosen model, plain gradient descent, rate 0.3 | 7,793 | 1,200 | 12.5 | 10.7 |
| The same, rate 1 | 7,793 | 1,200 | 44.8 | 29.6 |
| The same, rate 3 | 7,793 | 1,200 | 60 | 60 (10 of 10 passed) |

- **"Adam is needed" is not true for this model.** Plain gradient descent at rate 3 passed 10 of 10. Lesson 8 may not claim it. Whether to keep Adam at all is open.
- The whole-story model has 2.8 times as many numbers (not four), and took 17.7 s against 8.2 s for 800 against 1,200 steps.
- The most-watched word was the right one in 83% of the answers on average (places and colours, 30 fresh starts).
- Training both in Chromium on this Mac: 9.5 s. `data/trained-demo.json` is 83 KB (start 31).
- Changes from section 5: the attention model has 7,793 numbers and lists of 32; both models share one bar chart, so no switch is needed at 390; the buttons stand below the chart, as DESIGN.md asks.
- The demo lives on `tests/pages/predictor/` until lesson 8 is written. Then the lesson page takes it over, `tests/e2e/predictor.mjs` points there, and the folder goes.

## 7. What could fail
| Risk | Fallback |
|---|---|
| Attention gets stuck on some starts, and which ones depends on the machine | The stuck state in section 5, for any start including the first, with the fresh pass rate from our test machine |
| Too slow on phones | Trained model first below a measured speed |
| Lesson 6 is too long | Split after step 6 into "Inventing attention" and "Query, key and value". Your decision at the second review |
| Look underneath is too crowded at 390 | Scores and shares only, with keys and values on request |
| New patterns break the task | The tool names the broken rule and keeps the old trained file |
| Trained numbers have no readable meaning | Say so. Only lesson 7's numbers were designed to be read |
| The demo page fails the layout or motion checks | Fix the page. No check is loosened without asking you |

## 8. Build order
1. Planned entries in `course.json`, `network-math.mjs` with tests. Glossary terms are added with the lesson that explains them, because each one links to its page.
2. Lesson 1. **Review stop.**
3. Lessons 2 to 5, one commit each.
4. `attention-math.mjs` with tests, lesson 6. **Review stop.**
5. Lesson 7.
6. Story and predictor maths with tests, the 10-start runs, then the demo. **Review stop** once it works.
7. The text of lesson 8, then lesson 9.
8. "Why stack layers?" in lesson 9.
9. Module polish, `--full` once, the UI review.

Each lesson gets the per-card checks. No merge to `main` while a lesson is planned.

## 9. What the learner still lacks after Modules 0 to 7
| Gap | Where it is filled |
|---|---|
| Several paths to the loss | Lesson 1 |
| Slopes of eˣ and ln x | Lesson 4. CORE-PLAN section 6 put them in lesson 1; moved to where they are first used (approved) |
| Activation and its slope | Lesson 2 |
| Slopes for a whole weight table | Lesson 3 |
| One-hot lists, position numbers | Lesson 5 |
| Weighted average of vectors, masking | Lessons 6 and 7 |
| Batches, random starts, held-out stories, overfitting, Adam | Lesson 8 |
| Residual addition, layer normalisation, several heads | Lesson 7 (addition only), lesson 9 (named, not derived) |

**Glossary, new:** activation, ReLU, one-hot, position vector, query, key, value, self-attention, causal mask, batch, Adam, training data, held-out data, overfitting, random start, residual connection, layer normalisation, attention head, decoder.

## 10. The attention-trial folder
- `--fast` passes with the folder in place. The browser checks take their pages from `course.json`, so they do not visit its page. `--full` has not been run with it.
- Its page loaded fonts from Google, which broke the "no runtime CDN" rule. That line is removed (approved); the page falls back to system fonts.
- The README has a dated correction for its "10 of 10" and whole-story figures (approved).
