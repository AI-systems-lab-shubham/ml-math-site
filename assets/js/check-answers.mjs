// The registry of numeric-answer functions that data/checks/*.json may name. Each is a thin call into tested maths
// (tests/decomposition-math.test.mjs, tests/calculus-math.test.mjs, tests/probability-math.test.mjs, tests/optimisation-math.test.mjs, tests/information-math.test.mjs, tests/network-math.test.mjs, tests/attention-math.test.mjs); tests/checks.test.mjs pins the value each one returns.
import { stepsToDraw } from "./story-math.mjs";
import {
  det2, trace, eigenvalues2, discriminant2, svd, rankFromSingular, storageTruncated, storageLoRA, storageFull,
  bestErrorFrobSq, bestErrorSpectral, powerViaEigen, traceOfProduct3, matMul, frobeniusSq, signedArea, unitSquareImage, shapeOf,
} from "./decomposition-math.mjs";
import { secantSlope, sample, chainSlopes, lineStep, squareStep, gradLength, bowlGrad, forwardBackward, lineLossGrad } from "./calculus-math.mjs";
import { BAG, EVENTS, unionProbability, conditional, softmax } from "./probability-math.mjs";
import { DATA, meanSquare, descentStep } from "./optimisation-math.mjs";
import { surprise, averageSurprise } from "./information-math.mjs";
import { NET, pathSlopes, neuron, runSquared, pMinusY, oneRight } from "./network-math.mjs";
import { tableSize, scaledScore, allowedScores } from "./attention-math.mjs";

export const answers = {
  det2: (A) => det2(A),
  trace: (A) => trace(A),
  traceOfProduct: (A, B) => trace(matMul(A, B)),
  traceOfProduct3: (A, B, C) => traceOfProduct3(A, B, C),
  areaOfUnitSquareImage: (A) => signedArea(unitSquareImage(A)),
  discriminant2: (A) => discriminant2(A),
  largerEigenvalue: (A) => eigenvalues2(A)[0],
  smallerEigenvalue: (A) => eigenvalues2(A)[1],
  powerEntry: (A, n, i, j) => powerViaEigen(A, n)[i][j],
  singularValue: (A, i) => svd(A).s[i],
  singularProduct: (A) => { const s = svd(A).s; return s.reduce((p, v) => p * v, 1); },
  sumSquaredEntries: (A) => frobeniusSq(A),
  rank: (A) => { const [m, n] = shapeOf(A); return rankFromSingular(svd(A).s, m, n); },
  storageTruncated: (m, n, k) => storageTruncated(m, n, k),
  storageLoRA: (m, n, r) => storageLoRA(m, n, r),
  storageFull: (m, n) => storageFull(m, n),
  errorFrobSq: (A, k) => bestErrorFrobSq(svd(A).s, k),
  errorSpectral: (A, k) => bestErrorSpectral(svd(A).s, k),
  // Module 4
  averageSlopeOfSquare: (x, h) => secantSlope((v) => v * v, x, h),
  partialXOfSample: (x, y) => sample.byX(x, y),
  slopeOfSquaredLine: (a, b, x) => chainSlopes([lineStep(a, b), squareStep], x).product,
  steepestSlopeOfBowl: (x, y) => gradLength(bowlGrad(x, y)),
  slopeForSecondWeight: (net) => forwardBackward(net).slopes.w2,
  // Module 5
  bagEitherEvent: (a, b) => unionProbability(BAG, EVENTS[a].test, EVENTS[b].test),
  shareOfGroup: (both, group) => conditional(both, group),
  // softmax of the scores ln(n) for each n in the list: the share of entry i
  softmaxOfLogs: (list, i) => softmax(list.map(Math.log))[i],
  // Module 6
  averageSquaredMiss: (misses) => meanSquare(misses),
  // w after one step on the TOTAL squared miss of the two points, with b held still
  wAfterOneStep: (w, b, rate) => descentStep([w], [lineLossGrad(DATA, w, b)[0]], rate)[0],
  // Module 7
  surpriseInBits: (wanted, all) => surprise(wanted / all),
  averageSurpriseInBits: (given) => averageSurprise(given),
  // Module 10: x feeds 2x and x + 1, and both are squared
  slopeOverTwoSquares: (x) => pathSlopes([{ a: 2, b: 0 }, { a: 1, b: 1 }], [0, 0], x).sum,
  neuronOutput: (w, b, x) => neuron(w, b, x).h,
  // slope of the running example's squared misses for the first-layer weight into sum i from input j
  firstLayerSlope: (x, targets, i, j) => runSquared(NET, x, targets).slopes.W[i][j],
  slopeForScore: (p, right, i) => pMinusY(p, oneRight(p.length, right))[i],
  scaledScore: (q, k) => scaledScore(q, k),
  embeddingEntries: (words, width) => tableSize(words, width),
  allowedScores: (n) => allowedScores(n),
  stepsToDraw: (stories, batch) => stepsToDraw(stories, batch),
};
