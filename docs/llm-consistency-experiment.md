# CV analyzer: output consistency experiment

Date: 2026-11-23 · Model: claude-sonnet-5-5 · Script: `backend/scripts/measure_variance.py`

## Question
Uploading the same CV several times gives different analyses. How big is the variation, and where does it come from?

## Code review: where variation can enter
1. **CV parsing** (`cv_parser.py`): deterministic (pdfplumber / python-docx, no LLM).
2. **RAG retrieval** (`rag_service.py`): deterministic for a fixed index (query = job offer or first 500 chars of the CV, k=4, chunks of 800 chars).
3. **LLM call** (`core/llm.py`): no temperature is set, so the API default sampling applies. A code comment says the model rejects non-default sampling params (not verified).
4. **Prompt**: ranges ("3-6 tone issues", "5-8 gap items") and 0-100 judgments leave room for the model to vary.
5. **Post-processing** (`candidate_analysis.py`):
   - The pre-weighted-score heuristic (`max_score <= 30`) can misfire on genuinely weak CVs.
   - The competitiveness clamp only raises the score, never lowers it.

## Method
Same CV (`cv-junior-dev-test.pdf`), 10 runs per condition, 3 concurrent calls:
- with a mid-senior Python backend job offer
- without a job offer

Tracked: matchScore, breakdown and section scores, list lengths, keywords found, ATS passes, gap statuses, competitiveness level.

## Results (report: `backend/eval-results/20261123-183635/report.html`)

| | With offer | Without offer |
|---|---|---|
| matchScore range | 26-30 | 55-59 |
| Competitiveness | "bajo" 10/10 | n/a |

- Scores are stable (about ±2 points). The prompt's calibration caps work.
- List lengths vary: weaknesses 5-7, gap analysis 7-8, tone issues 4-6.
- Least stable numeric metrics: experience breakdown (12-20 with offer), keywords found without offer (5-7), ATS items passed (4-6).
- Caveat: this CV is a clear mismatch with the offer, so the caps squeeze the variance. It is a best case.

## Experiment 2: borderline CV (`generate_borderline_cv.py`)
Mid-level Python dev (2.5 years, Flask/MySQL, Docker, B1 English) vs the same offer. Report: `backend/eval-results/20261124-183607/report.html`.

| | Junior CV | Borderline CV |
|---|---|---|
| matchScore with offer | 26-30 | 63-68 |
| Competitiveness | "bajo" 10/10 | "medio" 10/10 |

Scores stay stable even without a calibration cap (the cap was not what kept the variance low). Breakdown categories swing ~10 points but average out. Judgment fields flip: gap "cumple" appeared 0-2 times, keywords found 3-4.

## Experiment 3: content stability (`measure_content_overlap.py`)
Do the same *findings* come back? Free text is compared by embedding similarity (text-embedding-3-small, threshold 0.7 calibrated by eye on Spanish findings: same issue 0.71-0.79, different issue 0.52-0.58; 0.8 is too strict). Exact fields use normalized strings. Borderline CV, 10 runs, with offer. "Mean share" = share of other runs in which an item reappears. Report: `backend/eval-results/20261124-190047-content/report.html`.

| Field | Mean share | Stable (>=80%) | Unstable (<50%) |
|---|---|---|---|
| keywords | 97% | 99% | 1% |
| strengths | 89% | 85% | 5% |
| improved bullets (which bullet) | 88% | 63% | 2% |
| gap analysis requirements | 85% | 72% | 13% |
| offer suggestions | 71% | 39% | 16% |
| tone issues (issue type) | 37% | 16% | 61% |
| **weaknesses** | **43%** | **16%** | **66%** |

Takeaway: numbers are stable, content is not. Strengths, keywords and gaps are anchored in concrete CV facts and offer requirements, so they repeat. Weaknesses and tone issues are open-ended picks from a larger pool, so each run lists a different 5-6. That is likely what "different outputs" looks like to a user.

## Experiment 4: one weakness per criterion
Change: the prompt and schema now ask for exactly 5 weaknesses, one per criterion (Contenido, Estructura, Redacción, Formato y diseño, Skills), each prefixed with the criterion name. Same CV, offer and settings as experiment 3. Report: `backend/eval-results/20261124-191710-content/report.html`.

| Weaknesses | Before | After |
|---|---|---|
| items per run | 5-7 | 5 in every run |
| reappear in other runs (with offer) | 43% | 53% |
| unstable (<50% of runs) (with offer) | 66% | 46% |
| reappear in other runs (without offer) | 61% | 72% |

Per criterion (with offer): Skills 100% stable; Contenido 36%, Estructura 42%, Redacción 40%, Formato y diseño 33%.

Caveats:
- Structure is now fixed (count, order, labels: 50/50 prefixed), but the content gain is modest.
- Batch-to-batch noise is large: `strengths` (prompt unchanged) dropped from 89% to 69% with offer between two batches of 10. A ~10 point gain is within that noise. A fair comparison needs the old and new prompt measured in the same session, with more runs.
- The prefix makes items look slightly more similar by construction.
- Why only Skills is stable: it is concrete (missing technologies). The other criteria are broad, so each run picks a different problem inside them.

## Next steps
1. Anchor weaknesses to the 5 CV sections that already have a rubric (Experiencia, Formación, Habilidades técnicas, Idiomas, Diseño y formato) instead of abstract criteria, then re-measure A/B in one session with 20 runs.
2. Compute keyword matching and measurable ATS checks in code instead of by the LLM.
3. Fix the post-processing issues listed above.
4. Re-run both scripts with 20 runs per condition for a before/after comparison.

## Course link
"Production LLM Evaluation and Observability" (Udemy): not verified against the syllabus. Likely relevant topics: retrieval metrics (recall@k), LLM-as-judge, run-to-run variance, tracing, regression datasets.
