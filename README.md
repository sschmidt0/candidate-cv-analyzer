# CV Analyzer Platform

AI CV analyzer:

- **Candidate** (`/api/candidate/*`, page `/busco-trabajo`): feedback on your own CV, optionally against a job offer. Match score, ATS checklist, rewritten bullets, gap analysis, and a chat grounded in a CV best-practices knowledge base (RAG).

## Stack

- **Backend:** FastAPI, LangChain, Claude (`claude-sonnet-5-5`) with structured output, Chroma for RAG.
- **Frontend:** React + TypeScript + Vite.

Anthropic has no embeddings API, so the knowledge base is embedded with OpenAI `text-embedding-3-small`. `OPENAI_API_KEY` is optional: without it, analysis runs without RAG context.

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/candidate/analyze` | multipart: `cv_file`, `job_text` (optional) | CV text + `AnalysisResult` |
| POST | `/api/candidate/chat` | JSON `ChatRequest` | `{content}` |
| POST | `/api/candidate/chat/stream` | JSON `ChatRequest` | Server-sent events: `{token}` … `[DONE]` |

CVs can be PDF or DOCX, up to 10 MB.

Every route needs the `X-Access-Code` header to match `ACCESS_CODE` (empty disables the check, for local use only; the upload page has a field for it). Each request reserves its worst-case tokens against an hourly budget per client and for the whole service (`HOURLY_TOKEN_BUDGET_*`), and returns 429 once spent. Budgets live in memory, so they are per worker process. Interactive docs at http://localhost:8000/docs.

## Run with Docker

```bash
cp backend/.env.example backend/.env   # add ANTHROPIC_API_KEY (and OPENAI_API_KEY for RAG)
docker compose up --build
```

- App: http://localhost:8080
- API docs: http://localhost:8000/docs

On first start the backend builds the knowledge base if `OPENAI_API_KEY` is set. It is stored in the `chroma_db` volume, so later starts reuse it. To rebuild it, run `docker compose down -v`.

## Deploy on Railway

Create two services in one project from this repo, one per folder (each has a `Dockerfile` and `railway.json`):

| Service | Root directory | Public domain | Variables |
|---|---|---|---|
| `backend` | `backend` | no | `ANTHROPIC_API_KEY`, `ACCESS_CODE`, optional `OPENAI_API_KEY`, `HOURLY_TOKEN_BUDGET_*` |
| `frontend` | `frontend` | yes | `BACKEND_URL=http://backend.railway.internal:8000` |

- Name the backend service `backend`, or change `BACKEND_URL` to match its name. The backend listens on port 8000. Railway provides the frontend's `PORT`.
- If the project's private network is IPv6-only (older Railway environments), add `HOST=::` to the backend.
- Add a volume mounted at `/app/chroma_db` on the backend if you set `OPENAI_API_KEY`, so the knowledge base is built once and not on every deploy.
- Set `ACCESS_CODE` before sharing the link: empty disables the check.

## Run locally

Backend (uses [uv](https://docs.astral.sh/uv/)):

```bash
cd backend
cp .env.example .env               # add ANTHROPIC_API_KEY (and OPENAI_API_KEY for RAG)
uv sync
uv run python scripts/ingest.py    # once, builds the knowledge base (needs OPENAI_API_KEY)
uv run fastapi dev app/main.py     # http://localhost:8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173, proxies /api to the backend
```

## Tests

```bash
cd backend && uv run pytest        # LLM calls are faked, no API cost
cd frontend && npm test
```
