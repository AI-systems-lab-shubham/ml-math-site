# Module 1 voice rewrite: before and after

The eight Module 1 cards, rewritten in the voice of `docs/VOICE.md`, each in the mode its `voice` field in `data/course.json` gives and following its entry in `docs/CARD-BRIEFS.md`. Branch `voice-m01`. The original text is taken from commit `2c9ace7` (what is on `main`, including the Module 0 rewrite).

**Scope.** Tagline and stages 1, 5, 6 and 7 only. Objectives, stages 2 to 4, takeaways, Teach it, numbers, TeX, citations, provenance tags, glossary spans, widgets and check answers are untouched. Agreed exceptions: minimal edits to three stage 6 reveals and one explain-back prompt (Combining vectors, Matrices, Matrix multiplication) to remove process talk (“just”, “this card”, “the widget” became “the picture above”); a separate correctness commit (section near the end) that also touches one objective and one stage 3 rule on Linear transformations and two reveals; and the Module 1 review (last section), which also edits the Matrix multiplication takeaway.

**How to read it.** Each part shows the old text on the left and the new on the right, taken from the page HTML (calc spans are shown as ⟨calc: name⟩; their values come from tested code and did not change). “CHECK” marks a new judgement or an added claim, or a place where the meaning, not only the wording, could have shifted. A trip-up is named only where the brief documents one (Vectors); where the brief says “find in reader test”, none is invented.

**Metrics** come from `tools/export-text.mjs` on the rendered page, so they include objectives, takeaways, Teach it and checks, which did not change.

**Rules applied on every card.** Process talk removed; “just” removed; contractions in prose, none in definitions, formulas or stage 7 claims; every analogy says where it breaks; symbols read aloud when introduced; backward links only. Module mentions inside Simplified notes are precision statements and do not count toward the one-signpost limit.

**Pre-check of the old text.** Every number in the tagline and stages 1, 5, 6 and 7, and the code behind every data-calc span on these pages, was recomputed before rewriting (with `assets/js/linalg-math.mjs` and by hand). No number was wrong. Three statements were loose or wrong and are corrected in the rewrite (each marked CHECK below): Combining vectors stage 5 (“the only two things a vector space needs”), Matrix multiplication stage 6 step 4 (unclear derivation), and Linear transformations stage 1 (said grid squares stay parallelograms under a projection). A fourth, Matrix multiplication stage 1 (“as in most machine-learning texts”), could not be checked and is softened. (The rewrite also re-credited the row view in Systems stage 6 from Matrices to Matrix multiplication; the Module 1 review found the original credit was right and reverted it.)

**Opener variety (`docs/VOICE.md` section 6).** Stage 5 opens with a “Why …?” question only on Matrices and Systems; stage 6 opens with “Suppose …” only on Combining vectors and Matrix multiplication. Stage 1 opens with a question on Transpose and Span only, and no card opens with “Picture …”.


## Vectors: arrows and lists (`m01-vectors`)

**Mode:** A Foundation (basis: judgement). **Trip-up named:** “the arrow and the list aren’t two things that happen to go together. They’re one object, seen two ways.” (from the brief).

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1438 | 14 | 9.7 | 1 |
| After | 1536 | 19 | 12.4 | 8 |


#### Tagline

| Before | After |
|---|---|
| A vector is a list of numbers in a fixed order. With two or three entries it is also an arrow. | A vector is a list of numbers in a fixed order. With two or three entries, you can also draw it as an arrow. |

**What changed.** “it is also an arrow” became “you can also draw it as an arrow”. Same claim.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Tell a friend where a hidden treasure is: “walk 3 steps east, then 2 steps north”. Two numbers, in a fixed order, describe the whole trip. The list (3, 2) is a vector. Swap the order and you get (2, 3), a different trip.<br><br>The same trip is also an arrow. Start at the origin, draw a straight arrow to the point 3 across and 2 up. Two pictures, one object: the list is easy to calculate with, the arrow is easy to see.<br><br>Each number in the list is a component (or entry), found by its position. Counting from 1, the vector below has entries v₁, v₂, …, vₙ, and n is its dimension: how many numbers it holds.<br><br>v = (v₁, v₂, …, vₙ) | Say you’ve buried treasure and want to tell a friend where it is: “walk 3 steps east, then 2 steps north”. Two numbers, in a fixed order, describe the whole trip. The list (3, 2) is a vector. Swap the order and you get (2, 3), a different trip.<br><br>The same trip is also an arrow. Start at the origin and draw a straight arrow to the point 3 across and 2 up. The list is easy to calculate with; the arrow is easy to see.<br><br>Here’s where people trip: the arrow and the list aren’t two things that happen to go together. They’re one object, seen two ways. Each number in the list says how far the arrow reaches in one direction, and the arrow shows where the list takes you.<br><br>(Where the treasure-map picture breaks: a real walk can wind along paths. The vector keeps only the straight step from where you start to where you end up.)<br><br>Each number in the list is a component (or entry), found by its position. Counting from 1, the vector below has entries v₁, v₂, …, vₙ. Read v₁ aloud as “v sub 1”: the first entry. The count n is its dimension: how many numbers it holds.<br><br>v = (v₁, v₂, …, vₙ) |

**What changed.** The brief’s step on a map is kept (the treasure trip), said to the reader (“Say you’ve buried treasure…”). A new paragraph names the brief’s trip-up and says how the two pictures connect. A new line says where the map picture breaks. v₁ is read aloud. “Two pictures, one object” moved into the trip-up paragraph.

**CHECK.** “Each number in the list says how far the arrow reaches in one direction, and the arrow shows where the list takes you.” New sentence; it restates the existing “draw a straight arrow to the point 3 across and 2 up”.

**CHECK.** “a real walk can wind along paths. The vector keeps only the straight step from where you start to where you end up.” Added; consistent with Teach it (“Moving an arrow without turning it does not change what it means as a displacement”).


#### Stage 5 Why and when

| Before | After |
|---|---|
| One name for a whole list lets you write one rule that works on every entry at once. Without it, a record with 512 numbers would need 512 names.<br><br>Use a vector when position carries meaning and the entries belong together. Be careful when the entries use different units, such as an age and an income: the list is still a fine record, but the arrow picture and the idea of “how far apart” then mix unlike things.<br><br>What carries over to many dimensions. Everything we do with entries (adding, scaling, taking dot products) works for any dimension. What cannot be drawn: more than three entries. So the arrow is a way to build intuition, not a requirement. | Give a whole list one name, and you can write one rule that works on every entry at once. Without it, a record with 512 numbers would need 512 names.<br><br>Reach for a vector when position carries meaning and the entries belong together. Be careful when the entries use different units, such as an age and an income: the list is still a fine record, but the arrow picture and the idea of “how far apart” then mix unlike things.<br><br>What carries over to many dimensions. Everything we do with entries (adding, scaling, taking dot products) works for any dimension. What cannot be drawn: more than three entries. So the arrow is a way to build intuition, not a requirement. |

**What changed.** Starts with the point (“Give a whole list one name, and you can write one rule…”); “Use a vector when” became “Reach for a vector when”. The units caution and the many-dimensions paragraph are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ◆ Convention<br><br>Both the list and the arrow are choices of how to write down the same trip. We write the entries in a column or a row, number them from 1, and write bold or with an arrow on top. None of that is forced; another book can do it differently and the maths is unchanged. What is not a choice is that the order of entries must be fixed, or you could not compare two vectors. | ◆ Convention<br><br>Nothing forces the way we write a vector down. The list and the arrow are both choices of how to record the same trip. We write the entries in a column or a row, number them from 1, and write the name in bold or with an arrow on top. Another book can do any of that differently, and the maths doesn’t change. What isn’t a choice is that the order of entries must be fixed, or you couldn’t compare two vectors. |

**What changed.** Opens with the point (“Nothing forces the way we write a vector down.”). “write bold” became “write the name in bold”; contractions added. The Convention tag and the one non-choice (fixed order) are unchanged.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| A language model does not work with words directly. It first turns each token into a vector of numbers, called an embedding. In the original Transformer base model that vector has ⟨calc: dModel⟩ entries (Vaswani et al., 2017, §3.4 and Table 3).<br><br>Made-up illustration numbers, not real model weights. A token such as “cat” might be stored as a list like ⟨calc: embText⟩. That is only ⟨calc: embDim⟩ entries instead of ⟨calc: dModel⟩, and the numbers are invented to show the shape of the idea.<br><br>Simplified. The embedding values are learned during training. Individual entries do not have a neat meaning you can read off, such as “catness”. The useful fact is that the list is a vector, so the rules of this module apply to it. | A language model does not work with words directly. It first turns each token into a vector of numbers, called an embedding. In the original Transformer base model that vector has ⟨calc: dModel⟩ entries (Vaswani et al., 2017, §3.4 and Table 3).<br><br>Made-up illustration numbers, not real model weights. A token such as “cat” might be stored as a list like ⟨calc: embText⟩. That is only ⟨calc: embDim⟩ entries instead of ⟨calc: dModel⟩, and the numbers are invented to show the shape of the idea.<br><br>Simplified. The embedding values are learned during training. Individual entries do not have a neat meaning you can read off, such as “catness”. The useful fact is that the list is a vector, so the rules of this module apply to it. |

**What changed.** Unchanged.


**Facts preserved.** Every number (3, 2, 1, 512, the calc spans), the formula v = (v₁, v₂, …, vₙ), the citation (Vaswani et al., 2017, §3.4), the Convention tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions (1 is mentioned once more, in “v sub 1”).


## Adding, scaling and combining vectors (`m01-combine`)

**Mode:** A Foundation (basis: judgement). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1443 | 10 | 6.9 | 1 |
| After | 1523 | 12 | 7.9 | 6 |


#### Tagline

| Before | After |
|---|---|
| Two moves build new vectors from old ones: stretch an arrow, and join arrows tip to tail. | Two moves make new vectors from old ones: stretch an arrow, or put arrows tip to tail. |

**What changed.** “build … and join arrows tip to tail” became “make … or put arrows tip to tail”. Same two moves.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Walk 3 blocks east and 1 north. Then walk 1 block west and 2 north. Doing the two walks one after the other is vector addition: put the second arrow where the first one ends, and the total trip is the arrow from the very start to the very end. In numbers, add the first entries together and the second entries together.<br><br>Scaling is doing the same walk several times: twice as far in the same direction, or half as far. A negative number sends you backwards. Every entry is multiplied by the same scalar, which is just the name for an ordinary number when it is used to scale a vector.<br><br>Put the two moves together and you get a linear combination: scale some arrows, then add them.<br><br>c₁a + c₂b | Take two walks, one after the other. First go 3 blocks east and 1 north. Then go 1 block west and 2 north. Doing the two walks in turn is vector addition: put the second arrow where the first one ends, and the total trip is the arrow from the very start to the very end. In numbers, add the first entries together and the second entries together.<br><br>(Where the walking picture breaks: a real walk follows streets and turns corners. An arrow is one straight step, and only where it starts and ends matters.)<br><br>Scaling is doing the same walk several times: twice as far in the same direction, or half as far. A negative number sends you backwards. Every entry is multiplied by the same scalar, which is the name for an ordinary number when it’s used to scale a vector.<br><br>Put the two moves together and you get a linear combination: scale some arrows, then add them. In the formula below, a and b are vectors and c₁ and c₂ are scalars; read it aloud as “c one times a, plus c two times b”.<br><br>c₁a + c₂b |

**What changed.** Opens with the brief’s two walks (“Take two walks, one after the other.”), with the same numbers. A new line says where the walking picture breaks. “which is just the name” lost “just”. The formula is read aloud and its symbols named (a and b vectors, c₁ and c₂ scalars).

**CHECK.** “An arrow is one straight step, and only where it starts and ends matters.” Added; it is the displacement reading the card already uses for tip-to-tail addition.


#### Stage 5 Why and when

| Before | After |
|---|---|
| Adding and scaling are the only two things a vector space needs, and they build a huge family of vectors from a few. A question like “which arrows can I reach from a and b?” is a question about linear combinations.<br><br>Adding vectors (and so linear combinations) needs the same number of entries: you cannot add (1, 2) to (1, 2, 3). Scaling one vector does not. Adding also assumes entries mean the same thing in each vector, position by position.<br><br>Many dimensions. Both rules work unchanged for any number of entries. Only the arrow picture runs out. | Adding and scaling are the two operations a vector space is built on, and they build a huge family of vectors from a few. A question like “which arrows can I reach from a and b?” is a question about linear combinations.<br><br>Adding vectors (and so linear combinations) needs the same number of entries: you can’t add (1, 2) to (1, 2, 3). Scaling one vector doesn’t. Adding also assumes entries mean the same thing in each vector, position by position.<br><br>Many dimensions. Both rules work unchanged for any number of entries. Only the arrow picture runs out. |

**What changed.** Pre-check fix: “Adding and scaling are the only two things a vector space needs” became “the two operations a vector space is built on”. Contractions in the limits paragraph.

**CHECK.** Correction of a loose statement already on main: a vector space needs these two operations and the rules they obey (associativity, a zero vector, distributivity and so on), so “the only two things it needs” overstated it. “The two operations a vector space is built on” is exact. Noted in CLAIMS.md.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. Adding two arrows must give the arrow of doing one walk and then the other.<br><br>- Obvious candidates. Add entry by entry, or multiply entry by entry, or keep the longer arrow.<br><br>- Why most fail. Walk 3 east then 1 east: you must end 4 east, so entries must add. East and north steps do not interfere, so each entry adds on its own.<br><br>Before you continue, predict: what should (3, 2) + (3, 2) be, and what single move gives the same result?<br><br>▸ I have made my prediction: show the reasoning<br><br>Doing the same walk twice gives (6, 4). That is each entry doubled, so doubling is just repeated adding. Scaling by 2 is forced to be “multiply every entry by 2”. Scaling by a fraction is forced the same way (half the walk), and a negative number is forced to mean walking backwards. That is why this card is Derived: addition and scaling fall out of what a walk is. | ✓ Derived<br><br>Suppose you had to invent vector addition yourself, knowing only what a walk is.<br><br>- The requirement. Adding two arrows must give the arrow of doing one walk and then the other.<br><br>- Obvious candidates. You could add entry by entry, multiply entry by entry, or keep the longer arrow.<br><br>- Why most fail. Walk 3 east then 1 east: you must end 4 east, so entries must add. East and north steps don’t interfere, so each entry adds on its own.<br><br>Before you continue, predict: what should (3, 2) + (3, 2) be, and what single move gives the same result?<br><br>▸ I have made my prediction: show the reasoning<br><br>Doing the same walk twice gives (6, 4). That is each entry doubled, so doubling is repeated adding. Scaling by 2 is forced to be “multiply every entry by 2”. Scaling by a fraction is forced the same way (half the walk), and a negative number is forced to mean walking backwards. That is why it’s tagged Derived: addition and scaling fall out of what a walk is. |

**What changed.** A one-line invitation (“Suppose you had to invent vector addition yourself, knowing only what a walk is.”); “Add entry by entry” became “You could add entry by entry”. Agreed exception in the reveal: “doubling is just repeated adding” lost “just”, and “That is why this card is Derived” became “That is why it’s tagged Derived”. The Derived tag, the prediction and the logic are unchanged.

**CHECK.** The reveal is check text. Only “just” and “this card is” changed; every other word of the reasoning is the same.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| - Positions are added to token vectors. The original Transformer adds a position vector to each token's embedding, which works because both have the same dimension (Vaswani et al., 2017, §3.5).<br><br>- Layers add their output to their input. Each sub-layer's output is added to the vector that went into it, then normalised (Vaswani et al., 2017, §3.1). This is vector addition, applied once per sub-layer.<br><br>Made-up illustration numbers, not real model weights. Take a token vector ⟨calc: embText⟩ and a layer output ⟨calc: embUpdate⟩. Their sum is ⟨calc: embSum⟩, entry by entry.<br><br>Simplified. Real vectors have ⟨calc: dModel⟩ entries, and the paper applies layer normalisation after the addition, which this card does not cover. | In the original Transformer, vector addition turns up in two places.<br><br>- Positions are added to token vectors. The original Transformer adds a position vector to each token's embedding, which works because both have the same dimension (Vaswani et al., 2017, §3.5).<br><br>- Layers add their output to their input. Each sub-layer's output is added to the vector that went into it, then normalised (Vaswani et al., 2017, §3.1). This is vector addition, applied once per sub-layer.<br><br>Made-up illustration numbers, not real model weights. Take a token vector ⟨calc: embText⟩ and a layer output ⟨calc: embUpdate⟩. Their sum is ⟨calc: embSum⟩, entry by entry.<br><br>Simplified. Real vectors have ⟨calc: dModel⟩ entries, and the paper applies layer normalisation after the addition, which is not covered here. |

**What changed.** New opening sentence: “In the original Transformer, vector addition turns up in two places.” The stage has exactly two bullets (positions added to token vectors; residual addition), so the count matches. In the Simplified note, “which this card does not cover” became “which is not covered here” (no contraction). Bullets, citations and calcs unchanged.

**CHECK.** “two places” is counted against the bullets on the page, not against the paper; it does not claim the paper adds vectors nowhere else.


#### Explain it back (prompt)

| Before | After |
|---|---|
| In your own words: what does 2a − b mean as a walk, and why do the entries just add? | In your own words: what does 2a − b mean as a walk, and why do the entries add? |

**What changed.** “just” removed (agreed exception). The model answer is unchanged.


**Facts preserved.** Every number (3, 1, 2, 4, 6, the calc spans), the formula c₁a + c₂b, the citations (Vaswani et al., 2017, §3.5 and §3.1), the Derived tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions.


## Matrices: tables and machines (`m01-matrices`)

**Mode:** A Foundation (basis: judgement). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1509 | 14 | 9.3 | 1 |
| After | 1594 | 18 | 11.3 | 9 |


#### Tagline

| Before | After |
|---|---|
| A matrix is a table of numbers. It is also a machine that turns one vector into another. | A matrix is a table of numbers, and also a machine that turns one vector into another. |

**What changed.** Two sentences joined (“A matrix is a table of numbers, and also a machine…”). Same claim.


#### Stage 1 Meaning

| Before | After |
|---|---|
| A bakery's recipe card lists grams of flour and sugar in one loaf, and in one cake. That is a small table with two rows (flour, sugar) and two columns (loaf, cake). A table like this is a matrix. Its shape is rows × columns, so this one is 2×2.<br><br>Now the machine view. Type in how many loaves and cakes you will bake, as the vector (loaves, cakes). Out comes the total flour and sugar. Each column says what one of that product contributes, and you scale it by how many you make. That is exactly “scale some vectors and add”, from the last card.<br><br>The columns also have a picture. The two unit arrows (1, 0) and (0, 1) go in; the matrix sends them to its first and second columns. Every other input is a mix of those two unit arrows, so its output is the same mix of the two columns.<br><br>Mv = v₁(column 1) + v₂(column 2) | You’ve read tables like this before. A bakery's recipe card lists the grams of flour and sugar in one loaf, and in one cake. That’s a small table with two rows (flour, sugar) and two columns (loaf, cake). A table like this is a matrix. Its shape is rows × columns, so this one is 2×2, read “two by two”.<br><br>Now the machine view. Type in how many loaves and cakes you’ll bake, as the vector (loaves, cakes). Out comes the total flour and sugar. Each column says what one of that product contributes, and you scale it by how many you make. That’s exactly “scale some vectors and add”, from Combining vectors.<br><br>(Where the machine picture breaks: a real machine could do almost anything to what you feed it. This one can only scale its columns and add them.)<br><br>The columns also have a picture. The two unit arrows (1, 0) and (0, 1) go in; the matrix sends them to its first and second columns. Every other input is a mix of those two unit arrows, so its output is the same mix of the two columns. Read the formula below as “M times v equals v one times column 1, plus v two times column 2”.<br><br>Mv = v₁(column 1) + v₂(column 2) |

**What changed.** Opens with a table you already read (the brief), keeping the card’s bakery recipe card. “from the last card” is now a backward link to Combining vectors. A new line says where the machine picture breaks. 2×2 and Mv are read aloud. The emphasis on “one” and every term are kept.

**CHECK.** “a real machine could do almost anything to what you feed it. This one can only scale its columns and add them.” Added; it restates stage 5’s rule (doubling the input doubles the output; the output of a sum is the sum of the outputs).


#### Stage 5 Why and when

| Before | After |
|---|---|
| A matrix packs many weighted totals into one object, and lets one symbol, M, stand for the whole machine. Without it you would write a separate formula for each output.<br><br>A matrix machine always obeys two rules: doubling the input doubles the output, and the output for a sum is the sum of the outputs. So it cannot square a number, take a maximum or apply a curve. Those need something else, and a neural network adds them between matrices.<br><br>It also does not need to be square: a 3×2 matrix takes 2 numbers in and gives 3 out. | Why bother packing the numbers into a table? Because a matrix holds many weighted totals in one object, and lets one symbol, M, stand for the whole machine. Without it you’d write a separate formula for each output.<br><br>A matrix machine always obeys two rules: doubling the input doubles the output, and the output for a sum is the sum of the outputs. So it can’t square a number, take a maximum or apply a curve. Those need something else, and a neural network adds them between matrices.<br><br>It also doesn’t need to be square: a 3×2 matrix takes 2 numbers in and gives 3 out. |

**What changed.** Opens with a question asked aloud (“Why bother packing the numbers into a table?”), answered with the old first sentence. Contractions in prose. The two rules, the limits and the 3×2 example are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ● Motivated<br><br>- The requirement. A rule where every output is a fixed weighted total of the inputs.<br><br>- Obvious candidates. A list of formulas, one per output, or a table of the weights.<br><br>- Why the table. The formulas all have the same shape, so only the weights differ. A table of weights holds everything and is easy to compute with.<br><br>Reading the table as columns of arrows comes from the previous card: the input is v₁ copies of one arrow plus v₂ of another. The choice to list rows first, then columns, is a Convention: “2×3” means 2 rows, 3 columns.<br><br>Before you continue, predict: if M sends (1, 0) to (2, 1) and (0, 1) to (−1, 1), where does it send (1, 2)?<br><br>▸ I have made my prediction: show the reasoning<br><br>(1, 2) is 1 copy of (1, 0) plus 2 copies of (0, 1). So the output is 1 copy of (2, 1) plus 2 copies of (−1, 1): ⟨calc: matDefaultOut⟩. This is the default setting of the widget above. | ● Motivated<br><br>How should you write down a rule where every output is a fixed weighted total of the inputs? Here’s how the table wins.<br><br>- The requirement. A rule where every output is a fixed weighted total of the inputs.<br><br>- Obvious candidates. You could write a list of formulas, one per output, or a table of the weights.<br><br>- Why the table. The formulas all have the same shape, so only the weights differ. A table of weights holds everything and is easy to compute with.<br><br>Reading the table as columns of arrows comes from Combining vectors: the input is v₁ copies of one arrow plus v₂ of another. The choice to list rows first, then columns, is a Convention: “2×3” means 2 rows, 3 columns.<br><br>Before you continue, predict: if M sends (1, 0) to (2, 1) and (0, 1) to (−1, 1), where does it send (1, 2)?<br><br>▸ I have made my prediction: show the reasoning<br><br>(1, 2) is 1 copy of (1, 0) plus 2 copies of (0, 1). So the output is 1 copy of (2, 1) plus 2 copies of (−1, 1): ⟨calc: matDefaultOut⟩. This is the default setting of the picture above. |

**What changed.** A one-line question before the steps (“How should you write down a rule where every output is a fixed weighted total of the inputs? Here’s how the table wins.”). “the previous card” is now a backward link to Combining vectors. Agreed exception in the reveal: “the widget above” became “the picture above”. The Motivated tag, the Convention sentence, the prediction and (0, 3) are unchanged.

**CHECK.** “Here’s how the table wins” anticipates step 3 (Why the table). It is a judgement already made by the card (tagged Motivated).


#### Stage 7 In an LLM

| Before | After |
|---|---|
| A layer of a language model multiplies its input vector by a matrix of learned numbers, the weights. Two examples from the original Transformer base model (Vaswani et al., 2017, §3.2 and §3.3):<br><br>- Each attention head builds its query, key and value vectors with learned projections: matrices that turn a ⟨calc: dModel⟩-entry vector into a ⟨calc: dK⟩-entry one. In our column convention that matrix is ⟨calc: qShape⟩, so it has ⟨calc: qEntries⟩ entries. The Transformer paper writes the same matrix as ⟨calc: qShapeRowForm⟩ because it multiplies row vectors; this course uses column vectors, so it appears as ⟨calc: qShape⟩.<br><br>- The feed-forward layer widens a ⟨calc: dModel⟩-entry vector to ⟨calc: dFf⟩ entries with one matrix (⟨calc: ffShape⟩, ⟨calc: ffEntries⟩ entries) and narrows it back with another.<br><br>Simplified. The paper writes row vectors multiplied by matrices on the right (x W), so its matrices are the transposes of the ones here. The entry counts are the same. Biases and the non-linear step between the feed-forward matrices are left out. | A layer of a language model multiplies its input vector by a matrix of learned numbers, the weights. Two examples from the original Transformer base model (Vaswani et al., 2017, §3.2 and §3.3):<br><br>- Each attention head builds its query, key and value vectors with learned projections: matrices that turn a ⟨calc: dModel⟩-entry vector into a ⟨calc: dK⟩-entry one. In our column convention that matrix is ⟨calc: qShape⟩, so it has ⟨calc: qEntries⟩ entries. The Transformer paper writes the same matrix as ⟨calc: qShapeRowForm⟩ because it multiplies row vectors; this course uses column vectors, so it appears as ⟨calc: qShape⟩.<br><br>- The feed-forward layer widens a ⟨calc: dModel⟩-entry vector to ⟨calc: dFf⟩ entries with one matrix (⟨calc: ffShape⟩, ⟨calc: ffEntries⟩ entries) and narrows it back with another.<br><br>Simplified. The paper writes row vectors multiplied by matrices on the right (x W), so its matrices are the transposes of the ones here. The entry counts are the same. Biases and the non-linear step between the feed-forward matrices are left out. |

**What changed.** Unchanged.


**Facts preserved.** Every number (2, 1, 0, 3, 6 and all calc spans), the formula Mv = v₁(column 1) + v₂(column 2), the citation (Vaswani et al., 2017, §3.2 and §3.3), the Motivated tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions (1 and 2 are mentioned once more, in the read-aloud line).


## Matrix-vector and matrix-matrix multiplication (`m01-matmul`)

**Mode:** AB Bridge (basis: thin, one small preliminary study). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1579 | 6 | 3.8 | 1 |
| After | 1871 | 12 | 6.4 | 8 |


#### Tagline

| Before | After |
|---|---|
| Each entry of a product is a row dotted with a column. Chaining two machines is multiplying their matrices. | Put two matrix machines in a row and you get one machine: their product. Each of its entries is a row dotted with a column. |

**What changed.** Leads with the brief’s idea (two machines in a row make one machine, their product), then the row-dotted-with-column rule. Same two facts, in the order the brief asks.


#### Stage 1 Meaning

| Before | After |
|---|---|
| In the last card, each output entry was “a row paired with the input, multiplied entry by entry, then added”. That is the dot product from the Σ card, and the whole recipe is the matrix-vector product: one dot product per row.<br><br>Back to x + y = 4. The one-row matrix [1 1] times the vector (x, y) is the single number x + y. For (x, y) = (1, 3) the product is ⟨calc: eqRowCheck⟩, so that pair solves the equation. Each equation is one row of weights; stack two equations and you have a two-row matrix. See Equations in Module 0.<br><br>Matrix multiplication chains two machines. Feed a vector through B, then through A. The single machine that does both in one go is AB, with vectors written as columns, as in most machine-learning texts. Its entry in row i, column j is the dot product of row i of A with column j of B. Each column of AB is A applied to the matching column of B.<br><br>For the dot products to exist, A must have as many columns as B has rows. Written with shapes, an m×n times an n×p gives m×p.<br><br>(AB)ᵢⱼ = Σₖ AᵢₖBₖⱼ | The Matrices card turned a matrix into a machine: a vector goes in, a vector comes out. Now put two machines in a row, so the first one’s output feeds the second. Is there a single machine that does both in one go? There is, and finding it is what multiplying matrices means.<br><br>(Where the two-machines picture breaks: two real machines in a row can’t always be replaced by one. Two matrix machines always can, because each one only scales and adds.)<br><br>Start with one machine and one vector. In Matrices, each output entry was “a row paired with the input, multiplied entry by entry, then added”. That’s the dot product from the Σ card, and the whole recipe is the matrix-vector product: one dot product per row.<br><br>Back to x + y = 4. The one-row matrix [1 1] times the vector (x, y) is the single number x + y. For (x, y) = (1, 3) the product is ⟨calc: eqRowCheck⟩, so that pair solves the equation. Each equation is one row of weights; stack two equations and you have a two-row matrix. See Equations in Module 0.<br><br>Matrix multiplication chains the two machines. Feed a vector through B, then through A. The single machine that does both in one go is AB, read “A times B”. Notice the order: B acts first, because it sits next to the vector. That’s with vectors written as columns, the usual convention here; some texts, including the Transformer paper, write vectors as rows. The entry of AB in row i, column j is the dot product of row i of A with column j of B.<br><br>So the product has two faces. Its meaning is “do B, then A”. Its procedure is “pair each row of A with each column of B”. They’re the same thing: each column of AB is A applied to the matching column of B, so every column of B is one vector going through the second machine.<br><br>For the dot products to exist, A must have as many columns as B has rows. Written with shapes, an m×n times an n×p gives m×p. In the formula below, read (AB)ᵢⱼ as “the i, j entry of AB”.<br><br>(AB)ᵢⱼ = Σₖ AᵢₖBₖⱼ |

**What changed.** AB opening from an earlier card: the Matrices machine (linked), then two machines in a row, one feeding the next, as the brief asks, before any row-by-column rule. A new line says where the two-machines picture breaks. The old first paragraph (matrix-vector product as one dot product per row) follows, with “the last card” now “In Matrices” and the Σ card linked. The bridge box is unchanged. AB is read aloud, and a new paragraph sets meaning (“do B, then A”) beside procedure (“pair each row of A with each column of B”) and says how they connect. (AB)ᵢⱼ is read aloud.

**CHECK.** “two real machines in a row can’t always be replaced by one. Two matrix machines always can, because each one only scales and adds.” Added. The second half is the card’s own claim (the product AB is one machine); “because each only scales and adds” is the linearity rule from Matrices stage 5.

**CHECK.** “Notice the order: B acts first, because it sits next to the vector.” Added; ABv = A(Bv), stated on the card as (AB)v = A(Bv) in stage 6.

**CHECK.** Pre-check fix: “with vectors written as columns, as in most machine-learning texts” became “with vectors written as columns, the usual convention here; some texts, including the Transformer paper, write vectors as rows”. The old claim could not be checked; the new one matches the Matrices card’s Simplified note (the paper writes x W). CLAIMS.md updated. The takeaway in `data/course.json` now says “with vectors written as columns, the usual convention here” (Module 1 review, last section).

**CHECK.** “every column of B is one vector going through the second machine.” New sentence; it restates the existing “Each column of AB is A applied to the matching column of B” (A acts second).


#### Stage 5 Why and when

| Before | After |
|---|---|
| It lets you fold many chained steps into one machine, and it lets a computer do all the dot products in one regular pattern. Without the rule, “apply B then A” would need to be spelled out every time.<br><br>When it does not fit. The inner sizes must match. The order matters: AB and BA are usually different, and one can exist without the other. Multiplying matching entries of two same-shaped tables is a different operation, so do not confuse the two.<br><br>Cost. An m×n times n×p product takes m·n·p multiplications; the widget shows the count for each example. | You’ll use it whenever one step feeds another. It folds many chained steps into one machine, and it lets a computer do all the dot products in one regular pattern. Without the rule, you’d have to spell out “apply B then A” every time.<br><br>When it does not fit. The inner sizes must match. The order matters: AB and BA are usually different, and one can exist without the other. Multiplying matching entries of two same-shaped tables is a different operation, so don’t confuse the two.<br><br>Cost. An m×n times n×p product takes m·n·p multiplications; the picture above shows the count for each example. |

**What changed.** Opens “You’ll use it whenever one step feeds another.” “the widget shows the count” became “the picture above shows the count”. The limits and the m·n·p cost are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. The product AB must be the machine that does B first, then A: (AB)v = A(Bv) for every v.<br><br>- Obvious candidate. Multiply matching entries of A and B.<br><br>- Why it fails. For P = [[1, 2], [3, 4]] and Q = [[0, 1], [1, 1]], applying Q then P to (1, 0) gives ⟨calc: composedVec⟩. The matching-entries table ⟨calc: entrywiseMatrix⟩ sends (1, 0) to ⟨calc: entrywiseVec⟩. They disagree.<br><br>- Why the row-by-column rule remains. Write out A(Bv). Each entry of the result collects, from each column of B, a weighted sum of A's entries: a row of A paired with a column of B. That rule is forced by the requirement.<br><br>Before you continue, predict: for P and Q above, is PQ the same as QP?<br><br>▸ I have made my prediction: show the reasoning<br><br>PQ is ⟨calc: productMatrix⟩. Swapping the order, as the swap example in the widget shows, changes the answer in general: doing B then A is a different journey from doing A then B. Order matters because the first machine's output is the second machine's input. | ✓ Derived<br><br>Suppose you have two machines, B and then A, and you want the one machine that does both. What would you try first?<br><br>- The requirement. The product AB must be the machine that does B first, then A: (AB)v = A(Bv) for every v.<br><br>- Obvious candidate. The first thing to try: multiply matching entries of A and B.<br><br>- Why it fails. For P = [[1, 2], [3, 4]] and Q = [[0, 1], [1, 1]], applying Q then P to (1, 0) gives ⟨calc: composedVec⟩. The matching-entries table ⟨calc: entrywiseMatrix⟩ sends (1, 0) to ⟨calc: entrywiseVec⟩. They disagree.<br><br>- Why the row-by-column rule remains. Write out A(Bv). Entry i of the result is a weighted total of the entries of v, and the weight on vⱼ is row i of A paired with column j of B. That rule is forced by the requirement.<br><br>Before you continue, predict: for P and Q above, is PQ the same as QP?<br><br>▸ I have made my prediction: show the reasoning<br><br>PQ is ⟨calc: productMatrix⟩. Swapping the order, as the swap example in the picture above shows, changes the answer in general: doing B then A is a different journey from doing A then B. Order matters because the first machine's output is the second machine's input. |

**What changed.** A one-line invitation with the learner’s guess at the pivot (“Suppose you have two machines, B and then A, and you want the one machine that does both. What would you try first?”); step 2 reads “The first thing to try: multiply matching entries”. Pre-check fix in step 4: “Each entry of the result collects, from each column of B, a weighted sum of A’s entries: a row of A paired with a column of B” became “Entry i of the result is a weighted total of the entries of v, and the weight on vⱼ is row i of A paired with column j of B.” Agreed exception in the reveal: “in the widget” became “in the picture above”. The Derived tag, the P and Q example and the prediction are unchanged.

**CHECK.** Step 4: A(Bv)ᵢ = Σₖ Aᵢₖ(Σⱼ Bₖⱼvⱼ) = Σⱼ(Σₖ AᵢₖBₖⱼ)vⱼ, so the weight on vⱼ is row i of A paired with column j of B. Same derivation, stated exactly.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| - Projections and feed-forward layers are matrix products. The query, key and value projections and the two feed-forward matrices all work by matrix multiplication (Vaswani et al., 2017, §3.2 and §3.3). A ⟨calc: ffShape⟩ matrix times one ⟨calc: dModel⟩-entry vector takes ⟨calc: ffMults⟩ multiplications.<br><br>- A large share of the arithmetic. Much of a transformer's computation is matrix multiplication, including these layers and the attention-score step. We do not give a percentage here, since it depends on the model size and the sequence length.<br><br>- Hardware. A GPU can do many independent multiplications and additions at once, which suits the many independent dot products inside a matrix product. This is general public knowledge about why such chips are used, not a statement about any company's systems.<br><br>Simplified. Real systems process many tokens at once, so the right-hand matrix has many columns instead of one. The attention scores multiply two matrices built from the same inputs (Module 2 and Module 10 build this up). | Here is where matrix products show up in a transformer, and why the hardware suits them.<br><br>- Projections and feed-forward layers are matrix products. The query, key and value projections and the two feed-forward matrices all work by matrix multiplication (Vaswani et al., 2017, §3.2 and §3.3). A ⟨calc: ffShape⟩ matrix times one ⟨calc: dModel⟩-entry vector takes ⟨calc: ffMults⟩ multiplications.<br><br>- A large share of the arithmetic. Much of a transformer's computation is matrix multiplication, including these layers and the attention-score step. We do not give a percentage here, since it depends on the model size and the sequence length.<br><br>- Hardware. A GPU can do many independent multiplications and additions at once, which suits the many independent dot products inside a matrix product. This is general public knowledge about why such chips are used, not a statement about any company's systems.<br><br>Simplified. Real systems process many tokens at once, so the right-hand matrix has many columns instead of one. The attention scores multiply two matrices built from the same inputs (Module 2 and Module 10 build this up). |

**What changed.** One framing sentence: “Here is where matrix products show up in a transformer, and why the hardware suits them.” Bullets, citations, calcs and the Simplified note (with its Module 2 and Module 10 mentions) are unchanged.


**Facts preserved.** Every number (1, 3, 4, the P and Q matrices, the calc spans), the formula (AB)ᵢⱼ = Σₖ AᵢₖBₖⱼ and the shape rule, the citations (Vaswani et al., 2017, §3.2 and §3.3), the Derived tag, the bold lead-ins (including Back to x + y = 4), the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions.


## Transpose, identity and inverse (`m01-transpose`)

**Mode:** B Build (basis: judgement); compact card. **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1354 | 9 | 6.6 | 1 |
| After | 1478 | 11 | 7.4 | 4 |


#### Tagline

| Before | After |
|---|---|
| Flip a table over its diagonal, find the machine that does nothing, and find the machine that undoes another. | Flip a table over its diagonal, meet the machine that does nothing, and find the machine that undoes another. |

**What changed.** “find the machine that does nothing” became “meet the machine that does nothing”, so “find” is not used twice. Same three ideas.


#### Stage 1 Meaning

| Before | After |
|---|---|
| A table of marks has a row for each student and a column for each test. Turn it on its side and you have a row for each test and a column for each student: same numbers, flipped over the diagonal. That flip is the transpose. Every row becomes a column, so a table with 2 rows and 3 columns becomes one with 3 rows and 2 columns.<br><br>Next, a machine that does nothing. Multiplying a number by 1 leaves it unchanged. The matrix version is the identity matrix: 1s down the diagonal and 0s elsewhere. It sends every vector to itself.<br><br>Finally, a machine that undoes another. If a matrix A turns v into Av, the inverse A⁻¹ turns Av back into v. Not every machine can be undone. The inverse exists only for a square matrix (as many rows as columns) whose determinant is not zero. For a 2×2 matrix with rows (a, b) and (c, d), the determinant is ad − bc; on this card we use it only as that test.<br><br>(Aᵀ)ᵢⱼ = Aⱼᵢ, A A⁻¹ = I | How do you undo a matrix? You already have the pieces: a matrix is both a table and a machine (Matrices), and multiplying matrices runs one machine after another (Matrix multiplication). Two smaller tools come first: flipping the table, and the machine that does nothing.<br><br>A table of marks has a row for each student and a column for each test. Turn it on its side and you’ve got a row for each test and a column for each student: same numbers, flipped over the diagonal. That flip is the transpose, written Aᵀ and read “A transpose”. Every row becomes a column, so a table with 2 rows and 3 columns becomes one with 3 rows and 2 columns.<br><br>Next, a machine that does nothing. Multiplying a number by 1 leaves it unchanged. The matrix version is the identity matrix, written I: 1s down the diagonal and 0s elsewhere. It sends every vector to itself. (Where the comparison with 1 breaks: there’s one number 1, but an identity matrix for every size, I₂, I₃ and so on, and it has to match the size of what it multiplies.)<br><br>Finally, a machine that undoes another. If a matrix A turns v into Av, the inverse A⁻¹, read “A inverse”, turns Av back into v. Not every machine can be undone. The inverse exists only for a square matrix (as many rows as columns) whose determinant is not zero. For a 2×2 matrix with rows (a, b) and (c, d), the determinant is ad − bc; here we use it only as that test. Read the formulas below as “entry i, j of A transpose is entry j, i of A” and “A times A inverse is I”.<br><br>(Aᵀ)ᵢⱼ = Aⱼᵢ, A A⁻¹ = I |

**What changed.** B opening: the question the card answers (“How do you undo a matrix?”), then the mandatory recall line, linked back to Matrices and Matrix multiplication, then a line saying the two smaller tools come first. The marks table, the identity and the inverse paragraphs follow, with Aᵀ, I and A⁻¹ named and read aloud, and the formulas read aloud. The comparison of the identity with the number 1 now says where it breaks. “on this card we use it only as that test” became “here we use it only as that test”.

**CHECK.** The recall line names Matrices and Matrix multiplication, not Linear transformations as the brief said: Linear transformations is card 8 and this is card 5, so that link would point forward (`check-course` fails on forward links). CARD-BRIEFS.md “Open with” is updated in the same commit, as you decided.

**CHECK.** “there’s one number 1, but an identity matrix for every size, I₂, I₃ and so on, and it has to match the size of what it multiplies.” Added; the worked example already shows I₂A = A and AI₃ = A for the 2×3 matrix.


#### Stage 5 Why and when

| Before | After |
|---|---|
| The transpose lets you pair rows with rows when a formula wants a row against a row. The identity is the starting point of every “undo”: an inverse is defined as the matrix that brings you back to the identity. The inverse lets you reverse a step exactly.<br><br>When it does not fit. An inverse exists only for a square matrix with a nonzero determinant. A tall or wide matrix, or a square one that squashes different inputs together, has none. Do not write A⁻¹ as “1/A”: it is a matrix, not a reciprocal of every entry.<br><br>Order. Reversing a chain reverses the order: (AB)ᵀ = BᵀAᵀ and (AB)⁻¹ = B⁻¹A⁻¹. The tempting AᵀBᵀ and A⁻¹B⁻¹ are wrong in general; the worked example shows a case where they differ. | Each of the three does one job. The transpose lets you pair rows with rows when a formula wants a row against a row. The identity is the starting point of every “undo”: an inverse is defined as the matrix that brings you back to the identity. The inverse lets you reverse a step exactly.<br><br>When it does not fit. An inverse exists only for a square matrix with a nonzero determinant. A tall or wide matrix, or a square one that squashes different inputs together, has none. Don’t write A⁻¹ as “1/A”: it is a matrix, not a reciprocal of every entry.<br><br>Order. Reversing a chain reverses the order: (AB)ᵀ = BᵀAᵀ and (AB)⁻¹ = B⁻¹A⁻¹. The tempting AᵀBᵀ and A⁻¹B⁻¹ are wrong in general; the worked example shows a case where they differ. |

**What changed.** Starts with the point (“Each of the three does one job.”). “Do not write” became “Don’t write”. The limits and the order rule are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. A machine B that undoes A must satisfy B(Av) = v for every v. So BA must act like multiplying by 1: it must be the identity.<br><br>- The identity is forced. The only matrix with Iv = v for every v has 1s on the diagonal and 0s elsewhere. Its columns are the unit arrows, which must land on themselves.<br><br>- The order is forced. To undo “A then B” (the product BA when vectors are columns), undo B’s step last-first: apply B⁻¹ before A⁻¹. That is (BA)⁻¹ = A⁻¹B⁻¹, and the same reasoning gives (AB)⁻¹ = B⁻¹A⁻¹.<br><br>- When it fails. If A sends two inputs to one output, no B can recover which one it was. The 2×2 test for that is ad − bc = 0.<br><br>The name and symbol “ᵀ” for the transpose are a Convention; the swap itself is simply what “rows become columns” means.<br><br>Before you continue, predict: is (AB)⁻¹ equal to A⁻¹B⁻¹ for the A and B in the worked example?<br><br>▸ I have made my prediction: show the reasoning<br><br>No. For those matrices AB ≠ BA, and the last two steps of the worked example show the entries: B⁻¹A⁻¹ matches the inverse of AB, while A⁻¹B⁻¹ gives a different matrix. | ✓ Derived<br><br>Start from what undoing means, and the rest follows.<br><br>- The requirement. A machine B that undoes A must satisfy B(Av) = v for every v. So BA must act like multiplying by 1: it must be the identity.<br><br>- The identity is forced. The only matrix with Iv = v for every v has 1s on the diagonal and 0s elsewhere. Its columns are the unit arrows, which must land on themselves.<br><br>- The order is forced. To undo “A then B” (the product BA when vectors are columns), undo the last step first: apply B⁻¹ before A⁻¹. That is (BA)⁻¹ = A⁻¹B⁻¹, and the same reasoning gives (AB)⁻¹ = B⁻¹A⁻¹.<br><br>- When it fails. If A sends two inputs to one output, no B can recover which one it was. The 2×2 test for that is ad − bc = 0.<br><br>The name and symbol “ᵀ” for the transpose are a Convention; the swap itself is what “rows become columns” means.<br><br>Before you continue, predict: is (AB)⁻¹ equal to A⁻¹B⁻¹ for the A and B in the worked example?<br><br>▸ I have made my prediction: show the reasoning<br><br>No. For those matrices AB ≠ BA, and the last two steps of the worked example show the entries: B⁻¹A⁻¹ matches the inverse of AB, while A⁻¹B⁻¹ gives a different matrix. |

**What changed.** A one-line lead-in (“Start from what undoing means, and the rest follows.”). Step 3 “undo B’s step last-first” became “undo the last step first” (same order: B⁻¹ before A⁻¹, so (BA)⁻¹ = A⁻¹B⁻¹). “simply” removed from the Convention sentence. The Derived tag, the prediction and the reveal are unchanged.

**CHECK.** Step 3’s new wording, checked: “A then B” is BA; undoing it applies B⁻¹ first, then A⁻¹, which is the matrix A⁻¹B⁻¹. Unchanged formula.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| - Transpose in attention. In the original Transformer, the attention scores are computed from QKᵀ, the queries times the transpose of the keys (Vaswani et al., 2017, §3.2.1). For 4 tokens with key size ⟨calc: dK⟩ (illustrative: the paper's sizes, but 4 tokens), Q is 4×⟨calc: dK⟩, Kᵀ is ⟨calc: dK⟩×4, and the product is ⟨calc: qkShape⟩: one score for every pair of tokens, using ⟨calc: qkMults⟩ multiplications.<br><br>- No inverse for a narrowing projection. The query projection in that paper maps a ⟨calc: dModel⟩-entry vector to a ⟨calc: dK⟩-entry one, so its matrix is ⟨calc: projShape⟩, which is not square. A matrix that is not square has no inverse, so that step cannot be undone exactly. This follows from the shapes alone; it says nothing about what any trained model learns.<br><br>Simplified. The paper stores one row per token, so its matrices are the transposes of the column-convention ones used on this site. Real models also have many heads and a scaling factor in the scores; this card keeps only the shape of the step. | - Transpose in attention. In the original Transformer, the attention scores are computed from QKᵀ, the queries times the transpose of the keys (Vaswani et al., 2017, §3.2.1). For 4 tokens with key size ⟨calc: dK⟩ (illustrative: the paper's sizes, but 4 tokens), Q is 4×⟨calc: dK⟩, Kᵀ is ⟨calc: dK⟩×4, and the product is ⟨calc: qkShape⟩: one score for every pair of tokens, using ⟨calc: qkMults⟩ multiplications.<br><br>- No inverse for a narrowing projection. The query projection in that paper maps a ⟨calc: dModel⟩-entry vector to a ⟨calc: dK⟩-entry one, so its matrix is ⟨calc: projShape⟩, which is not square. A matrix that is not square has no inverse, so that step cannot be undone exactly. This follows from the shapes alone; it says nothing about what any trained model learns.<br><br>Simplified. The paper stores one row per token, so its matrices are the transposes of the column-convention ones used here. Real models also have many heads and a scaling factor in the scores; here we keep only the shape of the step. |

**What changed.** Framing only, in the Simplified note: “the column-convention ones used on this site” became “… used here”, and “this card keeps only the shape of the step” became “here we keep only the shape of the step”. No contractions; the two bullets and their claims are unchanged.


**Facts preserved.** Every number (2, 3, 1, 0, 4, the calc spans), the formulas (Aᵀ)ᵢⱼ = Aⱼᵢ and AA⁻¹ = I, ad − bc, (AB)⁻¹ = B⁻¹A⁻¹ and (BA)⁻¹ = A⁻¹B⁻¹, the citation (Vaswani et al., 2017, §3.2.1), the Derived tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions.


## Systems of linear equations (`m01-systems`)

**Mode:** AB Bridge (basis: judgement). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1557 | 11 | 7.1 | 1 |
| After | 1766 | 16 | 9.1 | 6 |


#### Tagline

| Before | After |
|---|---|
| Several equations about the same unknowns, all true at once. They have no solution, exactly one, or infinitely many. | Several equations about the same unknowns, all true at once. Together they have no solution, exactly one, or infinitely many, and never exactly two. |

**What changed.** “They have no solution, exactly one, or infinitely many” became “Together they have no solution, exactly one, or infinitely many, and never exactly two.” The “never two” fact is already on the card (stage 1, objective 3, takeaway 2).


#### Stage 1 Meaning

| Before | After |
|---|---|
| Two glasses hold 4 litres in total. That alone does not say how much is in each: one equation, two unknowns, a whole line of answers. Now add a second fact: the first glass holds 2 litres more than the second. Two facts, both true at once, are a system of equations, and a solution must satisfy every equation in it.<br><br>Back to x + y = 4. The one-row matrix [1 1] times (x, y) is x + y, so x + y = 4 is a system with a single row. The picture on that card was a line of solutions. Adding a second equation adds a second line, and the solutions are the points on both. See Equations in Module 0, and the product [1 1](1, 3) = ⟨calc: eqRow⟩ from the multiplication card.<br><br>Each equation is one row of weights. Stack the rows into a matrix A, the totals into a vector b, and the unknowns into a vector x. The whole system is one statement about the matrix-vector product:<br><br>A x = b<br><br>There are only three outcomes. The lines can cross at one point (exactly one solution), run side by side and never meet (no solution), or lie on top of each other (infinitely many). A linear system never has exactly two solutions: two lines that share two points are the same line. | Back in Equations, two glasses held 4 litres in total. That alone doesn’t say how much is in each: one equation, two unknowns, a whole line of answers. Now add a second clue: the first glass holds 2 litres more than the second. Two facts, both true at once, are a system of equations, and a solution must satisfy every equation in it.<br><br>(Where the glasses picture breaks: a glass can’t hold a negative amount, but an unknown in a system can be any number, negative ones included.)<br><br>Back to x + y = 4. The one-row matrix [1 1] times (x, y) is x + y, so x + y = 4 is a system with a single row. The picture on that card was a line of solutions. Adding a second equation adds a second line, and the solutions are the points on both. See Equations in Module 0, and the product [1 1](1, 3) = ⟨calc: eqRow⟩ from Matrix multiplication.<br><br>Each equation is one row of weights. Stack the rows into a matrix A, the totals into a vector b, and the unknowns into a vector x. The whole system is one statement about the matrix-vector product:<br><br>A x = b<br><br>Read it aloud as “A times x equals b”. So you can see a system two ways. As lines on a grid, each equation is a line and a solution is a point on all of them. As Ax = b, each row of A times x must give the matching entry of b. They’re the same statement: a point lies on line i exactly when row i of A times that point gives bᵢ.<br><br>There are only three outcomes. The lines can cross at one point (exactly one solution), run side by side and never meet (no solution), or lie on top of each other (infinitely many). A linear system never has exactly two solutions: two lines that share two points are the same line. |

**What changed.** AB opening from the Equations card (linked): “Back in Equations, two glasses held 4 litres in total”, then the brief’s second clue. A new line says where the glasses picture breaks. “from the multiplication card” is now a link to Matrix multiplication. Ax = b is read aloud, and a new paragraph sets the two representations side by side (lines on a grid; rows of Ax = b) and says how they connect.

**CHECK.** “a glass can’t hold a negative amount, but an unknown in a system can be any number, negative ones included.” Added; standard.

**CHECK.** “a point lies on line i exactly when row i of A times that point gives bᵢ.” Added; it is the definition of row i of Ax = b.


#### Stage 5 Why and when

| Before | After |
|---|---|
| Real questions have many facts and many unknowns. Writing them as Ax = b gives one object to reason about, and the tools of the earlier cards apply: if A has an inverse, the answer is x = A⁻¹b.<br><br>When it does not fit. If A has no inverse, you cannot use that formula. You then get either no solution or infinitely many, depending on whether the equations contradict each other or repeat each other. The same happens when there are fewer equations than unknowns: one equation in two unknowns, like x + y = 4, leaves a line of answers.<br><br>What to reach for instead. Elimination (add multiples of one equation to another, as in the worked example) works for any linear system, with or without an inverse. | Why write the equations as Ax = b at all? Because real questions have many facts and many unknowns, and Ax = b gives you one object to reason about. The tools from Transpose, identity and inverse then apply: if A has an inverse, the answer is x = A⁻¹b.<br><br>When it does not fit. If A has no inverse, you can’t use that formula. You then get either no solution or infinitely many, depending on whether the equations contradict each other or repeat each other. The same happens when there are fewer equations than unknowns: one equation in two unknowns, like x + y = 4, leaves a line of answers.<br><br>What to reach for instead. Elimination (add multiples of one equation to another, as in the worked example) works for any linear system, with or without an inverse. |

**What changed.** Opens with a question asked aloud (“Why write the equations as Ax = b at all?”). “the tools of the earlier cards” is now a backward link to Transpose, identity and inverse (card 5). Contractions in prose. The limits and Elimination are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. Write “these totals, from these weighted sums of the same unknowns” as one statement.<br><br>- Obvious candidate. Keep each equation as a separate line of algebra.<br><br>- Why it falls short. Every equation has the same shape: a row of weights times the unknowns. The matrix-vector product from the Matrices card does exactly “row of weights times the unknowns” for every row at once.<br><br>- Why Ax = b remains. Stacking the rows is forced: row i of A times x must equal b_i. The notation letters A, x and b are a Convention.<br><br>Before you continue, predict: why can a linear system never have exactly two solutions?<br><br>▸ I have made my prediction: show the reasoning<br><br>If x and y both solve Ax = b, then so does every point on the straight line through them: for any number t, A(x + t(y − x)) = Ax + t(Ay − Ax) = b + t(b − b) = b. A straight line has infinitely many points, so having two solutions already means having infinitely many. | ✓ Derived<br><br>Put the two glasses equations side by side, x + y = 4 and x − y = 2, and you’ll see the same shape twice. Before step 3, ask yourself: what do they have in common?<br><br>- The requirement. Write “these totals, from these weighted sums of the same unknowns” as one statement.<br><br>- Obvious candidate. You could keep each equation as a separate line of algebra.<br><br>- Why it falls short. Every equation has the same shape: a row of weights times the unknowns. The matrix-vector product from Matrices does exactly “row of weights times the unknowns” for every row at once.<br><br>- Why Ax = b remains. Stacking the rows is forced: row i of A times x must equal b_i. The notation letters A, x and b are a Convention.<br><br>Before you continue, predict: why can a linear system never have exactly two solutions?<br><br>▸ I have made my prediction: show the reasoning<br><br>If x and y both solve Ax = b, then so does every point on the straight line through them: for any number t, A(x + t(y − x)) = Ax + t(Ay − Ax) = b + t(b − b) = b. A straight line has infinitely many points, so having two solutions already means having infinitely many. |

**What changed.** A rediscovery lead-in with the learner’s prediction at the pivot (“Put the two glasses equations side by side, x + y = 4 and x − y = 2, and you’ll see the same shape twice. Before step 3, ask yourself: what do they have in common?”). Step 3 now links “from Matrices” (was “from the Matrices card”; the rewrite first changed it to Matrix multiplication, reverted in the Module 1 review). The Derived tag, the Convention note, the prediction and the reveal are unchanged.

**CHECK.** The row view of the matrix-vector product (“row of weights times the unknowns”) is first taught on Matrices: its worked example, step 2 “Table view: a row at a time” (“a row of M multiplied entry by entry with v, then added”), and the Predict hint. The credit to Matrices on main was right; see the Module 1 review. Not a numbered claim, so CLAIMS.md is unchanged.

**CHECK.** x + y = 4 and x − y = 2 are the card’s own worked example (stage 4 predict); no new numbers.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| - Next-token probabilities are one linear equation. A model’s next-token probabilities p₁, …, p_V must add up to 1 (a defining property of a probability distribution). As a system that is one row [1 1 … 1] with total 1. With V = 4 unknowns it leaves ⟨calc: probFree⟩ free choices. A real vocabulary has tens of thousands of tokens, so almost all of the probabilities are free, apart from this one equation (and each being at least 0, which this card does not cover).<br><br>Simplified. The probabilities also have to be non-negative, which is an inequality, not an equation. The count of free choices above ignores that. | - Next-token probabilities are one linear equation. A model’s next-token probabilities p₁, …, p_V must add up to 1 (a defining property of a probability distribution). As a system that is one row [1 1 … 1] with total 1. With V = 4 unknowns it leaves ⟨calc: probFree⟩ free choices. A real vocabulary has tens of thousands of tokens, so almost all of the probabilities are free, apart from this one equation (and each being at least 0, which is set aside here).<br><br>Simplified. The probabilities also have to be non-negative, which is an inequality, not an equation. The count of free choices above ignores that. |

**What changed.** In the first bullet, “(and each being at least 0, which this card does not cover)” became “(and each being at least 0, which is set aside here)”. The claim and the Simplified note are unchanged.


**Facts preserved.** Every number (4, 2, 1, 3, 0, V, the calc spans), the formula Ax = b and x = A⁻¹b, the reveal’s identity, the Derived tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions (4, 2 and 3 are each mentioned once more, in stage 6).


## Span, linear independence, basis and rank (`m01-span`)

**Mode:** AB Bridge (basis: study, Wawro et al.; Dorier and Harel); compact card. **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1240 | 8 | 6.5 | 1 |
| After | 1393 | 11 | 7.9 | 1 |


#### Tagline

| Before | After |
|---|---|
| Which points a set of arrows can reach, whether any arrow is redundant, and how many genuinely different directions a matrix has. | Where a set of arrows can take you, whether any arrow is redundant, and how many genuinely different directions a matrix has. |

**What changed.** “Which points a set of arrows can reach” became “Where a set of arrows can take you”, the brief’s reachable-places framing. The rest is unchanged.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Picture a robot on a flat floor with two controls. One control drives it along one direction, the other along a second direction, and you can use each control by any amount, forwards or backwards. The set of floor points it can reach is the span of those two directions: everything you can make as a linear combination of them.<br><br>If the two directions are really different, the robot reaches the whole floor. If they are the same line (one control is just a multiple of the other), it reaches only that line: one control is redundant. Vectors where none is redundant are linearly independent. Independent vectors whose span is the whole space are a basis: no redundancy, and nothing out of reach. In the plane, two independent arrows are a basis.<br><br>Count the directions in a matrix by looking at its columns. The rank is the number of independent columns. A 2×2 matrix has rank 2, 1 or 0.<br><br>span(v₁, v₂) = { c₁v₁ + c₂v₂ } | Where can you get to using only these moves? In Combining vectors you scaled arrows and added them, one walk after another. Now turn that round: fix the arrows, and ask which places their walks can reach.<br><br>Picture a robot on a flat floor with two controls. One control drives it along one direction, the other along a second direction, and you can use each control by any amount, forwards or backwards. The set of floor points it can reach is the span of those two directions: everything you can make as a linear combination of them.<br><br>(Where the robot picture breaks: a real floor has walls. The plane goes on for ever, so “the whole floor” here means every point of the plane.)<br><br>If the two directions are really different, the robot reaches the whole floor. If they are the same line (one control is a multiple of the other), it reaches only that line: one control is redundant. Vectors where none is redundant are linearly independent. Independent vectors whose span is the whole space are a basis: no redundancy, and nothing out of reach. In the plane, two independent arrows are a basis.<br><br>Count the directions in a matrix by looking at its columns. The rank is the number of independent columns. A 2×2 matrix has rank 2, 1 or 0.<br><br>Read the line below as “the span of v one and v two is every c one v one plus c two v two, for all numbers c one and c two”. The places the robot can reach and the set in the formula are the same thing, seen once as a picture and once as a recipe.<br><br>span(v₁, v₂) = { c₁v₁ + c₂v₂ } |

**What changed.** Opens with the brief’s question (“Where can you get to using only these moves?”) and the walks from Combining vectors (linked), before the robot and before any formal definition. A new line says where the robot picture breaks. “just a multiple” became “a multiple of the other”. The span formula is read aloud, and a sentence connects the picture (reachable places) with the formula (the set of recipes).

**CHECK.** “The plane goes on for ever, so “the whole floor” here means every point of the plane.” Added; it makes the robot’s “whole floor” match “two independent arrows reach every point of the plane”.


#### Stage 5 Why and when

| Before | After |
|---|---|
| These ideas answer “can I reach it?” and “am I wasting effort?”. In the last card, Ax = b has a solution exactly when b is in the span of the columns of A. A basis gives every point exactly one recipe, so coordinates mean something. Rank measures how much a matrix really does.<br><br>When it does not fit. These are about linear recipes only (scaling and adding). They say nothing about curves or limits on amounts. | These ideas answer “can I reach it?” and “am I wasting effort?”. In Systems of equations, Ax = b has a solution exactly when b is in the span of the columns of A. A basis gives every point exactly one recipe, so coordinates mean something. Rank measures how much a matrix really does.<br><br>When it does not fit. These are about linear recipes only (scaling and adding). They say nothing about curves or limits on amounts. |

**What changed.** “In the last card” is now a backward link to Systems of equations. Otherwise unchanged; it already starts with the point.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ● Motivated<br><br>- The question. Which targets can I reach by scaling and adding my vectors?<br><br>- The first answer. Define the span as exactly that set.<br><br>- The next question. Is any vector wasted? A vector is wasted if it is already in the span of the others. Call a set with no wasted vectors independent.<br><br>- The pair together. A set that reaches everything with nothing wasted is a basis. Counting the independent columns of a matrix is the rank.<br><br>These are good definitions rather than forced ones: other ways to phrase them exist, but these keep “reach” and “redundancy” separate.<br><br>Before you continue, predict: can three vectors in the plane be independent?<br><br>▸ I have made my prediction: show the reasoning<br><br>No. Two independent arrows already reach every point of the plane, so a third arrow is always inside their span. A plane has room for only two independent directions. | ● Motivated<br><br>The robot raises a question, and each definition below answers one part of it.<br><br>- The question. Which targets can I reach by scaling and adding my vectors?<br><br>- The first answer. Define the span as exactly that set.<br><br>- The next question. Is any vector wasted? A vector is wasted if it is already in the span of the others. Call a set with no wasted vectors independent.<br><br>- The pair together. A set that reaches everything with nothing wasted is a basis. Counting the independent columns of a matrix is the rank.<br><br>These are good definitions rather than forced ones: other ways to phrase them exist, but these keep “reach” and “redundancy” separate.<br><br>Before you continue, predict: can three vectors in the plane be independent?<br><br>▸ I have made my prediction: show the reasoning<br><br>No. Two independent arrows already reach every point of the plane, so if any two of the three are independent, the third is always inside their span, and if no two are, all three lie on one line. A plane has room for only two independent directions. |

**What changed.** A one-line lead-in (“The robot raises a question, and each definition below answers one part of it.”). Steps, the Motivated tag and the closing sentence are unchanged. The reveal is changed in the correctness section at the end.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| - A low-rank update. LoRA (Hu et al., 2021) adjusts a large weight matrix by adding the product of two thin matrices, a d×r one times an r×k one, with r much smaller than d and k. That product has rank at most r. For a ⟨calc: dModel⟩×⟨calc: dModel⟩ matrix (⟨calc: loraFull⟩ entries) and an illustrative r = 8, the two thin matrices hold ⟨calc: loraThin⟩ numbers in all.<br><br>- A small example of the rank bound. A 4×1 times a 1×3 matrix is 4×3 with ⟨calc: loraSmallFull⟩ entries but rank ⟨calc: loraRank⟩, and can be stored with ⟨calc: loraSmallThin⟩ numbers.<br><br>Simplified. This is only the rank and counting idea, not how LoRA is trained or which layers it is applied to. The value r = 8 is chosen for illustration; the paper studies several values of r. | - A low-rank update. LoRA (Hu et al., 2021) adjusts a large weight matrix by adding the product of two thin matrices, a d×r one times an r×k one, with r much smaller than d and k. That product has rank at most r. For a ⟨calc: dModel⟩×⟨calc: dModel⟩ matrix (⟨calc: loraFull⟩ entries) and an illustrative r = 8, the two thin matrices hold ⟨calc: loraThin⟩ numbers in all.<br><br>- A small example of the rank bound. A 4×1 times a 1×3 matrix is 4×3 with ⟨calc: loraSmallFull⟩ entries but rank ⟨calc: loraRank⟩, and can be stored with ⟨calc: loraSmallThin⟩ numbers.<br><br>Simplified. This is only the rank and counting idea, not how LoRA is trained or which layers it is applied to. The value r = 8 is chosen for illustration; the paper studies several values of r. |

**What changed.** Unchanged.


**Facts preserved.** Every number (2, 1, 0, 8, the calc spans), the span formula, the citation (Hu et al., 2021), the Motivated tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions.


## Linear transformations: rotate, scale, shear, project (`m01-transformations`)

**Mode:** AB Bridge (basis: judgement). **Trip-up named:** none. The brief says “find in reader test”, so none is invented.

| | Words | “you/your” | per 1,000 words | Contractions |
|---|---|---|---|---|
| Before | 1707 | 8 | 4.7 | 1 |
| After | 1839 | 9 | 4.9 | 4 |


#### Tagline

| Before | After |
|---|---|
| What a matrix does to the whole plane at once: turn it, stretch it, lean it over, or squash it flat. | What a matrix does to the whole plane at once: turn it, stretch it, lean it over, or squash it flat. |

**What changed.** Unchanged.


#### Stage 1 Meaning

| Before | After |
|---|---|
| Draw a grid on a rubber sheet, pin the origin, and then move the sheet. If you only turn it, stretch it evenly along its axes, lean it sideways, or squash it onto a line, then straight lines stay straight, the grid squares stay equally spaced parallelograms, and the origin stays put. A rule that moves the plane like that is a linear transformation.<br><br>On the Matrices card we saw that a matrix sends the unit arrows (1, 0) and (0, 1) to its two columns, and that fixes where every other point goes. So every linear transformation of the plane is a 2×2 matrix, and the matrix is just the record of where the two unit arrows land. Four standard ones:<br><br>- A rotation turns the plane by an angle θ, counter-clockwise on the page, with vectors written as columns.<br><br>- Scaling stretches the x-direction by sx and the y-direction by sy.<br><br>- A shear leans the square over: the top slides sideways by k for each unit of height.<br><br>- A projection onto the x-axis drops every point straight down onto the x-axis.<br><br>rotation, scaling, shear, projection | On the Matrices card, the places where the two unit arrows landed fixed the whole machine. Now you can watch what that does to the whole plane at once.<br><br>Draw a grid on a rubber sheet, pin the origin, and then move the sheet. Turn it, stretch it evenly along its axes, lean it sideways, or squash it onto a line. Each time, a straight line stays a straight line or collapses to a single point, and the origin stays put. If the motion can be undone, the grid squares become equally spaced parallelograms; if it squashes the sheet onto a line, the squares flatten completely. A rule that moves the plane like that is a linear transformation.<br><br>(Where the rubber-sheet picture breaks: real rubber can bend, bunch up or tear. A linear transformation can’t. It moves every part of the plane in the same even way.)<br><br>That’s the Matrices idea again: a matrix sends the unit arrows (1, 0) and (0, 1) to its two columns, and that fixes where every other point goes. So every linear transformation of the plane is a 2×2 matrix, and the matrix is the record of where the two unit arrows land. Four standard ones, with their matrices below in the same order (read θ as “theta”):<br><br>- A rotation turns the plane by an angle θ, counter-clockwise on the page, with vectors written as columns.<br><br>- Scaling stretches the x-direction by sx and the y-direction by sy.<br><br>- A shear leans the square over: the top slides sideways by k for each unit of height.<br><br>- A projection onto the x-axis drops every point straight down onto the x-axis.<br><br>rotation, scaling, shear, projection |

**What changed.** AB opening from the Matrices card (the existing link moves to the first sentence): the unit arrows’ landing places fixed the whole machine, and now you watch the whole plane. The brief’s grid on a rubber sheet follows. Pre-check fix: the sentence about what stays the same is corrected (below). A new line says where the rubber sheet breaks. “the matrix is just the record” lost “just”. θ is read aloud, and the list says its matrices are shown below in the same order.

**CHECK.** Correction of an error already on main. Old: “If you only turn it, stretch it evenly along its axes, lean it sideways, or squash it onto a line, then straight lines stay straight, the grid squares stay equally spaced parallelograms, and the origin stays put.” That is false for the squash onto a line (a projection): it flattens the squares, and it sends a line such as x = 3 to the single point (3, 0). New: “Each time, a straight line stays a straight line or collapses to a single point, and the origin stays put. If the motion can be undone, the grid squares become equally spaced parallelograms; if it squashes the sheet onto a line, the squares flatten completely.” Noted in CLAIMS.md.

**CHECK.** “real rubber can bend, bunch up or tear. A linear transformation can’t. It moves every part of the plane in the same even way.” Added. “The same even way” is a gloss for “equally spaced” grid lines; it is not a definition.


#### Stage 5 Why and when

| Before | After |
|---|---|
| Thinking of a matrix as a motion of space gives it a shape you can see: is it a turn, a stretch, a lean, a squash, or a mix? Chaining motions is multiplying matrices, and undoing a motion is taking the inverse, so the earlier cards come together here.<br><br>Invertible or not. A rotation loses no information, so it can be undone by turning back. A projection squashes the plane onto a line, so many points share one image: its rank is 1 and it has no inverse. Scaling by 0 does the same.<br><br>When it does not fit. Motions that move the origin (a slide), bend lines (a curve), or have limits (a maximum) are not linear. A translation can be written with an extra number added on, which is a different, slightly larger idea. | Seeing a matrix as a motion of space gives it a shape you can see: is it a turn, a stretch, a lean, a squash, or a mix? Chaining motions is multiplying matrices, and undoing a motion is taking the inverse, so Matrix multiplication and Transpose, identity and inverse come together here.<br><br>Invertible or not. A rotation loses no information, so it can be undone by turning back. A projection squashes the plane onto a line, so many points share one image: its rank is 1 and it has no inverse. Scaling by 0 does the same.<br><br>When it does not fit. Motions that move the origin (a slide), bend lines (a curve), or have limits (a maximum) are not linear. A translation can be written with an extra number added on, which is a different, slightly larger idea. |

**What changed.** “Thinking of” became “Seeing” (the paragraph still starts with the point). “the earlier cards come together here” now names them, linked back: Matrix multiplication and Transpose, identity and inverse. The invertibility and limits paragraphs are unchanged.


#### Stage 6 How to arrive at it

| Before | After |
|---|---|
| ✓ Derived<br><br>- The requirement. A rotation by θ must keep lengths and angles, so the arrow (1, 0) lands at length 1, at angle θ.<br><br>- Where (1, 0) lands. At angle θ on the unit circle: (cos θ, sin θ). That is column 1.<br><br>- Where (0, 1) lands. It started 90° counter-clockwise from (1, 0), so it lands 90° counter-clockwise from (cos θ, sin θ), which is (−sin θ, cos θ). That is column 2.<br><br>- The matrix. Columns (cos θ, sin θ) and (−sin θ, cos θ) give rows (cos θ, −sin θ) and (sin θ, cos θ). The same idea gives the other three: write down where the unit arrows land, and the columns follow. The letters sx, sy, k and θ are names; the matrices are not a convention, but a counter-clockwise positive angle is.<br><br>Before you continue, predict: where does a 90° counter-clockwise rotation send (1, 0)? And (0, 1)?<br><br>▸ I have made my prediction: show the reasoning<br><br>(1, 0) turns a quarter-turn to point straight up: (0, 1). (0, 1) turns a quarter-turn to point left: (−1, 0). Those are the two columns of the 90° matrix, as the first two steps of the worked example show. | ✓ Derived<br><br>Let’s rebuild the rotation matrix from the picture alone. Before you read step 3: if (1, 0) lands at (cos θ, sin θ), where should (0, 1) land?<br><br>- The requirement. A rotation by θ must keep lengths and angles, so the arrow (1, 0) lands at length 1, at angle θ.<br><br>- Where (1, 0) lands. At angle θ on the unit circle: (cos θ, sin θ). That is column 1.<br><br>- Where (0, 1) lands. It started 90° counter-clockwise from (1, 0), so it lands 90° counter-clockwise from (cos θ, sin θ), which is (−sin θ, cos θ). That is column 2.<br><br>- The matrix. Columns (cos θ, sin θ) and (−sin θ, cos θ) give rows (cos θ, −sin θ) and (sin θ, cos θ). The same idea gives the other three: write down where the unit arrows land, and the columns follow. The letters sx, sy, k and θ are names; the matrices are not a convention, but a counter-clockwise positive angle is.<br><br>Before you continue, predict: where does a 90° counter-clockwise rotation send (1, 0)? And (0, 1)?<br><br>▸ I have made my prediction: show the reasoning<br><br>(1, 0) turns a quarter-turn to point straight up: (0, 1). (0, 1) turns a quarter-turn to point left: (−1, 0). Those are the two columns of the 90° matrix, as the first step of the worked example shows. |

**What changed.** A rediscovery lead-in with the learner’s guess at the pivot (“Let’s rebuild the rotation matrix from the picture alone. Before you read step 3: if (1, 0) lands at (cos θ, sin θ), where should (0, 1) land?”). Steps and the Derived tag are unchanged. The reveal is changed in the correctness section at the end.


#### Stage 7 In an LLM

| Before | After |
|---|---|
| - Every linear layer is a linear map, plus a shift. The projections and feed-forward matrices of the original Transformer are matrices, so (ignoring biases) each one is a linear transformation, and it moves a whole space of vectors at once (Vaswani et al., 2017, §3.2 and §3.3). With a bias added it is a linear map followed by a slide, which is no longer linear in the strict sense.<br><br>- Why there is a nonlinearity in between. Two linear maps with nothing between them collapse into one matrix: applying ⟨calc: stackedProduct⟩ in a single step to (3, −1) gives ⟨calc: stackedCheck⟩, the same as applying the two in turn (⟨calc: stackedTwo⟩). The feed-forward layer of the original Transformer therefore puts a ReLU between its two matrices (Vaswani et al., 2017, §3.3).<br><br>Simplified. The example matrices are small made-up numbers, not weights from a model. Real layers also add biases and use many heads or very wide matrices. | - Every linear layer is a linear map, plus a shift. The projections and feed-forward matrices of the original Transformer are matrices, so (ignoring biases) each one is a linear transformation, and it moves a whole space of vectors at once (Vaswani et al., 2017, §3.2 and §3.3). With a bias added it is a linear map followed by a slide, which is no longer linear in the strict sense.<br><br>- Why there is a nonlinearity in between. Two linear maps with nothing between them collapse into one matrix: applying ⟨calc: stackedProduct⟩ in a single step to (3, −1) gives ⟨calc: stackedCheck⟩, the same as applying the two in turn (⟨calc: stackedTwo⟩). The feed-forward layer of the original Transformer therefore puts a ReLU between its two matrices (Vaswani et al., 2017, §3.3).<br><br>Simplified. The example matrices are small made-up numbers, not weights from a model. Real layers also add biases and use many heads or very wide matrices. |

**What changed.** Unchanged.


**Facts preserved.** Every number (1, 0, 2, 90°, 3, −1, the calc spans), every matrix (rotation, scaling, shear, projection), the citations (Vaswani et al., 2017, §3.2 and §3.3), the Derived tag, the bold lead-ins, the Simplified note and the glossary terms are unchanged. Checked by tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions (1, 0 and 3 are each mentioned once more, in the opening and the stage 6 lead-in).


## Correctness fixes outside the rewrite (separate commit)

Agreed after the plan. Each corrects an error or a gap already on main (2c9ace7). No number or check answer changes.

#### Linear transformations: Real life recognition rule (stage 3)

| Before | After |
|---|---|
| Recognition rule. If a motion keeps straight lines straight and leaves the origin where it is, it is a linear transformation, and a matrix describes it. If it squashes the plane, the matrix has no inverse. | Recognition rule. If a motion keeps straight lines straight, keeps grid lines parallel and evenly spaced, and leaves the origin where it is, it is a linear transformation, and a matrix describes it. If it squashes the plane, the matrix has no inverse. |

**CHECK.** The old rule was not enough on its own: a perspective map that fixes the origin keeps straight lines straight but isn’t linear, so a student applying the rule could reach a wrong conclusion. Adding “keeps grid lines parallel and evenly spaced” makes it the usual working test. CLAIMS.md updated.

#### Linear transformations: objective 1 (data/course.json)

| Before | After |
|---|---|
| Describe a linear transformation as a map that keeps straight lines straight and the origin fixed, and write its matrix from where the unit arrows land | Describe a linear transformation as a map that keeps straight lines straight, grid lines parallel and evenly spaced, and the origin fixed, and write its matrix from where the unit arrows land |

**CHECK.** Same correction as the recognition rule. Still three objectives.

#### Linear transformations: stage 6 reveal

| Before | After |
|---|---|
| … Those are the two columns of the 90° matrix, as the first two steps of the worked example show. | … Those are the two columns of the 90° matrix, as the first step of the worked example shows. |

**CHECK.** Only step 1 (“Read the matrix off the unit arrows”) shows where both (1, 0) and (0, 1) land; step 2 shows (3, 2) going to (−2, 3).

#### Span: stage 6 reveal

| Before | After |
|---|---|
| No. Two independent arrows already reach every point of the plane, so a third arrow is always inside their span. A plane has room for only two independent directions. | No. Two independent arrows already reach every point of the plane, so if any two of the three are independent, the third is always inside their span, and if no two are, all three lie on one line. A plane has room for only two independent directions. |

**CHECK.** The old argument assumed two of the three were independent. The added clause covers the other case (all three on one line, so dependent). The answer (No) is unchanged.

**Facts preserved.** tests/facts-preserved.test.mjs against 2c9ace7: no differences, no exceptions on either card.


## Findings left for later (not edited)

**Takeaway repeats a softened claim.** Resolved in the Module 1 review (last section).

**Colour-only pointers in untouched stage 2 text** (for the later colour sweep; no new sentence in Module 1 points by colour alone):
- Vectors: “The blue dots show how far across, the teal dots how far up.”
- Combining vectors: “The dashed arrows are a (teal) and b (blue). … The thick teal arrow is c₁a, the thick blue arrow starts at its tip, and the burgundy arrow from the origin to the very end is the sum.”
- Matrices: “The thick teal arrow is v₁ times column 1, the thick blue arrow starts at its tip and is v₂ times column 2, and the burgundy arrow is the output Mv.”
- Linear transformations: “The teal arrow is where (1, 0) lands (column 1) and the blue arrow is where (0, 1) lands (column 2).”

Colour that comes with a shape, label or role, and so is not colour-only: Systems “The burgundy dot marks the solution”, Span “The burgundy dot w is a target”, Matrix multiplication “one cell of the answer (burgundy)”, and the burgundy rotation arc on Linear transformations.


## Module 1 review (2026-12-20)

Agreed review fixes, one commit. No number, formula, tag or check answer changes. The “Before” column is the text of the voice rewrite (commit `fae7d09`); the tables above already show the new text.

#### Systems: stage 6 step 3 (credit reverted)

| Before | After |
|---|---|
| The matrix-vector product from Matrix multiplication does exactly “row of weights times the unknowns” for every row at once. | The matrix-vector product from Matrices does exactly “row of weights times the unknowns” for every row at once. |

**CHECK.** Matrix multiplication stage 1 says “In Matrices, each output entry was ‘a row paired with the input, multiplied entry by entry, then added’”, and the rewrite’s Systems step 3 said Matrices teaches only the column view. They could not both be true. Matrices does teach the row view: its worked example, step 2 “Table view: a row at a time” (“Each output entry is a row of M multiplied entry by entry with v, then added (a dot product)”), its step 4 (“The row view is easier to calculate”), and the Predict hint (“Take row 1 of M … multiply matching entries, then add”). So the Matrix multiplication sentence stays, and Systems credits Matrices again, as main did. The link stays backward (Matrices is card 3, Systems card 6).

#### Matrix multiplication: takeaway 2 (`data/course.json`)

| Before | After |
|---|---|
| Multiplying matrices chains two machines into one: AB means do B first, then A, with vectors written as columns, as in most machine-learning texts. | Multiplying matrices chains two machines into one: AB means do B first, then A, with vectors written as columns, the usual convention here. |

**CHECK.** An agreed one-line exception to “takeaways are out of scope”. The takeaway now matches stage 1 and no longer makes the unchecked “most texts” claim. CLAIMS.md updated. Still four takeaways.

#### Linear transformations: stage 6 lead-in

| Before | After |
|---|---|
| Let’s rebuild the rotation matrix from the picture alone. Before you read step 3, guess where (0, 1) lands. | Let’s rebuild the rotation matrix from the picture alone. Before you read step 3: if (1, 0) lands at (cos θ, sin θ), where should (0, 1) land? |

**What changed.** The guess now has something to reason from: where (1, 0) lands, which step 2 states. No new fact; (cos θ, sin θ) is step 2’s own result.

#### Span: stage 6 lead-in

| Before | After |
|---|---|
| Start with the question the robot raises, and the definitions follow one at a time. | The robot raises a question, and each definition below answers one part of it. |

**What changed.** The old line shared a template with Transpose, identity and inverse stage 6 (“Start from what undoing means, and the rest follows.”). Steps and the Motivated tag are unchanged.

#### `docs/VOICE.md` section 5

Added under “An analogy always states where it breaks”: “(Where the X picture breaks: …)” is one allowed phrasing, not a template; vary it from Module 2 on. Module 0 and Module 1 text is not edited for this.

**Metrics.** The After rows of Matrix multiplication, Systems, Span and Linear transformations were re-exported with `tools/export-text.mjs` after these edits. The review edits change them by −1 to +7 words. The Matrix multiplication and Systems rows had already drifted before the review (61 more words and one more “you” each at `fae7d09` than the table showed); the refreshed rows include that.

**Facts preserved.** tests/facts-preserved.test.mjs against 2c9ace7 after these edits: 30 of 30 pass, no exceptions added.
