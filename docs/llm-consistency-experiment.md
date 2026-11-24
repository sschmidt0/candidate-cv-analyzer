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

## Next steps
1. Test a borderline CV (mid-level backend CV vs mid-level offer), where no cap forces the score.
2. Measure content stability (overlap of weaknesses, suggestions and bullets across runs), since numbers are stable but wording is not.
3. Compute keyword matching and measurable ATS checks in code instead of by the LLM.
4. Fix the post-processing issues listed above.
5. Re-run with 20 runs per condition for a before/after comparison.

## Course link
"Production LLM Evaluation and Observability" (Udemy): not verified against the syllabus. Likely relevant topics: retrieval metrics (recall@k), LLM-as-judge, run-to-run variance, tracing, regression datasets.
