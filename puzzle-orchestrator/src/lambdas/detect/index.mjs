export const handler = async (event) => {
  const { puzzle, options } = event;
  const text = (puzzle?.text || '').toLowerCase();

  const candidates = [];

  // Tiny heuristics
  if (/\(.*?,\s*.*?,\s*true|false\)/.test(text) || /clues\s*=\s*\[/.test(text) || /entities/i.test(text)) {
    candidates.push({ type: 'logic-grid', score: 0.8 });
  }
  if (/anagram|letters|rearrange/i.test(text)) {
    candidates.push({ type: 'anagram', score: 0.7 });
  }
  if (/cipher|cryptogram|substitution/i.test(text)) {
    candidates.push({ type: 'cryptogram', score: 0.6 });
  }
  if (/what am i|riddle|has a head/i.test(text)) {
    candidates.push({ type: 'riddle-attr', score: 0.75 });
  }

  // Fallback portfolio
  if (candidates.length === 0) {
    candidates.push(
      { type: 'logic-grid', score: 0.3 },
      { type: 'anagram', score: 0.3 },
      { type: 'riddle-attr', score: 0.3 }
    );
  }

  // Shortlist
  candidates.sort((a, b) => b.score - a.score);
  const maxFw = options?.parallelism?.maxFrameworks || 4;
  return { candidates: candidates.slice(0, maxFw), normalizedPuzzle: puzzle };
};
