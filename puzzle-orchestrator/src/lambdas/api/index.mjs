import 'dotenv/config';
import { ulid } from 'ulid';
import { putSession } from '../../common/db.mjs';
import { startStateMachine } from '../../common/sfn.mjs';

function isValidPuzzle(p) {
  return p && typeof p.text === 'string' && p.text.trim().length > 0;
}

export const handler = async (event) => {
  try {
    const body = typeof event?.body === 'string' ? JSON.parse(event.body) : (event?.body || event);
    const puzzle = body.puzzle;
    const llm = body.llm || { provider: 'openai', model: process.env.OPENAI_MODEL || 'gpt-4o-mini' };
    const options = body.options || {
      parallelism: { maxFrameworks: Number(process.env.MAX_FRAMEWORKS || 4), perSolverTimeoutMs: Number(process.env.PER_SOLVER_TIMEOUT_MS || 5000) },
      earlyWinThreshold: Number(process.env.EARLY_WIN_THRESHOLD || 0.98),
      returnTopK: 3
    };

    if (!isValidPuzzle(puzzle)) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid puzzle' }) };
    }

    const sessionId = ulid();
    const now = new Date().toISOString();

    await putSession({
      sessionId,
      status: 'processing',
      puzzle,
      llm,
      options,
      createdAt: now,
      updatedAt: now
    });

    // Kick off Step Functions asynchronously
    await startStateMachine({ sessionId, puzzle, llm, options }, `sess-${sessionId}`);

    return {
      statusCode: 202,
      body: JSON.stringify({ sessionId, status: 'processing' })
    };
  } catch (err) {
    console.error('API error', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) };
  }
};
