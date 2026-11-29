#!/usr/bin/env bash
# The repo's checks. Exit 0 only when the branch is fit to review.
#
# The gate runs this script from the main checkout with the job's worktree as
# the working directory. Keep it fast, deterministic and non-interactive: no
# watch modes, no prompts, nothing that rewrites files.
set -euo pipefail

echo "== backend: install + tests =="
(
  cd backend
  uv sync --frozen
  uv run pytest -q
)

echo "== frontend: install + tests =="
(
  cd frontend
  npm ci --prefer-offline --no-audit --no-fund
  # TODO: add `npm run lint` and `npm run build` once main passes them (8 lint errors,
  # tsc errors in file-upload.test.tsx and vite.config.ts when this was installed)
  npm test
)
