export const handler = async (event) => {
  // event.scoredResults is an array of items shaped like:
  //   { scored: { ok, finalScore, ... }, exec: {...}, pseudo: {...}, framework: {...} }
  const results = event?.scoredResults || [];
  const flattened = results.map(r => ({
    score: r?.scored?.finalScore ?? 0,
    ok: !!r?.scored?.ok,
    result: r?.exec,
    framework: r?.framework?.framework?.type || 'unknown',
    evidence: r?.scored?.evidence || []
  }));

  flattened.sort((a, b) => b.score - a.score);
  const best = flattened[0] || null;

  return {
    best,
    ranked: flattened.slice(0, event?.options?.returnTopK || 3)
  };
};
