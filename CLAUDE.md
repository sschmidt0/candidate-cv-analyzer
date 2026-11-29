# CV Analyzer

See `README.md` for what the project does and its API.

## Set up a fresh checkout

```bash
cd backend && cp .env.example .env && uv sync        # ANTHROPIC_API_KEY (OPENAI_API_KEY optional, enables RAG)
cd frontend && npm install
```

Tests don't need API keys (LLM calls are faked).

## Dev servers

```bash
cd backend && uv run fastapi dev app/main.py --port <port>      # default 8000
cd frontend && npm run dev -- --port <port>                      # default 5173, proxies /api to :8000
```

When running servers for a factory job, use ports from the job's range. The
frontend proxy target is hard-coded to `http://localhost:8000` in
`frontend/vite.config.ts`, so a job that runs both servers must run the backend
on 8000 or change that target locally without committing it.

## Validation

Same as `factory/checks.sh`:

```bash
cd backend && uv run pytest
cd frontend && npm run lint && npm run build && npm test
```

## Frontend styling

Colors, radii and shadows come from the tokens in `:root` in `frontend/src/index.css`;
a new value becomes a new token there, not a literal in component CSS. The shared
`:focus-visible` and `prefers-reduced-motion` rules live in the same file.
`frontend/src/styles.test.ts` fails if a component CSS file uses a raw color.

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through
intake → spec → build → gate → review → approve, one PR per issue. State is in
`factory/jobs/` (gitignored); `factory/bin/job` is its only writer. Checks:
`factory/checks.sh`. Dashboard: `cd factory && python3 -m http.server`, then
open http://localhost:8000/dashboard.html.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.
