import 'dotenv/config';
import { SFNClient, StartExecutionCommand } from '@aws-sdk/client-sfn';

const sfn = new SFNClient({ region: process.env.AWS_REGION || 'us-east-1' });
const STATE_MACHINE_ARN = process.env.STATE_MACHINE_ARN;

export async function startStateMachine(input, nameHint) {
  const name = `${nameHint}-${Date.now()}`.slice(0, 80); // unique-ish
  const cmd = new StartExecutionCommand({
    stateMachineArn: STATE_MACHINE_ARN,
    input: JSON.stringify(input),
    name
  });
  return sfn.send(cmd);
}
