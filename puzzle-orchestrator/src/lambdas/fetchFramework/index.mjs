import 'dotenv/config';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({ region: process.env.AWS_REGION || 'us-east-1' });
const BUCKET = process.env.OMNI_BUCKET;
const PREFIX = process.env.OMNI_PREFIX || 'frameworks/';

// Helper to stream S3 body to string
async function bodyToString(body) {
  if (typeof body?.transformToString === 'function') return body.transformToString();
  // Node <18 fallback
  return await new Promise((resolve, reject) => {
    const chunks = [];
    body.on('data', (c) => chunks.push(c));
    body.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    body.on('error', reject);
  });
}

/**
 * Resolve an S3 key for a framework type + optional version.
 * Default to v1.json. You can later add a "latest.json" pointer if desired.
 */
function resolveKey(type, version) {
  const v = version || 'v1';
  // e.g., frameworks/logic-grid/v1.json
  return `${PREFIX}${type}/${v}.json`;
}

export const handler = async (event) => {
  const { type, version } = event || {};
  if (!type) throw new Error('fetchFramework: missing type');
  if (!BUCKET) throw new Error('fetchFramework: OMNI_BUCKET not set');

  const Key = resolveKey(type, version);
  try {
    const out = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key }));
    const txt = await bodyToString(out.Body);
    let parsed;
    try { parsed = JSON.parse(txt); } catch { parsed = { template: txt }; }

    const template = (parsed.template || '').trim();
    if (!template) throw new Error(`Empty template for ${type}@${Key}`);

    return {
      framework: {
        type: parsed.type || type,
        version: parsed.version || version || 'v1',
        template,
        meta: parsed.meta || {},
        found: true
      }
    };
  } catch (err) {
    console.error(`fetchFramework S3 miss for ${type} key=${Key}:`, err?.name || err?.message || err);
    // IMPORTANT: throw so Map iterator Catch can mark this item as skipped
    throw new Error(`FRAMEWORK_NOT_FOUND:${type}`);
  }
};