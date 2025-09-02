// Simple composite score like we discussed
function clamp01(x){ return Math.max(0, Math.min(1, x)); }

export const handler = async (event) => {
  const { puzzle, result } = event;

  // Replace with real validation per solver type. Here: dummy validations.
  const valid = !!result?.solverOutput;
  const coverage = 1.0;       // pretend we covered all constraints
  const plausibility = 0.7;   // pretend OK
  const model_confidence = 0.6;

  const alpha = 0.7, beta = 0.15, gamma = 0.10, delta = 0.05;
  const raw = alpha * (valid ? 1 : 0) + beta * coverage + gamma * plausibility + delta * model_confidence;
  const penalty = valid ? 0 : 0.15;
  const finalScore = clamp01(raw - penalty);

  return {
    ok: valid,
    coverage: { satisfied: coverage, total: 1 },
    plausibility: { score: plausibility },
    model_confidence,
    evidence: valid ? ['structure ok'] : ['missing solver output'],
    finalScore
  };
};
