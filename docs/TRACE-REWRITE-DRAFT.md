> Note: the page text (modules/03-matrix-decompositions/trace/index.html) is the source of truth, not this draft.
> This draft predates the two wording fixes in 1629755: stage 5 "only by cycling them" and stage 1 "ties them together through one identity".

# Trace: Build (B) rewrite draft

Mode B, basis: judgement (CARD-BRIEFS.md). Rewrites header, stage 1, 5, 6, 7. Objectives, stage 2 to 4, key takeaways, Teach it, numbers and sources are untouched.

## Header
Before: "Builds on: Matrix-vector and matrix-matrix multiplication, Transpose, identity and inverse, Norms: L1 and L2 (a suggestion, not a lock)"
After: "Before this: Matrix multiplication, Transpose, identity and inverse, Norms"

Tagline, before: "One number from adding the diagonal, with a surprising rule about products."
After: "One number from the diagonal, and a rule about products that looks wrong at first."

## 01 Meaning (B: question first, one recall line)
Is there one number that sums up a square table? There are plenty, and the trace is the simplest. Walk down the table from the top left corner to the bottom right and add the entries you step on. Those entries are the diagonal, and their sum is the trace. Everything off the diagonal is ignored.

You already have what you need to see why this is worth having: matrix multiplication, transposes, and the sum of squared entries from the Norms card. The trace is where those three meet.

We write the trace of A as tr(A). Read a_ii as "a-i-i": the entry in row i and column i. The trace adds those for every i.

[formula line unchanged: tr(A) = Σ a_ii = a_11 + a_22 + ⋯ + a_nn]

## 05 Why and when
Why keep a number that throws most of the table away? Because it behaves well. It adds: tr(A + B) = tr(A) + tr(B). It scales: tr(cA) = c·tr(A). And it ignores the order of a product: tr(AB) = tr(BA).

That last one should make you suspicious. AB and BA are usually different matrices, as the worked example showed, and yet their traces match. It reaches three matrices in only one way: you can move the last matrix to the front, so tr(ABC) = tr(CAB) = tr(BCA), but swapping two neighbours can change the answer.

**When it does not fit.** The trace ignores everything off the diagonal, so very different matrices can share a trace. It can also be negative or zero, so it is not a measure of size. For size, use tr(AᵀA), the sum of all the squared entries, which is 30 for the matrix in the worked example (1 + 4 + 9 + 16). That is the squared Frobenius norm.

## 06 How to arrive at it (Motivated, story form)
Suppose you want to squeeze a square table into one number, and you have three wishes. If you add two tables, the numbers add. If you scale a table, the number scales. And if you multiply two tables, the number doesn't care which order you did it in.

Try some candidates. The product of the diagonal entries doesn't add. The largest entry doesn't add either. The sum of the diagonal adds and scales.

Does it ignore the order? Write the product out entry by entry: tr(AB) = Σᵢ Σⱼ aᵢⱼ bⱼᵢ, and tr(BA) = Σᵢ Σⱼ bᵢⱼ aⱼᵢ. These are the same terms with the names i and j swapped, so the order doesn't matter.

An honest limit: this is a motivated choice, not a forced one. The diagonal sum fits the wishes, and we haven't shown it is the only number that does.

Before you continue, predict: is tr(ABC) always equal to tr(BAC)?
▸ I have made my prediction: show the reasoning
No. Moving the first matrix to the back, or the last to the front, keeps the trace: tr(ABC) = tr(BCA) = tr(CAB). Swapping two neighbours can change it. Take A with rows (0, 1) and (0, 0), B with rows (0, 0) and (1, 0), and C with rows (1, 0) and (0, 0). Then tr(ABC) = 1 but tr(BAC) = 0.

## 07 In an LLM
- Conceptual link: the squared size of a weight matrix. Weight decay penalises the squared L2 norm of the weights (see the Norms card), and for a weight matrix W that sum of squared entries is tr(WᵀW). That is an identity about numbers. It doesn't say how any model is trained beyond what the Norms card states.
- To be straight with you: no specific, documented step of a language model is a trace.

Simplified. The identity holds for any matrix. It is a different way of writing a sum, not a claim about a particular model.

---

## Facts-preserved check (for the reviewer)
- Numbers: 5 (tr of (1,2;3,4)), 30 (tr(AᵀA) = 1+4+9+16), diagonal 2 + 4 + 3 = 9 in the picture, unchanged.
- Rules kept: additive, scales, tr(AB) = tr(BA), cyclic for three matrices, neighbour swap can change it.
- Caveats kept: can be negative or zero, throws away off-diagonal, not a size measure, motivated not forced, Conceptual link label, "no documented step", Simplified.
- Removed: "the tests include an example where it does" (process talk). Replaced by a worked counterexample. I checked it by computation: tr(ABC) = 1, tr(BAC) = 0 for the three matrices above. Claude Code must put this check in the card's tests so the text and the code agree.
- Added, not a claim: the recall line in stage 1 saying the trace ties together multiplication, transposes and the squared-entries sum. That is true of tr(AᵀA), which uses all three.

## Judgement calls to look at
1. Stage 1 now opens with "Is there one number...?" Is that the question a real reader would ask? The reader test will tell.
2. The recall line names three cards. The Matrices card is in the brief's recall; I used the three the existing header lists, since those are the ones the card actually uses.
3. I left the Real life stage and Teach it alone. Real life already uses everyday tables (people moving between towns, photo labels), which is good Build-mode material.
