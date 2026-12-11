# Module 1 voice rewrite: before and after

The eight Module 1 cards, rewritten in the voice of `docs/VOICE.md`, each in the mode its `voice` field in `data/course.json` gives and following its entry in `docs/CARD-BRIEFS.md`. Branch `voice-m01`. The original text is taken from commit `2c9ace7` (what is on `main`, including the Module 0 rewrite).

**Scope.** Tagline and stages 1, 5, 6 and 7 only. Objectives, stages 2 to 4, takeaways, Teach it, numbers, TeX, citations, provenance tags, glossary spans, widgets and check answers are untouched. Agreed exceptions: minimal edits to three stage 6 reveals and one explain-back prompt (Combining vectors, Matrices, Matrix multiplication) to remove process talk (“just”, “this card”, “the widget” became “the picture above”); and a separate correctness commit (section at the end) that also touches one objective and one stage 3 rule on Linear transformations and two reveals.

**How to read it.** Each part shows the old text on the left and the new on the right, taken from the page HTML (calc spans are shown as ⟨calc: name⟩; their values come from tested code and did not change). “CHECK” marks a new judgement or an added claim, or a place where the meaning, not only the wording, could have shifted. A trip-up is named only where the brief documents one (Vectors); where the brief says “find in reader test”, none is invented.

**Metrics** come from `tools/export-text.mjs` on the rendered page, so they include objectives, takeaways, Teach it and checks, which did not change.

**Rules applied on every card.** Process talk removed; “just” removed; contractions in prose, none in definitions, formulas or stage 7 claims; every analogy says where it breaks; symbols read aloud when introduced; backward links only. Module mentions inside Simplified notes are precision statements and do not count toward the one-signpost limit.

**Pre-check of the old text.** Every number in the tagline and stages 1, 5, 6 and 7, and the code behind every data-calc span on these pages, was recomputed before rewriting (with `assets/js/linalg-math.mjs` and by hand). No number was wrong. Four statements were loose or wrong and are corrected in the rewrite (each marked CHECK below): Combining vectors stage 5 (“the only two things a vector space needs”), Matrix multiplication stage 6 step 4 (unclear derivation), Systems stage 6 (credited the row view to the Matrices card), and Linear transformations stage 1 (said grid squares stay parallelograms under a projection). A fifth, Matrix multiplication stage 1 (“as in most machine-learning texts”), could not be checked and is softened.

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
