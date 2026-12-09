# Module 0 voice rewrite: before and after

Nine Module 0 cards (every card except Variables, which was rewritten in the pilot), rewritten in the voice of `docs/VOICE.md`, each in the mode its `voice` field in `data/course.json` gives and following its entry in `docs/CARD-BRIEFS.md`. Branch `voice-m00`. The original text is taken from commit `24b6931` (what is on `main`).

**Scope.** Tagline and stages 1, 5, 6 and 7 only. Objectives, stages 2 to 4, takeaways, Teach it, numbers, TeX, citations, provenance tags, glossary spans, widgets and check answers are untouched. One exception, agreed in advance: the Equations stage 6 reveal reasoning now says “which is why it’s tagged Derived” instead of “which is why this card is tagged Derived”.

**How to read it.** Each part shows the old text on the left and the new on the right, as the page renders with JavaScript on (`tools/export-text.mjs`; symbol lists under formulas are left out). “CHECK” marks a new judgement or an added claim, or a place where the meaning, not only the wording, could have shifted. A trip-up is named only where the brief documents one; where the brief says “find in reader test”, none is invented.

**Metrics** come from `tools/export-text.mjs` on the rendered page, so they include objectives, takeaways, Teach it and checks, which did not change.

**Rules applied on every card.** Process talk removed (“the widget”, “this card”); “just” removed; contractions in prose, none in definitions, formulas or stage 7 claims; every analogy says where it breaks; symbols read aloud when introduced; backward links only (Variables, Slope, Exponents). Module mentions inside Simplified notes are precision statements and do not count toward the one-signpost limit (`docs/VOICE.md` section 12, refined in this branch).

**CLAIMS.md.** No claim’s wording changed in stage 7 or elsewhere, so `docs/CLAIMS.md` is not edited. New judgements and added claims are listed below as CHECK items instead.


## Equations (`m00-equations`)

**Mode:** A Foundation (basis: judgement). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1422 | 22 | 15.5 | 1 |
| After | 1469 | 27 | 18.4 | 13 |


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
| ✓ Derived<br><br>- The requirement. Say “the two parts always total 4” without choosing numbers.<br><br>- Obvious candidates. List the pairs (0 and 4, 1 and 3, …). Or describe it in a sentence.<br><br>- Why they fail. A list never ends once fractions are allowed, and a sentence cannot be calculated with.<br><br>Before you continue, predict: how many equations do you think you need to pin down both x and y?<br><br>▸ I have made my prediction: show the reasoning<br><br>Each equation removes one degree of freedom. Two unknowns start with two free choices. One equation ties them, leaving one free choice (slide x and y follows). A second independent equation removes the last one. So you need as many independent equations as unknowns. That count is forced by the requirement, which is why this card is tagged Derived. The symbol “=” itself is notation we agree on. | ✓ Derived<br><br>Suppose you had to find a way to write down the two-glasses rule yourself. Here’s how the search goes.<br><br>- The requirement. Say “the two parts always total 4” without choosing numbers.<br><br>- Obvious candidates. You could list the pairs (0 and 4, 1 and 3, …). Or you could describe the rule in a sentence.<br><br>- Why they fail. A list never ends once fractions are allowed, and you can’t calculate with a sentence.<br><br>Before you continue, predict: how many equations do you think you need to pin down both x and y?<br><br>▸ I have made my prediction: show the reasoning<br><br>Each equation removes one degree of freedom. Two unknowns start with two free choices. One equation ties them, leaving one free choice (slide x and y follows). A second independent equation removes the last one. So you need as many independent equations as unknowns. That count is forced by the requirement, which is why it’s tagged Derived. The symbol “=” itself is notation we agree on. |

**What changed.** A one-line invitation before the list (“Suppose you had to find a way to write down the two-glasses rule yourself”). Bold labels, the Derived tag, the prediction prompt and the reveal logic are unchanged. The reveal’s “this card is tagged Derived” is now “it’s tagged Derived” (agreed in advance).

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
| After | 1281 | 28 | 21.9 | 7 |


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
| Naming a rule lets us treat “how the output depends on the input” as one object that we can draw, compare, combine and improve. Without the idea you would have only a pile of separate facts.<br><br>It fits whenever each input has a single predictable output. It does not fit a rule where the same input can give different outcomes, such as a dice roll. For that you describe a spread of possible outputs with probabilities (Module 5). | Why give a rule a name? Because then “how the output depends on the input” becomes one object you can draw, compare, combine and improve. Without the idea you’d have only a pile of separate facts.<br><br>Reach for a function whenever each input has a single predictable output. It doesn’t fit a rule where the same input can give different outcomes, such as a dice roll. For that you describe a spread of possible outputs with probabilities (Module 5). |

**What changed.** Opens with a question asked aloud (“Why give a rule a name?”) and “Reach for a function whenever…”. The dice-roll limit and the Module 5 pointer are unchanged.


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

**Mode:** A Foundation (basis: study, slope held as several separate conceptions). **Trip-up named:** “slope often gets learned as three separate ideas … They’re the same number seen three ways.”

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1005 | 13 | 12.9 | 1 |
| After | 1145 | 20 | 17.5 | 6 |


#### Tagline

| Before | After |
|---|---|
| A straight line changes by the same amount for every equal step across. | A straight line goes up (or down) by the same amount for every equal step across. |

**What changed.** “changes by the same amount” became “goes up (or down) by the same amount”, so the negative case is not lost.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Walk up a ramp. For every step you take forward, you rise by the same amount. How steep the ramp is, how much you go up per step forward, is its slope: a steady rate of change. Where the ramp starts, its height at the very beginning, is the intercept.<br><br>A linear function packs both facts into one rule:<br><br>y=mx+b<br><br>Here m is the slope (rise per step across), b is the intercept (the height at x = 0), x is the step count and y the height. | Picture yourself walking up a ramp. Every step forward lifts you by the same amount. That steady lift per step is the ramp’s slope. Where the ramp starts, its height before you take a single step, is the intercept.<br><br>Here’s where people trip: slope often gets learned as three separate ideas. There’s steepness (how hard the climb feels), rise over run (how far up for how far along), and rate of change (how fast your height changes as you move forward). They’re the same number seen three ways. A steeper ramp lifts you more for each step of run, and that lift per step is exactly the rate at which your height changes.<br><br>(Where the ramp picture breaks: a ramp you walk up only goes up. A slope can also be negative, when the line goes down as you move to the right.)<br><br>A linear function packs both facts into one rule:<br><br>y=mx+b<br><br>Read it aloud as “y equals m x plus b”. Here m is the slope (rise per step across), b is the intercept (the height at x = 0), x is the step count and y is the height. |

**What changed.** Same ramp, said to the reader. The rate-of-change term moves into a new paragraph that names the trip-up and shows steepness, rise over run and rate of change together, as the brief asks. A new line says where the ramp breaks. y = mx + b is read aloud.

**CHECK.** “There’s steepness (how hard the climb feels), rise over run (how far up for how far along), and rate of change (how fast your height changes as you move forward). They’re the same number seen three ways.” New wording of the brief’s trip-up. “How hard the climb feels” is an everyday gloss for steepness, not a definition.

**CHECK.** “A slope can also be negative, when the line goes down as you move to the right.” Added claim; standard, and the stage 2 slider allows it.

**CHECK.** “its height before you take a single step” replaces “its height at the very beginning”; the formula line still says “the height at x = 0”.


#### Stage 5 Why and when

| Before | After |
|---|---|
| A straight line is the simplest relationship that still has a direction and a size. It is the baseline we compare other shapes to. Zoom in far enough on almost any smooth curve and it looks like a line, which is the idea behind derivatives (Module 4).<br><br>It does not fit processes where the step depends on the current size, or where an effect levels off. | Why care so much about straight lines? A straight line is the simplest relationship that still has a direction and a size, so it’s the baseline we compare other shapes to. Zoom in far enough on almost any smooth curve and it looks like a line, which is the idea behind derivatives (Module 4).<br><br>It doesn’t fit processes where the step depends on the current size, or where an effect levels off. |

**What changed.** Opens with a question asked aloud (“Why care so much about straight lines?”); two sentences joined with “so”. The Module 4 pointer and the limit are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. Each equal step across changes the height by the same amount, m.<br><br>- Start. At x = 0 the height is b.<br><br>- Take steps. After 1 step: b + m. After 2 steps: b + m + m.<br><br>Predict: what is the height after x steps?<br><br>▸ I have made my prediction: show the reasoning<br><br>After x steps you have added m exactly x times to b, so the height is b + x copies of m, which is mx + b. Nothing else is possible if every step adds the same amount, so the formula is forced: it is Derived. | ✓ Derived<br><br>Suppose all you knew about a line was this: every step across changes the height by the same amount. Can you work out its formula?<br><br>- The requirement. Each equal step across changes the height by the same amount, m.<br><br>- Start. At x = 0 the height is b.<br><br>- Take steps. After 1 step: b + m. After 2 steps: b + m + m.<br><br>Predict: what is the height after x steps?<br><br>▸ I have made my prediction: show the reasoning<br><br>After x steps you have added m exactly x times to b, so the height is b + x copies of m, which is mx + b. Nothing else is possible if every step adds the same amount, so the formula is forced: it is Derived. |

**What changed.** A one-line invitation (“Suppose all you knew about a line was this… Can you work out its formula?”). The three steps, the Derived tag, the prediction and the reveal are unchanged.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| A single artificial neuron computes a weighted sum plus a bias. With one input it is exactly this line:<br><br>z=wx+b<br><br>The weight w plays the role of the slope and the bias b plays the role of the intercept. With many inputs the same pattern becomes a sum of weight times input over all the inputs, plus the bias. Transformer layers are built from such weighted sums (Vaswani et al., 2017).<br><br>Simplified. Most units apply an activation function after this step, which bends the output. We meet that in Module 10. “Neuron” is a metaphor; the unit is just this formula. | A single artificial neuron computes a weighted sum plus a bias. With one input it is exactly this line:<br><br>z=wx+b<br><br>The weight w plays the role of the slope and the bias b plays the role of the intercept. With many inputs the same pattern becomes a sum of weight times input over all the inputs, plus the bias. Transformer layers are built from such weighted sums (Vaswani et al., 2017).<br><br>Simplified. Most units apply an activation function after this step, which bends the output. We meet that in Module 10. “Neuron” is a metaphor; the unit is this formula and nothing more. |

**What changed.** In the Simplified note, “the unit is just this formula” became “the unit is this formula and nothing more” (“just” is on the drop list). The rest of stage 7, including the Module 10 pointer and the Vaswani et al. citation, is unchanged.


**Facts preserved.** Every number (0, 1, 2, the Module 4 and Module 10 pointers, 2017), every formula (y = mx + b, z = wx + b), the citation (Vaswani et al., 2017), the Derived tag, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 24b6931: no differences, no exceptions.
