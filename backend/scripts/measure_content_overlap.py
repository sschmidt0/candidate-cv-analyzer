"""
Content-stability check: analyzes the same CV N times and measures how much the *text* repeats.

measure_variance.py shows the numbers are stable. This shows whether the wording and the findings are:
do the same weaknesses, suggestions, gaps and rewritten bullets come back in every run?

Usage (from the backend/ folder):
    uv run python scripts/measure_content_overlap.py
    uv run python scripts/measure_content_overlap.py --runs 10 --cv test-assets/cv-borderline-mid-python.pdf
    uv run python scripts/measure_content_overlap.py --threshold 0.75 --from-json eval-results/<run>-content/items.json

--from-json re-scores the runs saved in an earlier items.json with a different threshold, without new
analyses (only the embeddings are requested again).

How it compares items between two runs A and B:
- Free-text items (weaknesses, suggestions...) are embedded (OpenAI text-embedding-3-small, the
  same model as the RAG) and an item of A "recurs" in B if its best cosine match in B is >= threshold.
  The default 0.7 was checked by eye on Spanish CV findings: pairs about the same issue scored 0.71-0.79,
  pairs about different issues 0.52-0.58. At 0.8 even the same finding often counts as different.
- Exact items (keywords, the CV excerpt a bullet or tone issue quotes) are compared as normalized strings.

Metrics per field, averaged over all ordered pairs of runs:
- recurrence: share of items in one run that have a match in another run (1.0 = identical findings)
- mean best similarity: threshold-free version of the same idea (semantic fields only)
- stable / unstable: share of items that show up in >=80% / <50% of the other runs

Writes eval-results/<timestamp>-content/report.html, items.csv and items.json. Needs OPENAI_API_KEY.
"""
import argparse
import asyncio
import csv
import html
import json
import statistics
import sys
from dataclasses import dataclass
from datetime import datetime
from itertools import permutations
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent.parent))

from langchain_openai import OpenAIEmbeddings

from app.core.config import settings
from app.services.cv_parser import parse_cv_file
from measure_variance import DEFAULT_CV, DEFAULT_JOB, OUTPUT_DIR, run_condition

STABLE_SHARE = 0.8
UNSTABLE_SHARE = 0.5


@dataclass(frozen=True)
class Field:
    name: str
    exact: bool  # compare normalized strings instead of embeddings


FIELDS = [
    Field("strengths", False),
    Field("weaknesses", False),
    Field("suggestions", False),
    Field("offerSuggestions", False),
    Field("interviewQuestions", False),
    Field("toneIssues: issue type", False),
    Field("toneIssues: quoted excerpt", True),
    Field("improvedBullets: bullet chosen", True),
    Field("improvedBullets: rewrite", False),
    Field("gapAnalysis: requirement", False),
    Field("atsChecklist: criterion", False),
    Field("keywords", True),
]


def extract_texts(result) -> dict[str, list[str]]:
    """The text items of one AnalysisResult, keyed by field name."""
    return {
        "strengths": list(result.strengths),
        "weaknesses": list(result.weaknesses),
        "suggestions": list(result.suggestions),
        "offerSuggestions": list(result.offerSuggestions),
        "interviewQuestions": list(result.interviewQuestions),
        "toneIssues: issue type": [t.issue for t in result.toneIssues],
        "toneIssues: quoted excerpt": [t.original for t in result.toneIssues],
        "improvedBullets: bullet chosen": [b.original for b in result.improvedBullets],
        "improvedBullets: rewrite": [b.improved for b in result.improvedBullets],
        "gapAnalysis: requirement": [g.requirement for g in result.gapAnalysis],
        "atsChecklist: criterion": [c.label for c in result.atsChecklist],
        "keywords": [k.word for k in result.keywords],
    }


def _normalize(text: str) -> str:
    return " ".join(text.lower().split())


def embed_all(runs: list[dict[str, list[str]]]) -> dict[str, np.ndarray]:
    """Embeds every distinct free-text item once, in one batch. Returns {text: unit vector}."""
    texts = sorted({t for run in runs for f in FIELDS if not f.exact for t in run[f.name]})
    if not texts:
        return {}
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small", api_key=settings.openai_api_key)
    vectors = np.array(embeddings.embed_documents(texts))
    vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
    return dict(zip(texts, vectors))


def best_matches(items_a: list[str], items_b: list[str], field: Field, vectors: dict) -> list[float]:
    """For each item in A, its best similarity in B (1.0 or 0.0 for exact fields)."""
    if not items_a:
        return []
    if not items_b:
        return [0.0] * len(items_a)
    if field.exact:
        b = {_normalize(t) for t in items_b}
        return [1.0 if _normalize(t) in b else 0.0 for t in items_a]
    a_mat = np.array([vectors[t] for t in items_a])
    b_mat = np.array([vectors[t] for t in items_b])
    return (a_mat @ b_mat.T).max(axis=1).tolist()


def analyze_field(field: Field, runs: list[dict[str, list[str]]], vectors: dict, threshold: float) -> dict:
    n = len(runs)
    hit = 1.0 if field.exact else threshold
    pair_recurrence, pair_similarity = [], []
    # per item: in how many *other* runs does it appear?
    appearances: list[tuple[str, int, float]] = []  # (text, run index, share of other runs)
    scores = {(a, b): best_matches(runs[a][field.name], runs[b][field.name], field, vectors)
              for a, b in permutations(range(n), 2)}
    for (a, b), sims in scores.items():
        if sims:
            pair_recurrence.append(sum(s >= hit for s in sims) / len(sims))
            pair_similarity.append(statistics.fmean(sims))
    for a in range(n):
        for i, text in enumerate(runs[a][field.name]):
            found = sum(scores[(a, b)][i] >= hit for b in range(n) if b != a)
            appearances.append((text, a, found / (n - 1)))
    shares = [s for _, _, s in appearances]
    return {
        "field": field.name,
        "exact": field.exact,
        "items_per_run": statistics.fmean(len(r[field.name]) for r in runs),
        "recurrence": statistics.fmean(pair_recurrence) if pair_recurrence else 0.0,
        "similarity": statistics.fmean(pair_similarity) if pair_similarity and not field.exact else None,
        "stable": sum(s >= STABLE_SHARE for s in shares) / len(shares) if shares else 0.0,
        "unstable": sum(s < UNSTABLE_SHARE for s in shares) / len(shares) if shares else 0.0,
        "rarest": sorted(appearances, key=lambda x: x[2])[:3],
        "appearances": appearances,
    }


# ── HTML report ──────────────────────────────────────────────────────────────

def _pct(x: float | None) -> str:
    return "–" if x is None else f"{x * 100:.0f}%"


def _recurrence_chart(results: list[dict]) -> str:
    """Horizontal bars of recurrence per field, 0-100%, lowest (least stable) first."""
    items = sorted(results, key=lambda r: r["recurrence"])
    w, left, row_h = 640, 230, 22
    h = row_h * len(items) + 12
    plot_w = w - left - 60
    parts = [f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="Recurrence per field">']
    for i, r in enumerate(items):
        y = 6 + i * row_h
        v = r["recurrence"]
        parts.append(f'<text x="{left - 8}" y="{y + 13}" class="axis" text-anchor="end">{html.escape(r["field"])}</text>')
        parts.append(f'<rect x="{left}" y="{y + 2}" width="{plot_w}" height="14" rx="2" class="track"/>')
        parts.append(f'<rect x="{left}" y="{y + 2}" width="{max(v * plot_w, 1)}" height="14" rx="2" class="bar"/>')
        parts.append(f'<text x="{left + plot_w + 6}" y="{y + 13}" class="axis">{_pct(v)}</text>')
    parts.append("</svg>")
    return "".join(parts)


def build_report(meta: dict, conditions: dict[str, list[dict]]) -> str:
    sections = []
    for name, results in conditions.items():
        results = [r for r in results if r["items_per_run"] > 0]
        rows = "".join(
            f"<tr><td>{html.escape(r['field'])}</td><td>{'exact' if r['exact'] else 'semantic'}</td>"
            f"<td>{r['items_per_run']:.1f}</td><td>{_pct(r['recurrence'])}</td><td>{_pct(r['similarity'])}</td>"
            f"<td>{_pct(r['stable'])}</td><td>{_pct(r['unstable'])}</td></tr>"
            for r in results
        )
        examples = "".join(
            f"<h4>{html.escape(r['field'])}</h4><ul>"
            + "".join(
                f"<li>{html.escape(text if len(text) < 220 else text[:217] + '…')} "
                f"<span class='muted'>(in {share * 100:.0f}% of other runs)</span></li>"
                for text, _, share in r["rarest"]
            ) + "</ul>"
            for r in results if not r["exact"] and r["field"] in
            ("weaknesses", "suggestions", "strengths", "gapAnalysis: requirement")
        )
        sections.append(f"""
<section>
  <h2>{html.escape(name)}</h2>
  <h3>How much of the content recurs across runs (higher = more stable)</h3>
  {_recurrence_chart(results)}
  <h3>All fields</h3>
  <table><thead><tr><th>Field</th><th>Compared</th><th>Items/run</th><th>Recurrence</th><th>Mean best sim.</th>
  <th>Stable (≥80%)</th><th>Unstable (&lt;50%)</th></tr></thead><tbody>{rows}</tbody></table>
  <h3>Examples: the items that appeared in the fewest runs</h3>
  {examples}
</section>""")

    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CV analyzer content stability report</title>
<style>
:root {{ --bg:#fff; --fg:#1c1c1e; --muted:#6b6b70; --line:#e3e3e6; --accent:#2f6fed; --card:#f7f7f9; --track:#ececf0; }}
@media (prefers-color-scheme: dark) {{ :root {{ --bg:#16161a; --fg:#ececf0; --muted:#9a9aa2; --line:#2e2e35; --accent:#7aa2ff; --card:#1e1e24; --track:#26262d; }} }}
body {{ background:var(--bg); color:var(--fg); font:15px/1.5 system-ui,sans-serif; max-width:760px; margin:0 auto; padding:24px 16px 64px; }}
h1 {{ font-size:1.5rem; margin-bottom:4px }} h2 {{ margin-top:40px; border-top:1px solid var(--line); padding-top:24px }}
h3 {{ font-size:.95rem; margin:24px 0 6px; color:var(--muted); font-weight:600 }} h4 {{ margin:14px 0 2px; font-size:.9rem }}
.meta,.muted {{ color:var(--muted); font-size:.85rem }}
.note {{ background:var(--card); border-radius:8px; padding:12px 16px; margin:16px 0; font-size:.9rem }}
svg {{ width:100%; height:auto }} .axis {{ fill:var(--muted); font-size:11px }} .bar {{ fill:var(--accent) }} .track {{ fill:var(--track) }}
table {{ border-collapse:collapse; width:100%; font-size:.85rem; display:block; overflow-x:auto }}
th,td {{ padding:5px 10px; border-bottom:1px solid var(--line); text-align:right; white-space:nowrap }}
th:first-child,td:first-child {{ text-align:left }} li {{ margin:4px 0; font-size:.88rem }}
</style></head><body>
<h1>CV analyzer content stability report</h1>
<p class="meta">{html.escape(meta['date'])} · CV: {html.escape(meta['cv'])} · model: {html.escape(meta['model'])} · {meta['runs']} runs per condition · semantic threshold {meta['threshold']}</p>
<div class="note"><b>How to read this.</b> The same CV is analyzed {meta['runs']} times. <b>Recurrence</b> is the share of
the findings in one run that also show up (same meaning, or identical text for exact fields) in another run:
100% means every run says the same things. <b>Stable</b> items appear in at least 80% of the other runs, <b>unstable</b>
ones in fewer than half. "Mean best sim." is the threshold-free cosine similarity of the best-matching item.
Semantic matching depends on the threshold, so compare fields with each other rather than reading one number as absolute.</div>
{''.join(sections)}
</body></html>"""


def write_outputs(out_dir: Path, meta: dict, conditions: dict[str, list[dict]], raw: dict[str, list[dict]]) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "report.html").write_text(build_report(meta, conditions), encoding="utf-8")
    (out_dir / "items.json").write_text(
        json.dumps({"meta": meta, "runs": raw}, ensure_ascii=False, indent=2), encoding="utf-8")
    with (out_dir / "items.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["condition", "field", "run", "share_of_other_runs_with_match", "text"])
        for cond, results in conditions.items():
            for r in results:
                for text, run, share in r["appearances"]:
                    writer.writerow([cond, r["field"], run + 1, f"{share:.2f}", text])


async def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--runs", type=int, default=10, help="runs per condition (default 10)")
    parser.add_argument("--concurrency", type=int, default=3, help="parallel LLM calls (default 3)")
    parser.add_argument("--cv", type=Path, default=DEFAULT_CV, help="CV file to analyze (PDF or DOCX)")
    parser.add_argument("--job-file", type=Path, help="text file with the job offer (default: built-in Python backend offer)")
    parser.add_argument("--threshold", type=float, default=0.7, help="cosine similarity that counts as 'same finding' (default 0.7)")
    parser.add_argument("--only-with-offer", action="store_true", help="skip the without-offer condition (halves the cost)")
    parser.add_argument("--label", default="", help="suffix for the output folder, e.g. the prompt variant being measured")
    parser.add_argument("--from-json", type=Path, help="items.json of an earlier run: re-score it instead of analyzing again")
    args = parser.parse_args()

    if not settings.openai_api_key:
        sys.exit("OPENAI_API_KEY is needed for the embeddings (set it in backend/.env).")
    if args.runs < 2:
        sys.exit("--runs must be at least 2 to compare runs.")

    if args.from_json:
        saved = json.loads(args.from_json.read_text(encoding="utf-8"))
        meta = {**saved["meta"], "threshold": args.threshold, "date": datetime.now().strftime("%Y-%m-%d %H:%M")}
        raw = saved["runs"]
        conditions = {
            label: [analyze_field(f, runs, embed_all(runs), args.threshold) for f in FIELDS]
            for label, runs in raw.items()
        }
        out_dir = OUTPUT_DIR / f"{datetime.now().strftime('%Y%m%d-%H%M%S')}-content"
        write_outputs(out_dir, meta, conditions, raw)
        print(f"Report: {out_dir / 'report.html'}")
        return

    cv = parse_cv_file(args.cv.read_bytes(), args.cv.name)
    job_text = args.job_file.read_text(encoding="utf-8") if args.job_file else DEFAULT_JOB
    meta = {
        "date": datetime.now().strftime("%Y-%m-%d %H:%M"), "cv": args.cv.name,
        "model": settings.anthropic_model, "runs": args.runs, "threshold": args.threshold,
    }

    conditions: dict[str, list[dict]] = {}
    raw: dict[str, list[dict]] = {}
    to_run = [("With job offer", job_text)] + ([] if args.only_with_offer else [("Without job offer", "")])
    for label, job in to_run:
        print(f"{label}: {args.runs} runs, {args.concurrency} at a time")
        runs, errors = await run_condition(label, cv.text, job, args.runs, args.concurrency, extract=extract_texts)
        for e in errors:
            print("  failed:", e)
        if len(runs) < 2:
            print("  fewer than 2 successful runs, skipping")
            continue
        vectors = embed_all(runs)
        conditions[label] = [analyze_field(f, runs, vectors, args.threshold) for f in FIELDS]
        raw[label] = runs

    if not conditions:
        sys.exit("No condition had enough successful runs.")
    suffix = f"-{args.label}" if args.label else ""
    out_dir = OUTPUT_DIR / f"{datetime.now().strftime('%Y%m%d-%H%M%S')}-content{suffix}"
    write_outputs(out_dir, meta, conditions, raw)
    print(f"\nReport: {out_dir / 'report.html'}")


if __name__ == "__main__":
    asyncio.run(main())
