# Attention trial (31 December 2026)

> **Correction, 31 December 2026.** Two results below did not hold when the same code was run again. Do not quote them.
> - "10 of 10 random starts" (attention, rate 0.02, 1,600 steps): starts 1 to 10 gave 9 of 10 on a Mac, with start 6 stuck at 12 of 60 places. Starts 1 to 20 gave 16 of 20 on a Linux machine, counting at least 59 of 60 on both questions. The same start can pass on one machine and fail on another.
> - "Whole story, no attention: 93% and 91%" came from 3 starts. Over 10 starts, a similar model (22,045 numbers, 800 steps) averaged 88% on places and 87% on colours.
>
> The current figures and the plan are in `docs/CAPSTONE-PLAN.md`. The page no longer loads fonts from Google, so it uses system fonts.

A throwaway experiment for the Module 10 capstone. It is reference material, not site code: rebuild it with tests before using any of it.

## Files
- `core.js`: story generator, both models with hand-derived gradients, Adam, and scoring. No libraries.
- `attention-training-stories.txt`: the 400 training stories.
- `attention-unseen-test-stories.txt`: 60 test stories. Their combinations of name, place, colour and thing never appear in training.
- `attention-trial-page.html`: the page that trains both models in the browser.

## The task
Stories follow one pattern: "tom went to school with a blue cup . nobody was in a hurry . tom came back from school . the cup looked blue ."
Two words can only be known by looking back: the place after "from" and the colour after "looked".
The vocabulary is 48 words, counting the full stop, plus a start marker.

## The models
| | Without attention | With attention |
|---|---|---|
| Sees | the last 3 words | every earlier word |
| Design | embeddings, one tanh hidden layer, softmax | embeddings plus positions, one attention head (d = 24, causal), added back to the input, softmax |
| Adjustable numbers | 2,701 | 5,281 |

Settings that worked: 400 stories, batches of 16, Adam with learning rate 0.02, 1,600 steps. Training both took about 20 seconds in desktop Chrome on the test machine. No phone was tested.

## Results on unseen stories
| Model | Place right | Colour right | Runs |
|---|---|---|---|
| Last 3 words | about 20% | about 20% (random guessing is 20%) | 4 |
| Attention, rate 0.02, 1,600 steps | 100% | 100% | 10 of 10 random starts |
| Attention, rate 0.03, 1,600 steps | 84% on average, worst 20% | 91% on average, worst 23% | 10 |
| Attention, plain gradient descent, rate 1, 1,600 steps | 87% on average, worst 48% | 60% on average, worst 18% | 4 |
| Whole story, no attention (21,837 numbers), 800 steps | 93% | 91% | 3 |

Gradients were checked against numerical estimates: worst relative error 0.0000017.

## Lessons for the capstone
1. **The first design failed.** Holding back fixed place and colour pairs taught the model that those pairs never occur. Hold back random combinations instead.
2. **Adam is needed** for reliable training in this time, so the capstone must explain it briefly.
3. **Do not claim that only attention can solve this.** A model that sees the whole story gets about nine in ten right, with about four times as many numbers and nearly three times the training time.
4. **The highlighted word is not always the reason.** Over 8 random starts, the most-watched word was the right one 70% to 100% of the time, while every answer was right. A likely reason is that the model learns one default place or colour. This has not been proved.
5. **Learning rate matters.** 0.03 was worse than 0.02.

## Inventing attention: the reasoning, step by step
This is a reconstruction for teaching, not the exact history. Each idea fixes a problem in the one before. The task: "tom went to school with a blue cup ... tom came back from ___"

1. **Use the last few words.** "came back from" could be followed by any place. The answer is too far back.
2. **Use every word, each in a fixed slot.** This can work, but it needs many more numbers, and the place changes slots from story to story.
3. **Average all the earlier words.** Position no longer matters, but "school" is drowned out by "a", "with" and "the".
4. **Use a weighted average.** Give "school" a big weight. But the weights must change with every story, so they cannot be fixed in advance.
5. **Let the words decide.** "from" gets a query: "I'm looking for a place." Each earlier word gets a key: "I'm a place" or "I'm a colour."
6. **Compare them with a dot product.** It is large when the two match. Invented scores: tom 0, school 4, blue 0.
7. **Turn scores into shares with softmax.** About 2%, 96% and 2%.
8. **Keep scores from growing too large.** Longer lists of numbers give bigger scores, and softmax then picks one word almost completely, which makes learning slow. Divide by the square root of d first. With d = 2, school becomes 89%.
9. **Separate being found from what is passed on.** What makes a word easy to find is not always what is useful once found. So each word also gets a value, and the values are averaged.
10. **Hide the future.** In training, a word must not see the words after it, or it could copy the answer.
11. **Nobody writes the queries, keys or values.** They start random, and backpropagation nudges them until "from" learns to look for places.

attention = softmax(query · key ÷ √d) × value

**History, to be checked against the papers before use:** Bahdanau, Cho and Bengio (2014) used attention for translation, with a different way of scoring matches. Vaswani et al. (2017) built a whole model around the scaled dot-product version.
