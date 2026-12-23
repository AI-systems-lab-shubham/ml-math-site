// Mounts a concept page's questions (Predict, Spot it, Explain it back) and saves the first attempt at Predict and Spot it.
// The questions work before the progress store exists: attempts made early wait here, with the time they were made.
// Explain it back text is never saved.
import { mountPredict, mountSpotIt, mountExplain } from "./widgets.mjs";

/** Returns { connect(shell) }: call it once the shell is ready. A null shell (course.json did not load) saves nothing. */
export function mountQuestions(predictions) {
  const conceptId = document.querySelector('meta[name="concept-id"]')?.content;
  const seed = Math.floor(Math.random() * 2 ** 32);   // one per page load
  let waiting = [];
  let send = (attempt) => waiting.push(attempt);
  const onAttempt = (itemId, correct, hint) => send({ itemId, correct, hint, at: new Date().toISOString() });

  document.querySelectorAll("[data-predict]").forEach((h) => mountPredict(h, predictions[h.dataset.predict], onAttempt));
  document.querySelectorAll(".spot-it").forEach((h) => mountSpotIt(h, { seed, onAttempt }));
  document.querySelectorAll(".explain-back").forEach(mountExplain);

  return {
    connect(shell) {
      if (!shell?.progress) return;
      send = ({ itemId, ...attempt }) => shell.progress.recordAttempt(conceptId, itemId, attempt);
      waiting.forEach(send);
      waiting = [];
    },
  };
}
