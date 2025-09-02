import { getSession } from '../../common/db.mjs';

export const handler = async (event) => {
  try {
    const qs = event?.queryStringParameters || {};
    const sessionId = qs.sessionId || (event?.pathParameters?.sessionId);
    if (!sessionId) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing sessionId' }) };
    }
    const item = await getSession(sessionId);
    if (!item) return { statusCode: 404, body: JSON.stringify({ error: 'Not found' }) };
    return { statusCode: 200, body: JSON.stringify(item) };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) };
  }
};
