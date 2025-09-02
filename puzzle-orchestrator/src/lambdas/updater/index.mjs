import { updateSession } from '../../common/db.mjs';

export const handler = async (event) => {
  const { sessionId, final } = event; // final -> {best, ranked}
  if (!sessionId) throw new Error('Missing sessionId');

  if (final?.best?.ok) {
    await updateSession(sessionId, {
      status: 'done',
      result: final,
      error: null
    });
  } else {
    await updateSession(sessionId, {
      status: 'error',
      error: { message: 'No valid solution', meta: final }
    });
  }
  return { ok: true };
};
