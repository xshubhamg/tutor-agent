# tutor-agent

A patient programming tutor built with [eve](https://eve.dev). It teaches one
concept at a time, explains step by step, quizzes you after each explanation,
and tracks your quiz scores so it can tell you what to review.

## What it can do

| Capability         | How it works                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| Step-by-step teaching | Breaks concepts into small ordered steps with short code examples, adapting to your level               |
| Quiz-based checks  | Asks 2–4 questions after each concept (predict output, spot the bug, explain, write a snippet) and grades honestly |
| Real-code lessons  | Read-only GitHub tools (`github__…`) let it anchor explanations in an actual repository you point at      |
| Progress tracking  | `record_quiz_result` persists every graded quiz per session; ask "how am I doing?" for a progress summary |

## Project layout

```
agent/
├── agent.ts                      # Model config (inclusionai/ling-3.0-flash via AI Gateway)
├── instructions.md               # The always-on system prompt: teaching style, tone, rules
├── channels/eve.ts               # Built-in HTTP channel + auth setup
├── extensions/github.ts          # GitHub tools extension, repo-explorer (read-only) preset
├── lib/progress.ts               # Durable per-session quiz-score state (defineState)
└── tools/
    └── record_quiz_result.ts     # Typed tool that records graded quiz results
```

## Setup

Prerequisites: Node.js and a Vercel account.

```sh
npm install

# Authenticate the agent's model calls through the AI Gateway.
# Either link a Vercel project (uses OIDC tokens):
npm exec -- eve link --non-interactive --project <your-project>

# Or set an API key instead:
#   echo "AI_GATEWAY_API_KEY=<key>" >> .env.local

# GitHub access for real-code lessons (read-only usage):
echo "GITHUB_TOKEN=<token>" >> .env.local
```

Create a token at https://github.com/settings/tokens — a classic token with
the `repo` scope is enough for the `repo-explorer` preset.

## Run it

Interactive terminal session (REPL):

```sh
npm exec -- eve dev
```

Or drive it over HTTP. Start the headless server first:

```sh
npm exec -- eve dev --no-ui
```

Then:

```sh
# Start a session
curl -X POST http://127.0.0.1:2000/eve/v1/session \
  -H 'content-type: application/json' \
  -d '{"message":"Teach me Python list slicing."}'

# Stream the reply (NDJSON events)
curl http://127.0.0.1:2000/eve/v1/session/<sessionId>/stream

# Continue the same durable session
curl -X POST http://127.0.0.1:2000/eve/v1/session/<sessionId> \
  -H 'content-type: application/json' \
  -d '{"message":"Quiz me on this."}'
```

## Configuration

| Setting        | Where                          | Default                     |
| -------------- | ------------------------------ | --------------------------- |
| Model          | `agent/agent.ts`               | `inclusionai/ling-3.0-flash`|
| Teaching style | `agent/instructions.md`        | explain → quiz → adapt      |
| GitHub tools   | `agent/extensions/github.ts`   | `repo-explorer` preset      |

Swap the model any time with `eve set --model <provider/model-id>` or by
editing `agent/agent.ts`. To change which GitHub tools are available, adjust
the `preset` / `include` / `exclude` options in `agent/extensions/github.ts`.

## Notes & limits

- Quiz history lives in durable **session** state: it survives crashes and
  restarts but not across sessions. Move it to a database if you need
  cross-session progress.
- The GitHub toolset is intentionally read-only; write actions would require
  changing the preset and adding approval rules.

## Ideas to explore next

- **Web Chat**: redeploy init with `--channel-web-nextjs` for a browser UI.
- **Slack**: `eve add channel/slack` after deploy to tutor people where they work.
- **Deploy**: `eve deploy --non-interactive --yes` once linked to Vercel.
- **Evals**: add behavior tests under evals to keep the teaching style on track.
