// The settings of the two models in the tiny predictor (Module 10). The page's worker and tools/train-demo.mjs both read them from here.
export const PLACES_KEPT = 48;   // rows in the place table: more than the longest story needs
const STEPS = 1200;
// Plain gradient descent with a fixed step size. Both step sizes were chosen on random starts 1 to 30, before starts 61 to 90 were run. (Starts 31 to 60 were used up by an earlier choice.)
export const DEMO = {
  attention: { model: { d: 32, queryScale: 0.1 }, training: { rate: 3, steps: STEPS } },
  window: { model: { sees: 3, d: 12, hidden: 24 }, training: { rate: 0.3, steps: STEPS } },
};
