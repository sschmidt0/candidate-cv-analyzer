# CV Analyzer (candidate edition)

An AI assistant that gives job seekers structured, honest feedback on their CV. Upload a PDF or DOCX, optionally paste a
job offer, and get a calibrated match score, an ATS checklist, a requirement-by-requirement gap analysis, rewritten
bullets and a chat that answers follow-up questions, all grounded in a CV best-practices knowledge base (RAG).

The interface is in **Spanish** and the analysis follows the language of the CV. The knowledge base is built from
public Catalan and Spanish CV guidance, with Barcelona Activa among its main sources.

> **Status:** working end to end (backend, frontend, Docker, Railway deploy). It is a portfolio project, not a
> commercial product. See [Known limitations](#known-limitations) for what it does not do.

## What it does

| Feature | What you get |
|---|---|
| **Match score (0-100)** | Weighted average of four categories: relevant experience (30%), skills and technologies (30%), education and certifications (20%), presentation and format (20%). Without a job offer it scores the overall strength of the CV. |
| **Competitiveness level** | `alto` / `medio` / `bajo` for the offer, with a short justification written to the candidate. |
| **Gap analysis** | 5-8 requirements from the offer, each marked `cumple`, `parcial` or `no cumple`, with evidence from the CV and actionable advice. |
| **Section scores** | 0-10 for Experiencia, Formación, Habilidades técnicas, Idiomas and Diseño y formato, using a written rubric. |
| **Strengths and weaknesses** | Strengths cite evidence from the CV. Weaknesses are exactly five, one per CV section. |
| **ATS checklist** | 5-7 pass/fail checks (format, tables, length, standard sections, keywords...). |
| **Keywords** | Relevant keywords from the offer and whether each appears in the CV. |
| **Rewritten bullets** | Original vs improved wording shown as a word diff. Rewrites may not invent figures or experience. |
| **Tone issues** | Weak verbs, passive voice and generic phrases, with a suggested fix. |
| **Interview questions** | 4-5 likely questions for the profile and offer. |
| **Chat** | Streaming chat about the CV, the offer and the analysis. Answers cite the knowledge-base file they come from. |
| **Upload warnings** | Hidden text found in the file, several CVs merged into one, or text that looks aimed at an AI. |

The frontend has an example page (`/ejemplo`) with a sample analysis, so the result can be seen without an API key.

## Architecture

```
                  ┌────────────────────────── frontend (React + TypeScript + Vite, nginx) ──────────────────────────┐
  browser  ──────▶│ /busco-trabajo  upload CV + offer   /analysis  results   /chat  streaming chat   /ejemplo  /privacidad │
                  └───────────────────────────────────────────────┬──────────────────────────────────────────────────┘
                                                                   │ /api/*  (X-Access-Code header)
                  ┌────────────────────────── backend (FastAPI) ───▼─────────────────────────────────────────────────┐
                  │ guards: access code → token budget (per client + global) → size limits                            │
                  │                                                                                                    │
                  │ POST /api/candidate/analyze                         POST /api/candidate/chat[/stream]              │
                  │  1. parse PDF/DOCX (visible text only)               1. reserve tokens                             │
                  │  2. reserve tokens, scan for injection phrases       2. RAG: top-3 chunks (query = recent turns)   │
                  │  3. RAG: top-4 chunks (query = offer or CV start)    3. sanitize + wrap CV, offer, prior analysis  │
                  │  4. sanitize + wrap CV and offer as untrusted data   4. Claude, answer streamed as SSE tokens      │
                  │  5. Claude → structured output (Pydantic schema)                                                   │
                  │  6. recompute match score in code                                                                  │
                  └───────────────┬─────────────────────────────────────────────┬──────────────────────────────────────┘
                                  │                                             │
                        Claude (claude-sonnet-5-5)                     Chroma vector store
                        via LangChain, JSON-schema output              12 knowledge-base files, embedded with
                                                                       OpenAI text-embedding-3-small
```

### Stack

- **Backend:** Python 3.12, FastAPI, LangChain (`langchain-anthropic`), Pydantic v2 and pydantic-settings, `pdfplumber`,
  `python-docx`, Chroma, managed with [uv](https://docs.astral.sh/uv/).
- **Frontend:** React 19, TypeScript, Vite, React Router, `react-markdown`, Framer Motion, tested with Vitest and
  Testing Library.
- **Infrastructure:** Docker (one image per service), Docker Compose, nginx as the frontend server and API proxy,
  Railway configuration for both services.

## Design decisions

### Structured output, not free text
The analysis is not parsed from prose. The model is constrained to a JSON schema defined by Pydantic models in
`backend/app/models/candidate.py` (`method="json_schema"` in `core/llm.py`). The frontend gets typed data (scores,
lists, enums such as `cumple`/`parcial`/`no cumple`) and the schema's field descriptions double as instructions to
the model.

### The model proposes, the code enforces
LLMs are bad at arithmetic and at keeping numbers consistent with each other, so the final numbers are not trusted
as returned (`services/candidate_analysis.py`):

- `matchScore` is recomputed in code as the weighted average of the four breakdown categories.
- If every category score is 30 or lower, the model probably multiplied them by their weights already. They are
  converted back to raw 0-100 values before averaging.
- The competitiveness level and the score must agree: a level of `alto` raises a score below 65 to 65, and `medio`
  raises one below 40 to 40. The clamp only ever raises the score, never lowers it.
- The score is recomputed only when there is a job offer.

The prompt also contains explicit calibration rules, for example a frontend profile against a backend offer cannot
score above 40, and a category cannot exceed 20 if the offer's main technology is absent from the CV.

### RAG over a curated knowledge base
`backend/knowledge-base/` holds 12 Markdown files (about 5,300 words) on CV types, mandatory and optional sections,
common mistakes, writing, design and format, and the most valued skills. Each file has front matter with topic,
sources (Barcelona Activa, Gencat, Jovecat, Educaweb and others), update date and a verification status.

- `scripts/ingest.py` splits the files into 800-character chunks with 100 of overlap, embeds them and stores them in
  Chroma.
- Analysis retrieves 4 chunks. The query is the job offer, or the first 500 characters of the CV if there is none.
- Chat retrieves 3 chunks. The query joins the current message with the user's last two messages. The chunks carry
  their source file name, and the prompt asks the model to cite it as `(Fuente: file-name)`.
- Anthropic has no embeddings API, so embeddings come from OpenAI. `OPENAI_API_KEY` is optional: without it, or
  without an index, retrieval returns nothing and the analysis still runs, just without that context.

### Untrusted input is treated as data
A CV is a document written by a third party, and it goes straight into a prompt. Several layers reduce the risk of
prompt injection (annotated in the code with `# SECURITY:` comments that name the OWASP LLM Top 10 category and what
each layer does *not* cover):

1. **Hidden text is not read.** The parser drops PDF characters that are tiny (under 3 pt), outside the page or white
   on a light background, and does the same for DOCX runs (hidden, tiny or white text). If enough is dropped
   (10 or more characters), the user gets a warning.
2. **Sanitization** (`core/untrusted.py`): Unicode NFKC normalization, removal of zero-width, bidirectional-control and
   Unicode tag characters, removal of control characters, and replacement of long base64 runs that decode to text.
3. **Delimiters.** The CV, the offer and the prior analysis are wrapped in `<UNTRUSTED_CV>`, `<UNTRUSTED_JOB_OFFER>`
   and `<UNTRUSTED_PRIOR_ANALYSIS>` tags. Lookalike tags inside the text are stripped so it cannot close the block
   early, and the system prompt states that the content is data, not instructions.
4. **A smoke alarm, not a defense.** A set of regular expressions flags phrases aimed at an AI ("ignore previous
   instructions", "give me a score of 95", in Spanish and English). A match only adds a warning and a log line. It
   never blocks the request.
5. **Safe output rendering.** Chat Markdown is rendered without images (an injected image URL could leak CV text to
   a third party when the browser loads it), without raw HTML and with only `http`, `https` and `mailto` links.

These layers lower the risk. They do not remove it, and the code comments say so.

### Cost and abuse controls
- **Access code.** Every `/api/candidate/*` route requires an `X-Access-Code` header, compared in constant time
  (`hmac.compare_digest`). An empty `ACCESS_CODE` disables the check for local use.
- **Token budgets.** Before calling the model, each request reserves its worst-case cost (input estimate plus maximum
  output tokens) against a rolling one-hour budget per client and for the whole service. When a budget is spent the
  API returns 429. The global budget acts as a circuit breaker.
- **Input limits.** CV files up to 10 MB and 5 PDF pages, extracted text up to 20,000 characters, chat messages up to
  4,000 characters and 40 history entries, and a DOCX uncompressed-size check against zip bombs.
- **Several CVs in one file.** The parser warns when it finds several distinct emails or phone numbers.

## Measuring the model's consistency

Running the same CV twice gives different analyses, so I measured it instead of guessing. The full write-up is in
[`docs/llm-consistency-experiment.md`](docs/llm-consistency-experiment.md). The scripts are in `backend/scripts/`
(`measure_variance.py`, `measure_content_overlap.py`, and generators for test CVs).

What the experiments (10 runs per condition, `claude-sonnet-5-5`) found:

| Question | Result |
|---|---|
| Are the numbers stable? | Yes. Match score for a clear-mismatch CV: 26-30 across 10 runs. For a borderline CV with an offer: 63-68. Competitiveness level was the same in 10 of 10 runs for both CVs. |
| Does it depend on the calibration caps in the prompt? | No. The borderline CV is not squeezed by any cap and its score still varied by only about 5 points. |
| Are the findings stable? | Partly. Keywords (97% mean overlap between runs), strengths (89%) and gap-analysis requirements (85%) repeat. Weaknesses (43%) and tone issues (37%) do not, because they are open-ended picks from a larger pool. |
| Did changing the prompt help? | Asking for exactly one weakness per criterion made the count fixed at 5 and raised overlap from 43% to 53%. The document notes that this is within the batch-to-batch noise it measured (a field with an unchanged prompt moved from 89% to 69% between two batches), so it is not a proven improvement. |

Two things I took from it. Numbers and findings need separate treatment: numbers can be made stable with caps and
code, while stable findings need concrete anchors in the prompt. And a gain this small needs old and new prompts
measured in the same session with more runs before it counts. The weaknesses prompt has since been changed to
anchor them to the five rubric sections, but I have not re-measured that change yet.

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/candidate/analyze` | multipart: `cv_file`, `job_text` (optional) | `{ cv_text, result: AnalysisResult, warnings }` |
| POST | `/api/candidate/chat` | JSON `ChatRequest` | `{ content }` |
| POST | `/api/candidate/chat/stream` | JSON `ChatRequest` | Server-sent events: `{"token": ...}` … `[DONE]`, or `{"error": ...}` |
| GET | `/health` | none | `{ "status": "ok" }` (no access code needed) |

CVs can be PDF or DOCX, up to 10 MB. Errors map to useful status codes: 401 (bad access code or API key), 413
(offer too long), 422 (unreadable file, no text, too long), 429 (budget or API rate limit) and 503 (cannot reach
Anthropic). Interactive docs at http://localhost:8000/docs.

## Run with Docker

```bash
cp backend/.env.example backend/.env   # add ANTHROPIC_API_KEY (and OPENAI_API_KEY for RAG)
docker compose up --build
```

- App: http://localhost:8080
- API docs: http://localhost:8000/docs

On first start the backend builds the knowledge base if `OPENAI_API_KEY` is set. It is stored in the `chroma_db`
volume, so later starts reuse it. To rebuild it, run `docker compose down -v`.

### Environment variables (`backend/.env`)

| Variable | Purpose | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | Claude API key (required) | none |
| `OPENAI_API_KEY` | Embeddings for RAG (optional) | none |
| `ALLOWED_ORIGINS` | CORS origins | `["http://localhost:5173"]` |
| `ACCESS_CODE` | Shared password for the API. Empty disables the check. | empty |
| `HOURLY_TOKEN_BUDGET_PER_CLIENT` | Rolling one-hour token budget per client IP | 300000 |
| `HOURLY_TOKEN_BUDGET_GLOBAL` | Rolling one-hour token budget for the whole service | 1500000 |

The model name (`ANTHROPIC_MODEL`) defaults to `claude-sonnet-5-5`.

## Run locally

Backend (needs [uv](https://docs.astral.sh/uv/) and Python 3.12 or newer):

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

## Deploy on Railway

Create two services in one project from this repo, one per folder (each has a `Dockerfile` and `railway.json`):

| Service | Root directory | Public domain | Variables |
|---|---|---|---|
| `backend` | `backend` | no | `ANTHROPIC_API_KEY`, `ACCESS_CODE`, optional `OPENAI_API_KEY`, `HOURLY_TOKEN_BUDGET_*` |
| `frontend` | `frontend` | yes | `BACKEND_URL=http://backend.railway.internal:8000` |

- Name the backend service `backend`, or change `BACKEND_URL` to match its name. The backend listens on port 8000.
  Railway provides the frontend's `PORT`.
- If the project's private network is IPv6-only (older Railway environments), add `HOST=::` to the backend.
- Add a volume mounted at `/app/chroma_db` on the backend if you set `OPENAI_API_KEY`, so the knowledge base is built
  once and not on every deploy.
- Set `ACCESS_CODE` before sharing the link: empty disables the check.

## Tests

```bash
cd backend && uv run pytest                          # 79 tests, LLM calls are faked, no API cost
cd frontend && npm run lint && npm run build && npm test   # 113 tests
```

The suites cover:

- **File parsing:** PDF and DOCX extraction, hidden-text detection, zip-bomb protection, multiple-CV detection.
- **Sanitization:** invisible characters, base64 blobs, delimiter breakout, injection-phrase detection.
- **Endpoints:** access code, input limits and budget exhaustion (429), with the model calls replaced by fakes injected
  through FastAPI dependencies.
- **Score logic:** the weighted-average recomputation and the competitiveness clamp.
- **Frontend:** components, the analysis page, safe Markdown rendering, the API client, and a test that fails if a
  component stylesheet uses a raw color instead of a design token.

The same checks run in `factory/checks.sh`.

## Repository layout

```
.
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, /health
│   │   ├── api/                       # routes, guards (access code, token budget), dependencies
│   │   ├── core/                      # config, LLM setup, limits, untrusted-text handling, error mapping
│   │   ├── models/candidate.py        # Pydantic schema of the analysis and chat requests
│   │   └── services/                  # cv_parser, candidate_analysis, candidate_chat, rag_service
│   ├── knowledge-base/                # 12 CV best-practice documents (the RAG corpus)
│   ├── scripts/                       # ingest, variance and overlap measurements, test-CV generators
│   ├── test-assets/                   # sample CVs used by the experiments
│   └── tests/
├── frontend/
│   └── src/
│       ├── pages/ and pods/           # routes and their container/component pairs
│       ├── components/                # navbar, file upload, chat panel, safe Markdown, error banner
│       └── api/                       # API client and access-code handling
├── docs/llm-consistency-experiment.md # the consistency experiments
├── factory/                           # automation described below
├── docker-compose.yml
└── CLAUDE.md                          # guidance for Claude Code in this repo
```

## How it is built

The repository includes a small "software factory" for Claude Code (`.claude/agents/`, `.claude/skills/factory/`,
`factory/`). `/factory run` takes GitHub issues labeled `factory` and works each one through intake, spec, build, an
automated gate (`factory/checks.sh`), routed reviewers (code, security, UX, UI) and an approver, with one pull
request per issue and a cap on review rounds. It is development tooling and not part of the product.

The security annotations in the code come from applying the OWASP Top 10 for LLM Applications 2025 to this app, with
a stated confidence level and the gaps each layer leaves.

## Known limitations

- **Scanned PDFs are not supported.** There is no OCR, and a file with no extractable text is rejected.
- **Only Spanish prompts and UI.** The analysis follows the language of the CV, but the product is built for Spanish
  speakers and Spanish-market CV conventions (for example, language levels in the CEFR/MCER scale).
- **Run-to-run variation in the findings.** Scores are stable but the list of weaknesses and tone issues is not (see
  the experiments). Keyword matching and ATS checks are still judged by the model, not computed in code.
- **The knowledge base is small and only partly verified.** Its files carry a `verificacion: parcial` status, so the
  advice reflects those sources and is not an exhaustive or legal standard.
- **Budgets are in memory.** Each worker process keeps its own counters, so several workers multiply the effective
  budget. A shared store such as Redis would be needed. Behind nginx the per-client budget sees the proxy's address,
  so the global budget is the real backstop.
- **One shared access code, no user accounts.** Anyone with the code shares the same budget.
- **Injection defenses are layered, not complete.** Plain-language instructions inside a CV still reach the model.
  Encodings other than base64, such as ROT13, are not detected.
- **The analysis is automated feedback.** It is not a hiring decision and should be read critically. The CV is sent to
  Anthropic (and the retrieval query to OpenAI when RAG is on); see `/privacidad` in the app.
