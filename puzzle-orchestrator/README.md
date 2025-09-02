# why gave it up

## Soduku 
1. Is rules based, so specialzed apps exist
2. I am close to solving it, but is it worth it? RUle-based means there will be competition
3. Focus on things which are
  a. Non rule based
  b. Non patttern based where LLMs also struggle
  c. Practical application
  d. archive this for now

# Where I left
Not compied or built yet


# Creating the project
``` bash
## Step 1: Create the directory structure
## The mkdir command in PowerShell will create a directory and any necessary parent directories in one go.

mkdir -Path 'puzzle-orchestrator/infra', 'puzzle-orchestrator/src/common', 'puzzle-orchestrator/src/lambdas/api', 'puzzle-orchestrator/src/lambdas/status', 'puzzle-orchestrator/src/lambdas/detect', 'puzzle-orchestrator/src/lambdas/fetchFramework', 'puzzle-orchestrator/src/lambdas/genPseudo', 'puzzle-orchestrator/src/lambdas/execPseudo', 'puzzle-orchestrator/src/lambdas/validateScore', 'puzzle-orchestrator/src/lambdas/pickBest', 'puzzle-orchestrator/src/lambdas/updater'

## Step 2: Create the placeholder files
### The New-Item command with the -ItemType File flag is the PowerShell equivalent to the touch command, and it can create multiple empty files at once.

New-Item -ItemType File -Path 'puzzle-orchestrator/.env.example', 'puzzle-orchestrator/.gitignore', 'puzzle-orchestrator/package.json', 'puzzle-orchestrator/README.md', 'puzzle-orchestrator/infra/state-machine.asl.json', 'puzzle-orchestrator/src/common/db.mjs', 'puzzle-orchestrator/src/common/sfn.mjs', 'puzzle-orchestrator/src/lambdas/api/index.mjs', 'puzzle-orchestrator/src/lambdas/status/index.mjs', 'puzzle-orchestrator/src/lambdas/detect/index.mjs', 'puzzle-orchestrator/src/lambdas/fetchFramework/index.mjs', 'puzzle-orchestrator/src/lambdas/genPseudo/index.mjs', 'puzzle-orchestrator/src/lambdas/execPseudo/index.mjs', 'puzzle-orchestrator/src/lambdas/validateScore/index.mjs', 'puzzle-orchestrator/src/lambdas/pickBest/index.mjs', 'puzzle-orchestrator/src/lambdas/updater/index.mjs'

## 3. 🗃️ DynamoDB schema
Table: PuzzleSessions
PK: sessionId (string)

Item shape:
    {
    "sessionId": "01J7...ULID",
    "status": "processing|done|error",
    "puzzle": { "text": "...", "attachments": [], "hints": {} },
    "llm": { "provider": "openai", "model": "gpt-4o-mini" },
    "options": { "earlyWinThreshold": 0.98, "parallelism": { "maxFrameworks": 4 } },
    "result": { /* populated when done */ },
    "error": { /* populated on error */ },
    "createdAt": "2025-09-01T00:00:00.000Z",
    "updatedAt": "2025-09-01T00:00:05.123Z"
    }

##4 🔐 IAM (quick pointers)

Grant these to your roles:
API/Status Lambdas:
    dynamodb:PutItem, GetItem, UpdateItem on PuzzleSessions
    states:StartExecution on your state machine
Workers:
    dynamodb:UpdateItem for the updater
    (Optional) secretsmanager:GetSecretValue later

```

# Puzzle Orchestrator (AWS Lambda + Step Functions + DynamoDB)

## What it does
- POST /start -> creates a session in DynamoDB (status "processing"), starts Step Functions async, returns sessionId.
- GET /status?sessionId=... -> returns session record (status, result).

## Env
Copy `.env.example` to `.env` and set values.

## DynamoDB
Create table `PuzzleSessions` with PK `sessionId` (string).

## Deploy
Wire lambdas + Step Functions with SAM/Serverless/Terraform.
Set lambda env vars from `.env` or SSM/Secrets Manager later.

## Endpoints (example via API Gateway)
- POST /start
  Body:
  {
    "puzzle": {"text":"..."},
    "llm": {"provider":"openai","model":"gpt-4o-mini"},
    "options": {"parallelism":{"maxFrameworks":4},"earlyWinThreshold":0.98}
  }
- GET /status?sessionId=01J7XYZ...

## Notes
- Worker lambdas are stubbed but structured; replace with real logic.
- Move OpenAI/Gemini keys to Secrets Manager in prod.
- Use Step Functions **Standard** for long runs, **Express** for faster/shorter.
# S3 instruction files (pre-existing bucket)
Bucket: omnipuzzleinstructions
Keys:
  frameworks/logic-grid/v1.json
  frameworks/anagram/v1.json
  frameworks/riddle-attr/v1.json
  frameworks/cryptogram/v1.json

Example JSON:
{
  "type": "logic-grid",
  "version": "v1",
  "template": "// Pseudocode: logic-grid ...",
  "meta": { "notes": "anything you want"}
}

