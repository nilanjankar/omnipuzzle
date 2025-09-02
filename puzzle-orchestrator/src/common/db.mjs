import 'dotenv/config';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const REGION = process.env.AWS_REGION || 'us-east-1';
const TABLE = process.env.PUZZLE_TABLE || 'PuzzleSessions';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }), {
  marshallOptions: { removeUndefinedValues: true }
});

export async function putSession(item) {
  await ddb.send(new PutCommand({ TableName: TABLE, Item: item }));
  return item;
}

export async function getSession(sessionId) {
  const out = await ddb.send(new GetCommand({ TableName: TABLE, Key: { sessionId } }));
  return out.Item || null;
}

export async function updateSession(sessionId, attrs) {
  const sets = [];
  const names = {};
  const values = {};
  let idx = 0;
  for (const [k, v] of Object.entries(attrs)) {
    const nk = `#k${idx}`;
    const nv = `:v${idx}`;
    names[nk] = k;
    values[nv] = v;
    sets.push(`${nk} = ${nv}`);
    idx++;
  }
  sets.push('#updatedAt = :now');
  names['#updatedAt'] = 'updatedAt';
  values[':now'] = new Date().toISOString();

  const UpdateExpression = `SET ${sets.join(', ')}`;
  await ddb.send(new UpdateCommand({
    TableName: TABLE,
    Key: { sessionId },
    UpdateExpression,
    ExpressionAttributeNames: names,
    ExpressionAttributeValues: values
  }));
}
