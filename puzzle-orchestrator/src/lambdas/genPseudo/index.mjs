import 'dotenv/config';

function buildPseudo(framework, puzzle, llm) {
  // For now, generate simple, deterministic pseudo (no external calls).
  switch (framework?.type) {
    case 'logic-grid':
      return `// Pseudocode: logic-grid INPUT: categories, clues BUILD TotalSet FOR each clue: apply_clue_once(); propagate() OUTPUT TotalSet`;
    case 'anagram':
      return `// Pseudocode: anagram INPUT: letters, slot_lengths, dictionary SEARCH backtracking with multiset counts`;
    case 'riddle-attr':
      return `// Pseudocode: riddle-attr INPUT: clues_text, knowledge_base TOKENIZE, EXTRACT FEATURES, SCORE CANDIDATES`;
    case 'cryptogram':
      return `// Pseudocode: cryptogram INPUT: ciphertext, wordlist PATTERN MATCH + BACKTRACK + PROPAGATE`;
    default:
      return `// Pseudocode: generic solver`;
  }
}

export const handler = async (event) => {
  const { framework, puzzle, llm } = event || {};
  if (!framework?.found || !framework?.template || !framework.template.trim()) {
    throw new Error('genPseudo: missing real template');
  }
  // Optionally, enforce a minimum length to avoid empty stubs:
  if (framework.template.trim().length < 20) {
    throw new Error('genPseudo: template too short');
  }

  const pseudocode = framework.template;
  return { pseudocode, meta: { framework: framework.type, model: llm?.model } };
};
