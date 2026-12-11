# Module 0 voice rewrite: before and after

Nine Module 0 cards (every card except Variables, which was rewritten in the pilot), rewritten in the voice of `docs/VOICE.md`, each in the mode its `voice` field in `data/course.json` gives and following its entry in `docs/CARD-BRIEFS.md`. Branch `voice-m00`. The original text is taken from commit `24b6931` (what is on `main`).

**Scope.** Tagline and stages 1, 5, 6 and 7 only. Objectives, stages 2 to 4, takeaways, Teach it, numbers, TeX, citations, provenance tags, glossary spans, widgets and check answers are untouched. One exception, agreed in advance: the Equations stage 6 reveal reasoning now says “which is why it’s tagged Derived” instead of “which is why this card is tagged Derived”.

**How to read it.** Each part shows the old text on the left and the new on the right, as the page renders with JavaScript on (`tools/export-text.mjs`; symbol lists under formulas are left out). “CHECK” marks a new judgement or an added claim, or a place where the meaning, not only the wording, could have shifted. A trip-up is named only where the brief documents one; where the brief says “find in reader test”, none is invented.

**Metrics** come from `tools/export-text.mjs` on the rendered page, so they include objectives, takeaways, Teach it and checks, which did not change.

**Rules applied on every card.** Process talk removed (“the widget”, “this card”); “just” removed; contractions in prose, none in definitions, formulas or stage 7 claims; every analogy says where it breaks; symbols read aloud when introduced; backward links only (Variables, Slope, Exponents). Module mentions inside Simplified notes are precision statements and do not count toward the one-signpost limit (`docs/VOICE.md` section 12, refined in this branch).

**CLAIMS.md.** No existing claim’s wording changed. The review added two lines: the Exponents growth-bias statement (Verify, PMC9977824) and the corrected Logarithms decimal place (an error already on main).

**Review fixes (2026-12-10).** Exponents trip-up reworded and sourced; the Exponents stage 5 pointer to the widget names shapes and roles, not colours (no other new sentence in Module 0 refers to anything only by colour; the colour words in the Slope, Sine and cosine and Variables stage 2 text predate this branch); Logarithms “800 zeros” corrected; Slope “often” became “can”. Opener variety (`docs/VOICE.md` section 6): stage 5 opens with a question only on Equations, Logarithms and Σ (plus Variables from the pilot), and the rest start with the point; stage 6 opens with “Suppose…” only on Functions and Logarithms (plus Variables), and the rest vary.


## Equations (`m00-equations`)

**Mode:** A Foundation (basis: judgement). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1422 | 22 | 15.5 | 1 |
| After | 1463 | 26 | 17.8 | 12 |


#### Tagline

| Before | After |
|---|---|
| An equation links quantities. It is a rule that must stay true, not an instruction to calculate from left to right. | An equation ties quantities together. It’s a rule that has to stay true, not an instruction to calculate from left to right. |

**What changed.** “links quantities” became “ties quantities together”, matching stage 1’s “how they’re tied together”; “must” became “has to”. Same claim.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Pour 4 litres of water into two glasses. However you split it, what is in the first glass plus what is in the second glass is 4 litres. That sentence is an equation: a statement that two expressions have the same value.<br><br>Give the amounts letters, x and y, and the rule becomes<br><br>x+y=4<br><br>Here x and y are unknowns. Notice what the equation does not say: it does not tell you x or y. It only says how they are tied together. Many pairs work, such as 1 and 3, or 0 and 4. Each pair that makes it true is a solution. | Pour 4 litres of water into two glasses. However you split it, what’s in the first glass plus what’s in the second glass is 4 litres. That sentence is an equation: a statement that two expressions have the same value.<br><br>Now give the two amounts names, using the labelled boxes from Variables: call them x and y. The rule becomes<br><br>x+y=4<br><br>Here x and y are unknowns. Notice what the equation doesn’t say: it doesn’t tell you x or y. It only says how they’re tied together. Many pairs work, such as 1 and 3, or 0 and 4. Each pair that makes it true is a solution. |

**What changed.** The glasses opening is kept (the brief calls it pilot quality). The second paragraph now links back to Variables (“using the labelled boxes from Variables”). Contractions in prose; the definition sentence (“a statement that two expressions have the same value”) stays uncontracted.


#### Stage 5 Why and when

| Before | After |
|---|---|
| An equation lets you state a relationship before you know the numbers, then use it to find the missing ones. Without it you would be guessing pairs one after another.<br><br>The counting rule. One equation with two unknowns leaves a whole line of solutions. A second equation usually pins down a single point. Two things can go wrong, and the widget shows both: the second line can be parallel, so nothing satisfies both, or it can be the first line rescaled, so it adds no new information.<br><br>An equation does not fit a relationship that is “at most” or “at least”. Those describe a region, not a line. | Why write a rule before you know the numbers? Because once the relationship is written down, you can use it to find the missing ones. Without it you’d be guessing pairs one after another.<br><br>The counting rule. One equation with two unknowns leaves a whole line of solutions. A second equation usually pins down a single point. Two things can go wrong, and the picture above lets you see both: the second line can be parallel, so nothing satisfies both, or it can be the first line rescaled, so it adds no new information.<br><br>An equation doesn’t fit a relationship that’s “at most” or “at least”. Those describe a region, not a line. |

**What changed.** Opens with a question asked aloud (“Why write a rule before you know the numbers?”). “The widget shows both” became “the picture above lets you see both” (no talk of the site’s machinery). The counting rule and the “at most / at least” limit are unchanged in content.

**CHECK.** “Why write a rule before you know the numbers? Because once the relationship is written down, you can use it to find the missing ones.” Same claim as the old “lets you state a relationship before you know the numbers, then use it to find the missing ones”, split into question and answer.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. Say “the two parts always total 4” without choosing numbers.<br><br>- Obvious candidates. List the pairs (0 and 4, 1 and 3, …). Or describe it in a sentence.<br><br>- Why they fail. A list never ends once fractions are allowed, and a sentence cannot be calculated with.<br><br>Before you continue, predict: how many equations do you think you need to pin down both x and y?<br><br>▸ I have made my prediction: show the reasoning<br><br>Each equation removes one degree of freedom. Two unknowns start with two free choices. One equation ties them, leaving one free choice (slide x and y follows). A second independent equation removes the last one. So you need as many independent equations as unknowns. That count is forced by the requirement, which is why this card is tagged Derived. The symbol “=” itself is notation we agree on. | ✓ Derived<br><br>Try writing down the two-glasses rule yourself, and watch the obvious attempts fail.<br><br>- The requirement. Say “the two parts always total 4” without choosing numbers.<br><br>- Obvious candidates. You could list the pairs (0 and 4, 1 and 3, …). Or you could describe the rule in a sentence.<br><br>- Why they fail. A list never ends once fractions are allowed, and you can’t calculate with a sentence.<br><br>Before you continue, predict: how many equations do you think you need to pin down both x and y?<br><br>▸ I have made my prediction: show the reasoning<br><br>Each equation removes one degree of freedom. Two unknowns start with two free choices. One equation ties them, leaving one free choice (slide x and y follows). A second independent equation removes the last one. So you need as many independent equations as unknowns. That count is forced by the requirement, which is why it’s tagged Derived. The symbol “=” itself is notation we agree on. |

**What changed.** A one-line invitation before the list (“Try writing down the two-glasses rule yourself, and watch the obvious attempts fail.”). Bold labels, the Derived tag, the prediction prompt and the reveal logic are unchanged. The reveal’s “this card is tagged Derived” is now “it’s tagged Derived” (agreed in advance).

**CHECK.** The reveal is check text. Only “this card is” changed, to “it’s”; every other word of the reasoning is the same.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| - Probabilities add to 1. A language model gives every token in its vocabulary a probability, and together they total 1. If three tokens have 0.5, 0.25 and 0.125, the rest of the vocabulary shares the remaining 0.125. This is the same “parts of a fixed total” idea as x + y = 4. The softmax function that produces the probabilities is built so that they add to 1.<br><br>- The context window is a total. The prompt plus the reply must fit within the context window. GPT-3 (2020) had a window of 2,048 tokens (Brown et al., 2020); with a 1,500-token prompt, 548 tokens remain for the reply.<br><br>- A neuron's boundary is a line. For a single unit with two inputs, the set where its weighted sum equals zero, w1x1+w2x2+b=0, is a line. See the slope card for the pieces.<br><br>Simplified. The third point describes a single unit in a small classifier. A real layer has thousands of inputs, so its boundary is a flat sheet in a very high-dimensional space, and the units in a transformer are not read as individual boundaries. | In a language model, equations of this kind turn up in at least three places.<br><br>- Probabilities add to 1. A language model gives every token in its vocabulary a probability, and together they total 1. If three tokens have 0.5, 0.25 and 0.125, the rest of the vocabulary shares the remaining 0.125. This is the same “parts of a fixed total” idea as x + y = 4. The softmax function that produces the probabilities is built so that they add to 1.<br><br>- The context window is a total. The prompt plus the reply must fit within the context window. GPT-3 (2020) had a window of 2,048 tokens (Brown et al., 2020); with a 1,500-token prompt, 548 tokens remain for the reply.<br><br>- A neuron's boundary is a line. For a single unit with two inputs, the set where its weighted sum equals zero, w1x1+w2x2+b=0, is a line. See the slope card for the pieces.<br><br>Simplified. The third point describes a single unit in a small classifier. A real layer has thousands of inputs, so its boundary is a flat sheet in a very high-dimensional space, and the units in a transformer are not read as individual boundaries. |

**What changed.** One new opening sentence: “In a language model, equations of this kind turn up in at least three places.” The three bullets, their numbers, the citation and the Simplified note are unchanged.

**CHECK.** “at least three places” is new. The three bullets are the three places; “at least” avoids claiming there are no others.


**Facts preserved.** Every number (4, 1 and 3, 0 and 4, 0.5, 0.25, 0.125, 2,048, 1,500, 2020), every formula (x + y = 4, w₁x₁ + w₂x₂ + b = 0), the citation (Brown et al., 2020), the Derived tag, the bold lead-ins (The counting rule, The requirement, Obvious candidates, Why they fail, Probabilities add to 1, The context window is a total, A neuron’s boundary is a line), the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions.


## Functions and graphs (`m00-functions`)

**Mode:** AB Bridge (basis: study, Carlson and Oehrtman). **Trip-up named:** “it’s easy to treat f(x) = 2x + 1 as a sum you work out once and then forget … It’s a relationship you can watch change.”

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1116 | 16 | 14.3 | 1 |
| After | 1277 | 28 | 21.9 | 7 |


#### Tagline

| Before | After |
|---|---|
| A function is a rule that gives exactly one output for each allowed input. A graph makes the rule visible. | A function is a rule that gives exactly one output for each allowed input. Its graph lets you watch the output move as the input changes. |

**What changed.** “A graph makes the rule visible” became “Its graph lets you watch the output move as the input changes”, which points at the trip-up.

**CHECK.** The tagline now says the graph lets you watch the output move. That is what the stage 2 widget does (slide the input, the point traces the curve).


#### Stage 1 Meaning

| Before | After |
|---|---|
| Think of a vending machine. Press the same button and you always get the same snack. The button you press is the input; the snack that drops is the output. A function is any rule that behaves like that: one input in, exactly one output out, the same every time.<br><br>We write the machine as a name and a recipe. For “double it, then add 1”:<br><br>f(x)=2x+1<br><br>Read f(x) as “the output of f when the input is x”. The letter f is just the machine's name. | Remember the expressions in Variables? Put a number in the box and the recipe hands you one number back. Now picture that recipe as a machine. You feed it a number, the input, and a number comes out, the output. Feed it the same number again and you get the same output again. A function is any rule that behaves like that: one input in, exactly one output out, the same every time.<br><br>(Where the machine picture breaks: a real machine can jam or run empty. A function can’t. Every allowed input has its output.)<br><br>We write the machine as a name and a recipe. For “double it, then add 1”:<br><br>f(x)=2x+1<br><br>Read f(x) aloud as “f of x”: the output of f when the input is x. The letter f is the machine’s name, nothing more.<br><br>Here’s where people stall: it’s easy to treat f(x) = 2x + 1 as a sum you work out once and then forget. A function is more than that. It’s a relationship you can watch change: nudge the input up and the output moves with it, always by twice as much. The formula and the graph below are the same function seen two ways. The formula tells you how to get one output; the graph shows every output at once, so you can see how it changes. |

**What changed.** AB opening from an earlier card: “Remember the expressions in Variables?”, linked back. The vending machine is replaced by the brief’s “machine you feed numbers”, with where it breaks. f(x) is read aloud (“f of x”). A new paragraph names the trip-up and says how the formula and the graph connect. “just the machine’s name” became “the machine’s name, nothing more”.

**CHECK.** “Where the machine picture breaks: a real machine can jam or run empty. A function can’t. Every allowed input has its output.” New statement; it restates the definition (exactly one output for each allowed input).

**CHECK.** “nudge the input up and the output moves with it, always by twice as much.” New claim about f(x) = 2x + 1: the output changes by 2 for each 1 of input. True for this rule; it is not said of the other rules in the widget.

**CHECK.** “The formula tells you how to get one output; the graph shows every output at once.” The graph shows every output in the plotted range, not every real input. I kept the shorter wording; say if you want “every output in view”.

**CHECK.** The vending machine image (button, snack) is gone. It carried no fact, and the brief asks for a machine you feed numbers.


#### Stage 5 Why and when

| Before | After |
|---|---|
| Naming a rule lets us treat “how the output depends on the input” as one object that we can draw, compare, combine and improve. Without the idea you would have only a pile of separate facts.<br><br>It fits whenever each input has a single predictable output. It does not fit a rule where the same input can give different outcomes, such as a dice roll. For that you describe a spread of possible outputs with probabilities (Module 5). | Naming a rule turns “how the output depends on the input” into one object you can draw, compare, combine and improve. Without the idea you’d have only a pile of separate facts.<br><br>Reach for a function whenever each input has a single predictable output. It doesn’t fit a rule where the same input can give different outcomes, such as a dice roll. For that you describe a spread of possible outputs with probabilities (Module 5). |

**What changed.** Starts with the point (“Naming a rule turns “how the output depends on the input” into one object…”), then “Reach for a function whenever…”. The dice-roll limit and the Module 5 pointer are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ● Motivated<br><br>- The requirement. A machine you can rely on: tell it what you put in and know what comes out.<br><br>- Obvious candidates. A complete list of pairs; a formula; a drawing.<br><br>- The catch. What if an input was allowed to give two different outputs?<br><br>Predict: what goes wrong if one input can produce two outputs?<br><br>▸ I have made my prediction: show the reasoning<br><br>You could no longer say what “the” output is, so you could not calculate with it or draw a single curve. Requiring exactly one output per input is what keeps the machine dependable. It is tagged Motivated because it is a very good fit for that need, but other notions (relations that allow several outputs) exist and are useful elsewhere. | ● Motivated<br><br>Suppose you were designing the machine yourself. What would you insist on?<br><br>- The requirement. You want a machine you can rely on: tell it what you put in, and you know what comes out.<br><br>- Obvious candidates. You could describe it with a complete list of pairs, a formula, or a drawing.<br><br>- The catch. What if an input were allowed to give two different outputs?<br><br>Predict: what goes wrong if one input can produce two outputs?<br><br>▸ I have made my prediction: show the reasoning<br><br>You could no longer say what “the” output is, so you could not calculate with it or draw a single curve. Requiring exactly one output per input is what keeps the machine dependable. It is tagged Motivated because it is a very good fit for that need, but other notions (relations that allow several outputs) exist and are useful elsewhere. |

**What changed.** A one-line invitation (“Suppose you were designing the machine yourself. What would you insist on?”), then the same three bold steps reworded in the second person. The Motivated tag, the prediction and the reveal are unchanged.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| Seen from outside, a language model is a function. Its input is the sequence of tokens so far; its output is a probability for every token in the vocabulary being the next one. Feed it the same tokens and the same settings, and the function gives the same probabilities.<br><br>Simplified. When you chat, the system then samples a token from those probabilities. That random step happens outside the function, which is why the same prompt can produce different replies. Sampling comes in Module 5. | Seen from outside, a language model is a function. Its input is the sequence of tokens so far; its output is a probability for every token in the vocabulary being the next one. Feed it the same tokens and the same settings, and the function gives the same probabilities.<br><br>Simplified. When you chat, the system then samples a token from those probabilities. That random step happens outside the function, which is why the same prompt can produce different replies. Sampling comes in Module 5. |

**What changed.** Unchanged.


**Facts preserved.** Every number (1, the Module 5 pointers), the formula f(x) = 2x + 1, the Motivated tag, the bold lead-ins, the Simplified note, and the glossary terms (input, output, function, language model) are unchanged. Stage 7 is word for word the same. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions (mention counts of 1 and 2 rose by one each, from the f(x) = 2x + 1 in the trip-up paragraph).


## Slope and linear functions (`m00-slope`)

**Mode:** A Foundation (basis: study, slope held as several separate conceptions). **Trip-up named:** “slope can get learned as three separate ideas … They’re the same number seen three ways.”

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1005 | 13 | 12.9 | 1 |
| After | 1141 | 19 | 16.7 | 6 |


#### Tagline

| Before | After |
|---|---|
| A straight line changes by the same amount for every equal step across. | A straight line goes up (or down) by the same amount for every equal step across. |

**What changed.** “changes by the same amount” became “goes up (or down) by the same amount”, so the negative case is not lost.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Walk up a ramp. For every step you take forward, you rise by the same amount. How steep the ramp is, how much you go up per step forward, is its slope: a steady rate of change. Where the ramp starts, its height at the very beginning, is the intercept.<br><br>A linear function packs both facts into one rule:<br><br>y=mx+b<br><br>Here m is the slope (rise per step across), b is the intercept (the height at x = 0), x is the step count and y the height. | Picture yourself walking up a ramp. Every step forward lifts you by the same amount. That steady lift per step is the ramp’s slope. Where the ramp starts, its height before you take a single step, is the intercept.<br><br>Here’s where people trip: slope can get learned as three separate ideas. There’s steepness (how hard the climb feels), rise over run (how far up for how far along), and rate of change (how fast your height changes as you move forward). They’re the same number seen three ways. A steeper ramp lifts you more for each step of run, and that lift per step is exactly the rate at which your height changes.<br><br>(Where the ramp picture breaks: a ramp you walk up only goes up. A slope can also be negative, when the line goes down as you move to the right.)<br><br>A linear function packs both facts into one rule:<br><br>y=mx+b<br><br>Read it aloud as “y equals m x plus b”. Here m is the slope (rise per step across), b is the intercept (the height at x = 0), x is the step count and y is the height. |

**What changed.** Same ramp, said to the reader. The rate-of-change term moves into a new paragraph that names the trip-up and shows steepness, rise over run and rate of change together, as the brief asks. A new line says where the ramp breaks. y = mx + b is read aloud.

**CHECK.** “can get learned” (review wording; the first draft said “often gets learned”). The brief’s basis is a study of slope conceptions; “can” claims no frequency.

**CHECK.** “Slope can get learned as three separate ideas. There’s steepness (how hard the climb feels), rise over run (how far up for how far along), and rate of change (how fast your height changes as you move forward). They’re the same number seen three ways.” New wording of the brief’s trip-up. “How hard the climb feels” is an everyday gloss for steepness, not a definition.

**CHECK.** “A slope can also be negative, when the line goes down as you move to the right.” Added claim; standard, and the stage 2 slider allows it.

**CHECK.** “its height before you take a single step” replaces “its height at the very beginning”; the formula line still says “the height at x = 0”.


#### Stage 5 Why and when

| Before | After |
|---|---|
| A straight line is the simplest relationship that still has a direction and a size. It is the baseline we compare other shapes to. Zoom in far enough on almost any smooth curve and it looks like a line, which is the idea behind derivatives (Module 4).<br><br>It does not fit processes where the step depends on the current size, or where an effect levels off. | A straight line is the simplest relationship that still has a direction and a size, so it’s the baseline we compare other shapes to. Zoom in far enough on almost any smooth curve and it looks like a line, which is the idea behind derivatives (Module 4).<br><br>It doesn’t fit processes where the step depends on the current size, or where an effect levels off. |

**What changed.** Two sentences joined with “so”; the paragraph still starts with the point (“A straight line is the simplest relationship…”). The Module 4 pointer and the limit are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. Each equal step across changes the height by the same amount, m.<br><br>- Start. At x = 0 the height is b.<br><br>- Take steps. After 1 step: b + m. After 2 steps: b + m + m.<br><br>Predict: what is the height after x steps?<br><br>▸ I have made my prediction: show the reasoning<br><br>After x steps you have added m exactly x times to b, so the height is b + x copies of m, which is mx + b. Nothing else is possible if every step adds the same amount, so the formula is forced: it is Derived. | ✓ Derived<br><br>All you know about the line is this: every step across changes the height by the same amount. That turns out to be enough to build its formula.<br><br>- The requirement. Each equal step across changes the height by the same amount, m.<br><br>- Start. At x = 0 the height is b.<br><br>- Take steps. After 1 step: b + m. After 2 steps: b + m + m.<br><br>Predict: what is the height after x steps?<br><br>▸ I have made my prediction: show the reasoning<br><br>After x steps you have added m exactly x times to b, so the height is b + x copies of m, which is mx + b. Nothing else is possible if every step adds the same amount, so the formula is forced: it is Derived. |

**What changed.** A one-line lead-in (“All you know about the line is this: every step across changes the height by the same amount. That turns out to be enough to build its formula.”). The three steps, the Derived tag, the prediction and the reveal are unchanged.

**CHECK.** “That turns out to be enough to build its formula” anticipates the reveal (the formula is forced, so Derived). It does not give the answer to the prediction.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| A single artificial neuron computes a weighted sum plus a bias. With one input it is exactly this line:<br><br>z=wx+b<br><br>The weight w plays the role of the slope and the bias b plays the role of the intercept. With many inputs the same pattern becomes a sum of weight times input over all the inputs, plus the bias. Transformer layers are built from such weighted sums (Vaswani et al., 2017).<br><br>Simplified. Most units apply an activation function after this step, which bends the output. We meet that in Module 10. “Neuron” is a metaphor; the unit is just this formula. | A single artificial neuron computes a weighted sum plus a bias. With one input it is exactly this line:<br><br>z=wx+b<br><br>The weight w plays the role of the slope and the bias b plays the role of the intercept. With many inputs the same pattern becomes a sum of weight times input over all the inputs, plus the bias. Transformer layers are built from such weighted sums (Vaswani et al., 2017).<br><br>Simplified. Most units apply an activation function after this step, which bends the output. We meet that in Module 10. “Neuron” is a metaphor; the unit is this formula and nothing more. |

**What changed.** In the Simplified note, “the unit is just this formula” became “the unit is this formula and nothing more” (“just” is on the drop list). The rest of stage 7, including the Module 10 pointer and the Vaswani et al. citation, is unchanged.


**Facts preserved.** Every number (0, 1, 2, the Module 4 and Module 10 pointers, 2017), every formula (y = mx + b, z = wx + b), the citation (Vaswani et al., 2017), the Derived tag, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions.


## Exponents, growth and decay (`m00-exponents`)

**Mode:** A Foundation (basis: study, exponential growth bias; doubling framing helped). **Trip-up named:** “repeated multiplying outruns what your gut predicts … people tend to guess too low, because intuition treats the growth as steady.” No new numbers.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1077 | 6 | 5.6 | 1 |
| After | 1268 | 14 | 11.0 | 8 |


#### Tagline

| Before | After |
|---|---|
| Repeated multiplication by the same number describes change proportional to size. | Multiply by the same number again and again, and you get change in proportion to size. |

**What changed.** Said as an action (“Multiply by the same number again and again, and you get change in proportion to size”). Same claim.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Fold a sheet of paper in half, then in half again. Each fold doubles the thickness. Adding the same amount each time makes steady progress; multiplying by the same number each time makes progress that speeds up (or slows down) with the size.<br><br>Writing “2 × 2 × 2 × 2 × 2” gets tiresome, so we count the copies with a small raised number, the exponent. The number being multiplied is the base:<br><br>25=2×2×2×2×2<br><br>If a quantity starts at a and is multiplied by a factor r at every step, after n steps it is<br><br>arn<br><br>When r is bigger than 1 this is growth. When r is between 0 and 1 it is decay. | Take a sheet of paper and fold it in half, then in half again. Each fold doubles the thickness. The first few folds barely show, and then the stack gets thick fast. That’s the difference between two kinds of change. Adding the same amount each time makes steady progress. Multiplying by the same number each time makes progress that speeds up (or slows down) with the size.<br><br>(Where the paper picture breaks: after a handful of folds, real paper won’t fold any more. The maths has no such limit, and you can keep doubling as long as you like.)<br><br>Writing “2 × 2 × 2 × 2 × 2” gets tiresome, so we count the copies with a small raised number, the exponent. The number being multiplied is the base. Read the left side aloud as “two to the fifth”:<br><br>25=2×2×2×2×2<br><br>If a quantity starts at a and is multiplied by a factor r at every step, after n steps it is<br><br>arn<br><br>Read it aloud as “a times r to the n”. When r is bigger than 1 this is growth. When r is between 0 and 1 it is decay. |

**What changed.** Same folded paper, now noticing that the first folds barely show and then the stack gets thick fast. A new line says where the paper breaks. 2⁵ and a rⁿ are read aloud. Growth and decay definitions stay uncontracted.

**CHECK.** “after a handful of folds, real paper won’t fold any more.” Added physical claim, stated loosely (no number) on purpose; a typical sheet stops at around seven folds, but that number is not on the page or in a test.

**CHECK.** “Read the left side aloud as “two to the fifth”.” The display is 2⁵ = 2 × 2 × 2 × 2 × 2; “left side” refers to 2⁵.


#### Stage 5 Why and when

| Before | After |
|---|---|
| The exponent compresses “multiply this many times” into one symbol and exposes how startlingly fast repeated multiplication runs away, or fades. Without it, long products are error-prone and the speed is hidden.<br><br>It fits changes proportional to current size. It does not fit steady changes (use a line) or processes that level off (those need other curves). | The exponent packs “multiply this many times” into one symbol. Without it, long products are easy to get wrong, and you can’t see how fast they run away, or fade.<br><br>Here’s where people trip: repeated multiplying outruns what your gut predicts. Asked where doubling ends up a few steps from now, people tend to guess too low, because intuition treats the growth as steady. Think in doublings instead: every doubling adds as much as you already have, so each step is bigger than all the growth before it put together. In the picture above, the bars that multiply pull away from the diamonds that add.<br><br>It fits changes proportional to current size. It doesn’t fit steady changes (use a line) or processes that level off (those need other curves). |

**What changed.** Starts with the point (“The exponent packs “multiply this many times” into one symbol”). The old “startlingly fast” sentence is split: the first paragraph keeps “how fast they run away, or fade”; a new paragraph names the trip-up, advises thinking in doublings (the brief’s framing), and points at the stage 2 picture by shape and role, not colour.

**CHECK.** “people tend to guess too low, because intuition treats the growth as steady.” New claim about people, reworded in review (was “far too low, because intuition quietly adds instead of multiplying”). Now in CLAIMS.md, tagged Verify, citing PMC9977824 (exponential growth bias with linear and log axes).

**CHECK.** “every doubling adds as much as you already have, so each step is bigger than all the growth before it put together.” New claim. True: starting from a, step k+1 adds a·2ᵏ, while all earlier steps added a(2ᵏ − 1) in total.

**CHECK.** “In the picture above, the bars that multiply pull away from the diamonds that add.” Describes the stage 2 widget by shape and role (bars multiply, diamonds add), not colour; true when the factor is above 1.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. The change at each step should be in proportion to the current amount.<br><br>- Obvious candidate. Add a fixed amount each step.<br><br>- Why it fails. A fixed addition ignores the size: 10 and 10,000 would grow by the same amount.<br><br>Predict: what operation makes the change scale with the size?<br><br>▸ I have made my prediction: show the reasoning<br><br>Multiplying by a fixed factor r changes an amount of size A by A × (r − 1), which is proportional to A. Repeating that n times from a start of a gives a·r·r·…·r, which we abbreviate a·rⁿ. The form is forced by the requirement, so it is Derived. | ✓ Derived<br><br>What we’re after is a rule where the change depends on how much you already have. The first idea that comes to mind doesn’t work.<br><br>- The requirement. The change at each step should be in proportion to the current amount.<br><br>- Obvious candidate. Try adding a fixed amount each step.<br><br>- Why it fails. A fixed addition ignores the size: 10 and 10,000 would grow by the same amount.<br><br>Predict: what operation makes the change scale with the size?<br><br>▸ I have made my prediction: show the reasoning<br><br>Multiplying by a fixed factor r changes an amount of size A by A × (r − 1), which is proportional to A. Repeating that n times from a start of a gives a·r·r·…·r, which we abbreviate a·rⁿ. The form is forced by the requirement, so it is Derived. |

**What changed.** A two-sentence lead-in (“What we’re after is a rule where the change depends on how much you already have. The first idea that comes to mind doesn’t work.”); “Add a fixed amount” became “Try adding a fixed amount”. The 10 and 10,000 example, the Derived tag, the prediction and the reveal are unchanged.

**CHECK.** “The first idea that comes to mind doesn’t work” announces step 3 (Why it fails), which shows it.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| With a vocabulary of V tokens, the number of possible sequences of n tokens is Vⁿ. In the original Transformer's English–German translation experiment, the shared vocabulary was about 37,000 tokens; the English–French experiment used a 32,000 word-piece vocabulary (Vaswani et al., 2017). Even a sequence of just two tokens already has 1,369,000,000 possibilities.<br><br>That explosion is why a language model cannot store a table of answers for every sequence. It computes a probability from a formula instead.<br><br>Simplified. This is a counting argument, not a description of how any particular model works. Many sequences are nonsense, and models never visit most of them. | In a language model, exponents appear the moment you count possible texts. With a vocabulary of V tokens, the number of possible sequences of n tokens is Vⁿ. In the original Transformer's English–German translation experiment, the shared vocabulary was about 37,000 tokens; the English–French experiment used a 32,000 word-piece vocabulary (Vaswani et al., 2017). Even a sequence of only two tokens already has 1,369,000,000 possibilities.<br><br>That explosion is why a language model cannot store a table of answers for every sequence. It computes a probability from a formula instead.<br><br>Simplified. This is a counting argument, not a description of how any particular model works. Many sequences are nonsense, and models never visit most of them. |

**What changed.** One new opening clause (“In a language model, exponents appear the moment you count possible texts.”); “just two tokens” became “only two tokens”. Vocabulary sizes, citation, calc and the Simplified note are unchanged.


**Facts preserved.** Every number (2, 5, 1, 0, 10, 10,000, 37,000, 32,000, 2017), every formula (2⁵ = 2 × 2 × 2 × 2 × 2, a rⁿ, Vⁿ), the citation (Vaswani et al., 2017), the Derived tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions.


## Logarithms (`m00-logarithms`)

**Mode:** AB Bridge (basis: study, Kastberg). **Trip-up named:** “a logarithm looks like a new kind of operation with its own strange rules. It isn’t. It’s an exponent you’re looking for.”

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1491 | 13 | 8.7 | 1 |
| After | 1633 | 19 | 11.6 | 9 |


#### Tagline

| Before | After |
|---|---|
| A logarithm counts how many times you multiplied. | A logarithm asks an exponent question backwards: how many times did you multiply? |

**What changed.** “counts how many times you multiplied” became “asks an exponent question backwards: how many times did you multiply?”, which carries the trip-up.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Start at 1 and keep multiplying by 2: 1, 2, 4, 8. How many multiplications does it take to reach 8? Three. That count, three, is the logarithm of 8 for the base 2. The base is the number you keep multiplying by.<br><br>We write it log28=3. In general, logbx=k means “multiply 1 by b exactly k times to get x”, which is the same as bk=x.<br><br>The count does not have to be whole. 50 sits between 10 and 100, so its base-10 logarithm sits between 1 and 2 (about 1.7).<br><br>The useful consequence: gluing two runs of multiplications end to end adds their counts. So the logarithm of a product is the sum of the logarithms.<br><br>log(ab)=loga+logb | Remember the folded paper in Exponents? Every fold doubled the thickness. Now run the story backwards. Start at 1 and keep multiplying by 2: 1, 2, 4, 8. How many multiplications does it take to reach 8? Three. That count, three, is the logarithm of 8 for the base 2. The base is the number you keep multiplying by.<br><br>Here’s where people stall: a logarithm looks like a new kind of operation with its own strange rules. It isn’t. It’s an exponent you’re looking for. The exponent question goes forwards: double three times, and where do you land? At 8. The logarithm asks it backwards: how many doublings land you on 8? Three.<br><br>We write it log28=3. In general, logbx=k means “multiply 1 by b exactly k times to get x”, which is the same as bk=x. Read the first aloud as “log base b of x is k”. The two statements are one fact written two ways, and the logarithm is the k: the exponent.<br><br>The count doesn’t have to be whole. 50 sits between 10 and 100, so its base-10 logarithm sits between 1 and 2 (about 1.7).<br><br>Here’s the payoff. Glue two runs of multiplications end to end and their counts add. So the logarithm of a product is the sum of the logarithms.<br><br>log(ab)=loga+logb |

**What changed.** AB opening from the Exponents card (“Remember the folded paper in Exponents?”, linked back), then the same 1, 2, 4, 8 count. A new paragraph names the trip-up and puts the forward (exponent) and backward (log) questions side by side with 8 and 3, numbers already on the card, so the statement is exact. log_b x = k is read aloud, and the text says the two statements are one fact. “The useful consequence” became “Here’s the payoff”.

**CHECK.** The brief’s “how many doublings to reach 1,000?” is replaced by 8, as you decided; CARD-BRIEFS.md “Open with” is updated in the same commit.

**CHECK.** “The two statements are one fact written two ways, and the logarithm is the k: the exponent.” New sentence; it restates the existing “which is the same as bᵏ = x”.


#### Stage 5 Why and when

| Before | After |
|---|---|
| Numbers made by repeated multiplication span enormous ranges: the quietest and loudest sounds people can comfortably hear span about 120–130 dB SPL (decibels of sound pressure level, relative to 20 µPa). At 120 dB that is a power ratio of about 1,000,000,000,000. Logarithms squeeze that range into small, evenly spaced numbers and turn multiplying into adding, which is far easier to handle.<br><br>They fit quantities that grow or shrink by ratios. They do not fit zero or negative numbers (no number of multiplications gives them), and they are the wrong tool when changes are additive. | Why would you want to count multiplications? Because numbers made by repeated multiplication span enormous ranges: the quietest and loudest sounds people can comfortably hear span about 120–130 dB SPL (decibels of sound pressure level, relative to 20 µPa). At 120 dB that is a power ratio of about 1,000,000,000,000. Logarithms squeeze that range into small, evenly spaced numbers and turn multiplying into adding, which is far easier to handle.<br><br>They fit quantities that grow or shrink by ratios. They don’t fit zero or negative numbers (no number of multiplications gives them), and they’re the wrong tool when changes are additive. |

**What changed.** Opens with a question asked aloud (“Why would you want to count multiplications?”). The decibel sentence (sourced) is unchanged and uncontracted; the limits paragraph gains contractions.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived ◆ Convention<br><br>- The requirement. We want a number that turns multiplying into adding: f(a × b) = f(a) + f(b).<br><br>- Obvious candidate. Use the number itself, f(x) = x.<br><br>- Why it fails. 3 × 4 = 12, but 3 + 4 = 7, not 12.<br><br>Predict: what could you count about a product that adds up when you multiply?<br><br>▸ I have made my prediction: show the reasoning<br><br>Count the multiplications by the base. Multiplying b^j by b^k lays j runs and k runs end to end, giving b^(j+k), so the counts add. The idea is forced by the requirement (Derived). The choice of base is a Convention: another base only multiplies every logarithm by the same constant, which is why base 2 (bits), base 10 and base e (the natural logarithm) can be used interchangeably up to units. | ✓ Derived ◆ Convention<br><br>Suppose you wanted a number that turns multiplying into adding. Where would you look?<br><br>- The requirement. We want a number that turns multiplying into adding: f(a × b) = f(a) + f(b).<br><br>- Obvious candidate. Try the number itself, f(x) = x.<br><br>- Why it fails. 3 × 4 = 12, but 3 + 4 = 7, not 12.<br><br>Predict: what could you count about a product that adds up when you multiply?<br><br>▸ I have made my prediction: show the reasoning<br><br>Count the multiplications by the base. Multiplying b^j by b^k lays j runs and k runs end to end, giving b^(j+k), so the counts add. The idea is forced by the requirement (Derived). The choice of base is a Convention: another base only multiplies every logarithm by the same constant, which is why base 2 (bits), base 10 and base e (the natural logarithm) can be used interchangeably up to units. |

**What changed.** A one-line invitation (“Suppose you wanted a number that turns multiplying into adding. Where would you look?”); “Use the number itself” became “Try the number itself”. Both tags, the prediction and the reveal are unchanged.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| A language model assigns a probability to each next token, and the probability of a whole sequence is the product of the individual probabilities (Module 5). Multiply 400 probabilities of 0.01 and the exact answer is a 1 with 800 zeros after the decimal point; ordinary double-precision arithmetic has nothing that small and returns 0. Add the natural logs instead and the total is a comfortable −1842.1. This is why models and their training code work with log-probabilities.<br><br>Logs also set the units of the usual quality measures. If a model spreads its probability evenly over 4 tokens, the surprise at each is ln 4 = 1.386 nats, or 2 bits. The perplexity is e raised to the average surprise in nats, which comes to 4: as unsure as a choice among four equally likely tokens.<br><br>Simplified. Real per-token probabilities vary; 0.01 and a uniform spread over four tokens are chosen so the arithmetic is visible. Perplexity is defined as the exponential of the average negative log-probability; using bits and 2 raised to the power gives the same number. | In a language model, logarithms do two jobs. The first is keeping tiny numbers usable. The model assigns a probability to each next token, and the probability of a whole sequence is the product of the individual probabilities (Module 5). Multiply 400 probabilities of 0.01 and the exact answer is a 1 in the 800th place after the decimal point; ordinary double-precision arithmetic has nothing that small and returns 0. Add the natural logs instead and the total is a comfortable −1842.1. This is why models and their training code work with log-probabilities.<br><br>The second job: logs set the units of the usual quality measures. If a model spreads its probability evenly over 4 tokens, the surprise at each is ln 4 = 1.386 nats, or 2 bits. The perplexity is e raised to the average surprise in nats, which comes to 4: as unsure as a choice among four equally likely tokens.<br><br>Simplified. Real per-token probabilities vary; 0.01 and a uniform spread over four tokens are chosen so the arithmetic is visible. Perplexity is defined as the exponential of the average negative log-probability; using bits and 2 raised to the power gives the same number. |

**What changed.** New frame: “In a language model, logarithms do two jobs. The first is keeping tiny numbers usable.” and “The second job: logs set the units…”. “A language model assigns” became “The model assigns”. “a 1 with 800 zeros after the decimal point” is corrected to “a 1 in the 800th place after the decimal point”. Every other number, calc, term and the Simplified note are unchanged.

**CHECK.** “logarithms do two jobs” describes the two paragraphs already there (log-probabilities against underflow; units of quality measures). It does not claim these are the only uses.

**CHECK.** Correction of an error already on main (24b6931): 0.01⁴⁰⁰ = 10⁻⁸⁰⁰ has 799 zeros after the decimal point and the 1 in place 800, so “800 zeros” was one too many. Checked with exact integer arithmetic in a new test (tests/foundations-math.test.mjs, “the Logarithms card’s exact product…”) and noted in CLAIMS.md.


**Facts preserved.** Every number (1, 2, 4, 8, 3, 10, 100, 50, 120–130, 20 µPa, 120, 400, 0.01, 800, 4, Module 5), every formula (log₂ 8 = 3, log_b x = k, bᵏ = x, log(ab) = log a + log b, f(a × b) = f(a) + f(b), f(x) = x, 3 × 4 = 12, 3 + 4 = 7), the Derived and Convention tags, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions (8 is mentioned twice more, in the trip-up paragraph).


## Σ notation (`m00-sigma`)

**Mode:** AB Bridge (basis: study, abstract only, Zazkis). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 965 | 8 | 8.3 | 1 |
| After | 1082 | 12 | 11.1 | 8 |


#### Tagline

| Before | After |
|---|---|
| Σ is a loop that adds: run the counter, work out each term, total them. | Σ is a loop that adds: run the counter, work out each term, and total them. |

**What changed.** “and” added before “total them”. Same claim.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Think of a shop receipt. To get the total you go down the lines and add each price. A sum written with the Greek capital letter Σ (sigma) is that same instruction, packed small.<br><br>Under the Σ sits a counter, called the index, and where it starts. Above it sits where the counter stops. To the right is the recipe for each term. For example:<br><br>i=1∑4i2=12+22+32+42<br><br>It reads “add up i squared, for i from 1 to 4”. | Think of a shop receipt. To get the total, you go down the lines and add each price. Now imagine writing that instruction once, however long the list is. A sum written with the Greek capital letter Σ (read it “sigma”) does exactly that: it’s the receipt’s instruction, packed small.<br><br>(Where the receipt picture breaks: a receipt lists every price, and the prices follow no pattern. Σ gives one recipe, and the recipe works out each term for you.)<br><br>Under the Σ sits a counter, called the index, and where it starts. The counter is a labelled box like the ones in Variables, except that Σ fills it for you: first with the start value, then the next whole number, and so on. Above the Σ sits where the counter stops. To the right is the recipe for each term. For example:<br><br>i=1∑4i2=12+22+32+42<br><br>Read it aloud as “add up i squared, for i from 1 to 4”. The left side is the compact form; the right side is the receipt written out line by line. They’re the same sum. |

**What changed.** Same receipt, then “imagine writing that instruction once, however long the list is”. Σ is read aloud (“read it “sigma””). A new line says where the receipt breaks. The index is linked back to the Variables box. A new sentence connects the compact and the expanded forms (the AB side-by-side rule).

**CHECK.** “Σ fills it for you: first with the start value, then the next whole number, and so on.” New statement that the index steps by 1. True for the notation used on this card.

**CHECK.** “a receipt lists every price, and the prices follow no pattern. Σ gives one recipe.” Matches stage 5’s existing advice (no pattern: list them).


#### Stage 5 Why and when

| Before | After |
|---|---|
| Without Σ you would write “a₁ + a₂ + … + a₁₀₀₀” and hope the reader fills in the dots correctly. Σ states the rule exactly and works for any length, including a length n that is not yet known.<br><br>Use it for adding a family of terms that follow one recipe. If the terms have no pattern, just list them. If a stop value is below the start, the sum is empty and equals 0. | Why not write the dots? Without Σ you’d write “a₁ + a₂ + … + a₁₀₀₀” and hope the reader fills in the dots correctly. Σ states the rule exactly and works for any length, including a length n that isn’t known yet.<br><br>Reach for it when you’re adding a family of terms that follow one recipe. If the terms have no pattern, list them instead. One edge case: if a stop value is below the start, the sum is empty and equals 0. |

**What changed.** Opens with a question asked aloud (“Why not write the dots?”). “just list them” became “list them instead”. The empty-sum rule is unchanged, introduced as “One edge case”.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ◆ Convention<br><br>The idea, a loop that adds terms, is not optional: any long sum needs some way to say “continue the pattern”. The symbols are a Convention: Σ for “sum”, i as the usual counter, start below and stop above. A book could swap them, and some do write the range after the symbol. What matters is that the rule, the start and the stop are all stated. | ◆ Convention<br><br>Write enough long sums by hand and you’ll soon need some way to say “continue the pattern”, so the idea, a loop that adds terms, isn’t optional. The symbols are a Convention: Σ for “sum”, i as the usual counter, start below and stop above. A book could swap them, and some do write the range after the symbol. What matters is that the rule, the start and the stop are all stated. |

**What changed.** Told as experience (“Write enough long sums by hand and you’ll soon need some way to say “continue the pattern””). The Convention tag and the content are unchanged.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| Two Σ's carry most of the load. The dot product of a list of weights with a list of inputs is a sum of products: with w = (2, −1, 3) and x = (4, 5, 1), it is 2·4 + (−1)·5 + 3·1 = 6. A neuron computes this, and attention scores in a transformer are dot products too (Module 2).<br><br>The second is the loss. The total surprise of a text is the sum of −log₂ p over its tokens. For three tokens with probabilities ½, ¼ and ⅛ that is 1 + 2 + 3 = 6 bits, or 2 bits per token on average. Dividing by the number of tokens is the idea behind the per-token training loss for next-token prediction.<br><br>Simplified. Real training losses are usually reported in nats (natural logs) and averaged over many tokens and many texts, but the structure is the same: a sum of a per-token term. | In a language model, two Σ's carry most of the load. The dot product of a list of weights with a list of inputs is a sum of products: with w = (2, −1, 3) and x = (4, 5, 1), it is 2·4 + (−1)·5 + 3·1 = 6. A neuron computes this, and attention scores in a transformer are dot products too (Module 2).<br><br>The second is the loss. The total surprise of a text is the sum of −log₂ p over its tokens. For three tokens with probabilities ½, ¼ and ⅛ that is 1 + 2 + 3 = 6 bits, or 2 bits per token on average. Dividing by the number of tokens is the idea behind the per-token training loss for next-token prediction.<br><br>Simplified. Real training losses are usually reported in nats (natural logs) and averaged over many tokens and many texts, but the structure is the same: a sum of a per-token term. |

**What changed.** “Two Σ's carry most of the load” now opens “In a language model, …”. Everything else is unchanged.


**Facts preserved.** Every number (1, 2, 3, 4, 1000 in the subscript, the dot-product vectors, ½, ¼, ⅛, 0), every formula (Σ i² = 1² + 2² + 3² + 4², the dot product, −log₂ p), the Convention tag, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions.


## Ratios, percentages and averages (`m00-ratios`)

**Mode:** A Foundation (basis: judgement); compact card. **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 607 | 6 | 9.9 | 2 |
| After | 655 | 7 | 10.7 | 5 |


#### Tagline

| Before | After |
|---|---|
| Compare by dividing; summarise by averaging. | Compare two amounts by dividing; summarise a list by averaging. |

**What changed.** Says what is compared and what is summarised (“two amounts”, “a list”). Same claim.


#### Stage 1 Meaning

| Before | After |
|---|---|
| A ratio compares two amounts by dividing: 3 cups of flour to 1 cup of water is a ratio of 3 to 1. A percentage is a ratio written out of 100: 25% means 15 out of 60.<br><br>An average squeezes a list into one number. The mean shares the total out evenly; the median is the middle value of the sorted list. They answer different questions. | Say a bread recipe uses 3 cups of flour to 1 cup of water. Double the batch or halve it, and the amounts change, but the balance between flour and water doesn’t. That balance is a ratio: it compares two amounts by dividing, here 3 to 1. A percentage is a ratio written out of 100: 25% means 15 out of 60.<br><br>An average squeezes a whole list into one number, and there’s more than one way to do it. The mean shares the total out evenly; the median is the middle value of the sorted list. They answer different questions. |

**What changed.** Opens with the brief’s scaled recipe, using the card’s own 3 cups to 1 (no new numbers): double or halve the batch and the balance stays. Then the ratio definition, unchanged in content. “there’s more than one way to do it” added before mean and median.

**CHECK.** “Double the batch or halve it, and the amounts change, but the balance between flour and water doesn’t.” New sentence; it states that scaling both amounts keeps the ratio. True. No new numbers (doubling and halving are words).

**CHECK.** The recipe is literal, not an analogy, so it carries no “where it breaks” note.


#### Stage 5 Why and when

| Before | After |
|---|---|
| Ratios and percentages let you compare things of different sizes: 30 out of 40 and 60 out of 100 can be put side by side. Averages let you describe a pile of numbers with one. Without them, comparing needs the whole raw list.<br><br>Use the mean for fairly symmetric data and when the total matters; use the median when a few extreme values would mislead. An outlier is such a value. | Ratios and percentages let you compare things of different sizes: 30 out of 40 and 60 out of 100 can be put side by side. Averages let you describe a pile of numbers with one. Without them, comparing needs the whole raw list.<br><br>Use the mean for fairly symmetric data and when the total matters; use the median when a few extreme values would mislead. An outlier is such a value. |

**What changed.** Unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ◆ Convention ● Motivated<br><br>“Out of 100” is a Convention: we could have used out of 10 or 1,000. Choosing the mean or the median is Motivated by the question: the mean when you care about the total, the median when you care about the typical case. There is no single correct average. | ◆ Convention ● Motivated<br><br>“Out of 100” is a Convention with no deep reason behind it: we could have used out of 10 or 1,000. Choosing between the mean and the median is Motivated by your question: the mean when you care about the total, the median when you care about the typical case. There’s no single correct average. |

**What changed.** “Out of 100” is now said to be “a Convention with no deep reason behind it”; “the question” became “your question”; “There’s no single correct average”. Both tags and the content are unchanged.

**CHECK.** “with no deep reason behind it” is a judgement that restates the Convention tag (we could have used 10 or 1,000).


#### Stage 7 In an LLM

| Before | After |
|---|---|
| A training or validation loss is a mean: the per-token loss averaged over the tokens (and texts) in a batch. Benchmark scores are usually percentages: correct answers as a share of all questions. The link is direct, but the details of which tokens are averaged and how vary between training setups. | In a language model, a training or validation loss is a mean: the per-token loss averaged over the tokens (and texts) in a batch. Benchmark scores are usually percentages: correct answers as a share of all questions. The link is direct, but the details of which tokens are averaged and how vary between training setups. |

**What changed.** Now opens “In a language model, …”. Everything else is unchanged, including “The link is direct, but …”.


**Facts preserved.** Every number (3, 1, 15, 60, 100, 30, 40, 10, 1,000), the calc, the Convention and Motivated tags and the glossary terms (ratio, percentage, mean, median, outlier) are unchanged. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions (100 is mentioned once more, in “Why 100?”).


## Sine and cosine (`m00-trig`)

**Mode:** AB Bridge (basis: thin, mostly judgement); compact card. **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 778 | 4 | 5.1 | 1 |
| After | 935 | 6 | 6.4 | 2 |


#### Tagline

| Before | After |
|---|---|
| Two shadows of an arrow turning around a circle. | An arrow turns around a circle, and its two shadows are the cosine and the sine. |

**What changed.** Names the two shadows (“its two shadows are the cosine and the sine”). Same picture.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Draw a circle of radius 1, the unit circle, and an arrow from its centre to a point on the rim. Turn the arrow through an angle θ from the rightward direction. Shine a light from above and from the side: the arrow's shadows on the axes are what we study.<br><br>The horizontal shadow is the cosine, cosθ. The vertical shadow is the sine, sinθ. Angles are measured in degrees (a full turn is 360°) or radians (a full turn is 2π). | Remember the ramp in Slope? For each step along, you went up by some amount. Now take an arrow of length 1 and tilt it. The same two questions apply: how far along does it reach, and how far up?<br><br>Draw a circle of radius 1, the unit circle, and an arrow from its centre to a point on the rim. Turn the arrow through an angle θ (the Greek letter theta) from the rightward direction. Shine a light from above and the arrow casts a shadow on the floor; shine one from the side and it casts a shadow on the wall. Those two shadows, along the axes, are what we study.<br><br>The horizontal shadow, on the floor, is the cosine, cosθ, read “cos theta”. The vertical shadow, on the wall, is the sine, sinθ, read “sine theta”. Angles are measured in degrees (a full turn is 360°) or radians (a full turn is 2π).<br><br>(Where the shadow picture breaks: a real shadow is a length, and it’s never negative. Cosine and sine carry a sign. When the arrow points left of the centre, its floor shadow falls on the left and the cosine is negative; when it points below the centre, the sine is negative.) |

**What changed.** AB opening from an earlier card: the Slope ramp (“how far along, how far up?”), linked back. The brief’s shadows on the floor and the wall replace “from above and from the side”. θ, cos θ and sin θ are read aloud. A new line says where the shadow picture breaks (signs), which the stage 2 widget already shows.

**CHECK.** “Now take an arrow of length 1 and tilt it. The same two questions apply: how far along does it reach, and how far up?” New bridge; the along and up parts are the cosine and sine for an arrow of length 1, which is the unit-circle definition on this card.

**CHECK.** “When the arrow points left of the centre, its floor shadow falls on the left and the cosine is negative; when it points below the centre, the sine is negative.” Added claim, standard for the unit circle; the stage 2 text already says “Watch them change sign as the arrow crosses an axis”.

**CHECK.** “Shine a light from above and the arrow casts a shadow on the floor” assumes the light shines straight down (parallel rays). Not stated, to keep the picture light; say if you want it.


#### Stage 5 Why and when

| Before | After |
|---|---|
| Cosine and sine split a slanted quantity into the part along an axis and the part across it, and they describe anything that cycles. Without them, tilted arrows and repeating waves have no simple handle.<br><br>They suit rotation and oscillation; steady growth or decay needs exponents instead. | Cosine and sine split a slanted quantity into the part along an axis and the part across it, and they describe anything that cycles. Without them, tilted arrows and repeating waves have no simple handle.<br><br>They suit rotation and oscillation. For steady growth or decay, reach for exponents instead. |

**What changed.** The last sentence now reads “For steady growth or decay, reach for exponents instead.” Same content; the first paragraph keeps its original opening.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ● Motivated ◆ Convention<br><br>In a right triangle, “adjacent over hypotenuse” gives cosine for angles up to 90°. Defining it on the unit circle is Motivated: it extends the same idea to every angle, including those past 90°, where the old triangle picture breaks. The unit of angle is a Convention: 360 degrees is a historical choice, while radians are the unit that makes later formulas simplest. | ● Motivated ◆ Convention<br><br>You may have met cosine in a right triangle at school: “adjacent over hypotenuse”. That gives cosine for angles up to 90°, and then the triangle picture breaks, because a right triangle has no room for a bigger angle beside its right angle. Defining cosine on the unit circle is Motivated: it extends the same idea to every angle, including those past 90°. The unit of angle is a Convention: 360 degrees is a historical choice, while radians are the unit that makes later formulas simplest. |

**What changed.** Opens from school (“You may have met cosine in a right triangle at school”) and says why the triangle picture stops at 90° before the Motivated step. Both tags and the Convention sentence are unchanged.

**CHECK.** “a right triangle has no room for a bigger angle beside its right angle.” New reason. True: the other two angles of a right triangle add to 90°, so each is less than 90°.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| Cosine is how we compare vectors: cosine similarity of two vectors is the cosine of the angle between them, built from the dot product (Module 2).<br><br>Sine and cosine also appear directly. The original Transformer added fixed positional encodings made of sines and cosines to its token vectors, so the model can tell positions apart; for position 1, the first pair (the highest frequency, with a wavelength of 2π) is (sin 1, cos 1) = (0.841, 0.54) (Vaswani et al., 2017). The paper also tried learned position vectors and reported nearly identical results.<br><br>Simplified. The full encoding uses many frequencies across the vector (with d_model = 512 in the base model). Many later models use other ways of encoding position. | Cosine is how we compare vectors: cosine similarity of two vectors is the cosine of the angle between them, built from the dot product (Module 2).<br><br>Sine and cosine also appear directly. The original Transformer added fixed positional encodings made of sines and cosines to its token vectors, so the model can tell positions apart; for position 1, the first pair (the highest frequency, with a wavelength of 2π) is (sin 1, cos 1) = (0.841, 0.54) (Vaswani et al., 2017). The paper also tried learned position vectors and reported nearly identical results.<br><br>Simplified. The full encoding uses many frequencies across the vector (with d_model = 512 in the base model). Many later models use other ways of encoding position. |

**What changed.** Unchanged.


**Facts preserved.** Every number (1, 360°, 2π, 90°, the position-encoding values, 512, 2017), the formulas and calc spans, the citation (Vaswani et al., 2017), the Motivated and Convention tags, the Simplified note and the glossary terms are unchanged. Stage 7 is word for word the same. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions.


## Reading mathematical notation (`m00-notation`)

**Mode:** A Foundation (basis: judgement); compact card. **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 587 | 7 | 11.9 | 2 |
| After | 650 | 10 | 15.4 | 4 |


#### Tagline

| Before | After |
|---|---|
| Symbols are shorthand: read them aloud and they become sentences. | Symbols are shorthand: read them aloud and they turn back into sentences. |

**What changed.** “they become sentences” became “they turn back into sentences”. Same claim.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Notation is shorthand, like “tsp” for teaspoon. Each mark is a word or a hint about how to read the symbol next to it. A few turn up everywhere:<br><br>\| Mark \| Read aloud \| Meaning<br><br>\| x3 \| “x sub 3” \| a subscript picks the third entry<br><br>\| y^ \| “y hat” \| a hat marks an estimate or prediction<br><br>\| x∈S \| “x is in S” \| element of a set<br><br>\| ∀i \| “for all i” \| for all: true for every one<br><br>\| x \| “bold x” \| a vector: a list of numbers<br><br>\| R \| “the reals” \| the real numbers | You already read shorthand. A recipe says “tsp” and you think “teaspoon” without stopping. Maths notation works the same way: each mark is a word, or a hint about how to read the symbol next to it.<br><br>(Where the recipe picture breaks: “tsp” means teaspoon in every kitchen, but a maths mark can mean different things in different books.)<br><br>A few marks turn up everywhere. Here’s each one, with how to read it aloud:<br><br>\| Mark \| Read aloud \| Meaning<br><br>\| x3 \| “x sub 3” \| a subscript picks the third entry<br><br>\| y^ \| “y hat” \| a hat marks an estimate or prediction<br><br>\| x∈S \| “x is in S” \| element of a set<br><br>\| ∀i \| “for all i” \| for all: true for every one<br><br>\| x \| “bold x” \| a vector: a list of numbers<br><br>\| R \| “the reals” \| the real numbers |

**What changed.** Opens with shorthand you already read (“tsp”), then says notation works the same way, with a line on where the recipe picture breaks. The table is unchanged; its lead-in now says it gives each mark read aloud.

**CHECK.** “a maths mark can mean different things in different books.” Matches stage 6 (“Books differ”) and CLAIMS.md (“books differ” is stated on the page).


#### Stage 5 Why and when

| Before | After |
|---|---|
| Notation packs a long sentence into a line so you can see the structure at a glance. Without it, a formula about a thousand numbers would be a thousand words.<br><br>It only helps if you can read it, so when stuck, translate the line into words one mark at a time. | Notation packs a long sentence into a line, so you can see the structure at a glance. Without it, a formula about a thousand numbers would be a thousand words.<br><br>It only helps if you can read it, so when you’re stuck, translate the line into words one mark at a time. |

**What changed.** A comma added before “so”, and “when stuck” became “when you’re stuck”. Same content.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ◆ Convention<br><br>Every mark here is a Convention. Books differ: some draw vectors with an arrow instead of bold, some number entries from 0. Check the notation page of whatever you are reading. | ◆ Convention<br><br>Every mark here is a Convention: people agreed on it, and not everyone agreed the same way. Some books draw vectors with an arrow instead of bold, and some number entries from 0. When you open a new book or paper, check its notation page first. |

**What changed.** “Every mark here is a Convention: people agreed on it, and not everyone agreed the same way.” The two examples are unchanged; the advice now reads “When you open a new book or paper, check its notation page first.”

**CHECK.** “check its notation page first” assumes the book or paper has one. The old text made the same assumption (“Check the notation page of whatever you are reading”).


#### Stage 7 In an LLM

| Before | After |
|---|---|
| The link is conceptual: papers about language models are written in this notation, with data as xᵢ, predictions as ŷ and vectors in bold, so reading it is a prerequisite for reading them. Nothing about a model changes with the notation. | The link is conceptual: papers about language models are written in this notation, with data as xᵢ, predictions as ŷ and vectors in bold, so reading it is a prerequisite for reading them. Nothing about a model changes with the notation. |

**What changed.** Unchanged.


**Facts preserved.** Every number (3, 0), the table (every mark, reading and meaning), the Convention tag and the glossary terms are unchanged. Stage 7 is word for word the same. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions.
