// The settings of the two models in the tiny predictor (Module 10). The page's worker and tools/train-demo.mjs both read them from here.
export const PLACES_KEPT = 48;   // rows in the place table: more than the longest story needs
const SCHEDULE = { rate: 0.02, steps: 1200, fallFrom: 600, end: 0.001 };   // chosen on random starts 1 to 30, before starts 31 to 60 were run
export const DEMO = {
  attention: { model: { d: 32, queryScale: 0.1 }, training: SCHEDULE },
  window: { model: { sees: 3, d: 12, hidden: 24 }, training: SCHEDULE },
};
