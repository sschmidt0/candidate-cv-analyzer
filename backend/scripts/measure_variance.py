"""
Repeat-run consistency check: analyzes the same CV N times and reports how much the output varies.

Usage (from the backend/ folder):
    python scripts/measure_variance.py
    python scripts/measure_variance.py --runs 20 --concurrency 3
    python scripts/measure_variance.py --cv path/to/cv.pdf --job-file path/to/offer.txt

Runs two conditions (with and without a job offer) and writes to eval-results/<timestamp>/:
    report.html  self-contained report with tables and charts (open it in a browser)
    runs.csv     one row per run, for spreadsheets
    runs.json    raw metrics per run

Every run is a real LLM call, so it costs tokens.
"""
import argparse
import asyncio
import csv
import html
import json
import statistics
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from app.services.candidate_analysis import analyze_cv
from app.services.cv_parser import parse_cv_file

BACKEND_DIR = Path(__file__).parent.parent
DEFAULT_CV = BACKEND_DIR / "test-assets" / "cv-junior-dev-test.pdf"
OUTPUT_DIR = BACKEND_DIR / "eval-results"

DEFAULT_JOB = """\
Backend Developer Python (Mid-Senior)

Buscamos un/a desarrollador/a backend con 3+ años de experiencia en Python para unirse a nuestro equipo de producto.

Requisitos:
- 3+ años de experiencia con Python y FastAPI o Django
- Diseño de APIs REST y bases de datos relacionales (PostgreSQL)
- Docker y despliegue en AWS
- Testing automatizado (pytest) y CI/CD
- Inglés B2 o superior

Se valorará: Kubernetes, mensajería (RabbitMQ/Kafka), experiencia en equipos ágiles.
"""

# A hung API call would otherwise stall the whole experiment: it is recorded as a failed run instead.
CALL_TIMEOUT_S = 300

NUMERIC_METRICS = ["matchScore"]
BREAKDOWN_CATEGORIES = [
    "Experiencia relevante",
    "Habilidades y tecnologías",
    "Formación y certificaciones",
    "Presentación y formato",
]
SECTIONS = ["Experiencia", "Formación", "Habilidades técnicas", "Idiomas", "Diseño y formato"]
LIST_FIELDS = [
    "strengths", "weaknesses", "suggestions", "offerSuggestions", "improvedBullets",
    "interviewQuestions", "toneIssues", "atsChecklist", "gapAnalysis", "keywords",
]


def extract_metrics(result) -> dict:
    """Flattens one AnalysisResult into the numbers we compare across runs."""
    m: dict = {"matchScore": result.matchScore}
    for item in result.matchScoreBreakdown:
        m[f"breakdown: {item.category}"] = item.score
    for item in result.sectionScores:
        m[f"section: {item.section}"] = item.score
    for name in LIST_FIELDS:
        m[f"count: {name}"] = len(getattr(result, name))
    m["keywords found"] = sum(k.found for k in result.keywords)
    m["ATS passed"] = sum(c.passed for c in result.atsChecklist)
    for status in ("cumple", "parcial", "no cumple"):
        m[f"gap: {status}"] = sum(g.status == status for g in result.gapAnalysis)
    m["competitiveness"] = result.competitiveness.level if result.competitiveness else None
    return m


async def run_condition(
    label: str, cv_text: str, job_text: str, runs: int, concurrency: int, extract=extract_metrics,
) -> tuple[list[dict], list[str]]:
    sem = asyncio.Semaphore(concurrency)
    done = 0

    async def one(i: int):
        nonlocal done
        async with sem:
            try:
                metrics = extract(await asyncio.wait_for(analyze_cv(cv_text, job_text), timeout=CALL_TIMEOUT_S))
            except Exception as exc:  # keep going: one failed call shouldn't discard the others
                return i, None, f"run {i + 1}: {type(exc).__name__}: {exc}"
            finally:
                done += 1
                print(f"  [{label}] {done}/{runs}", end="\r", flush=True)
        return i, metrics, None

    outcomes = await asyncio.gather(*(one(i) for i in range(runs)))
    print()
    ok = [m for _, m, _ in sorted(outcomes, key=lambda o: o[0]) if m is not None]
    errors = [e for _, _, e in outcomes if e]
    return ok, errors


def summarize(rows: list[dict]) -> list[dict]:
    """Per numeric metric: mean, standard deviation, min, max and coefficient of variation."""
    out = []
    keys = [k for k in rows[0] if k != "competitiveness"] if rows else []
    for key in keys:
        values = [r[key] for r in rows if r.get(key) is not None]
        if not values:
            continue
        mean = statistics.fmean(values)
        sd = statistics.stdev(values) if len(values) > 1 else 0.0
        out.append({
            "metric": key, "n": len(values), "mean": mean, "sd": sd,
            "min": min(values), "max": max(values), "range": max(values) - min(values),
            "cv_pct": (sd / mean * 100) if mean else 0.0,
        })
    return out


# ── HTML report ──────────────────────────────────────────────────────────────

def _fmt(x: float) -> str:
    return f"{x:.1f}"


def _strip_chart(series: dict[str, list[float]], title: str) -> str:
    """Dot plot: one row per condition, one dot per run, 0-100 axis, mean marked with a line."""
    w, left, row_h, top = 640, 150, 54, 28
    h = top + row_h * len(series) + 34
    plot_w = w - left - 20

    def x(v: float) -> float:
        return left + v / 100 * plot_w

    parts = [f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">']
    for tick in range(0, 101, 20):
        parts.append(f'<line x1="{x(tick)}" y1="{top - 8}" x2="{x(tick)}" y2="{h - 28}" class="grid"/>')
        parts.append(f'<text x="{x(tick)}" y="{h - 10}" class="axis" text-anchor="middle">{tick}</text>')
    for r, (name, values) in enumerate(series.items()):
        cy = top + row_h * r + row_h / 2
        parts.append(f'<text x="{left - 10}" y="{cy + 4}" class="axis" text-anchor="end">{html.escape(name)}</text>')
        if not values:
            continue
        counts: Counter = Counter()
        for v in values:
            offset = counts[v]
            counts[v] += 1
            # stack identical values vertically so none are hidden
            parts.append(f'<circle cx="{x(v)}" cy="{cy - 12 + offset * 7}" r="3.5" class="dot"><title>{v}</title></circle>')
        mean = statistics.fmean(values)
        parts.append(f'<line x1="{x(mean)}" y1="{cy - 20}" x2="{x(mean)}" y2="{cy + 20}" class="mean"/>')
    parts.append("</svg>")
    return "".join(parts)


def _bar_chart(items: list[tuple[str, float]], title: str, unit: str = "") -> str:
    """Horizontal bars, sorted descending."""
    items = sorted(items, key=lambda i: -i[1])
    w, left, row_h = 640, 230, 22
    h = row_h * len(items) + 12
    peak = max((v for _, v in items), default=1) or 1
    plot_w = w - left - 60
    parts = [f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">']
    for i, (name, v) in enumerate(items):
        y = 6 + i * row_h
        parts.append(f'<text x="{left - 8}" y="{y + 13}" class="axis" text-anchor="end">{html.escape(name)}</text>')
        parts.append(f'<rect x="{left}" y="{y + 2}" width="{max(v / peak * plot_w, 1)}" height="14" rx="2" class="bar"/>')
        parts.append(f'<text x="{left + v / peak * plot_w + 6}" y="{y + 13}" class="axis">{_fmt(v)}{unit}</text>')
    parts.append("</svg>")
    return "".join(parts)


def _table(summary: list[dict]) -> str:
    rows = "".join(
        f"<tr><td>{html.escape(s['metric'])}</td><td>{s['n']}</td><td>{_fmt(s['mean'])}</td>"
        f"<td>{_fmt(s['sd'])}</td><td>{s['min']}</td><td>{s['max']}</td><td>{s['range']}</td>"
        f"<td>{_fmt(s['cv_pct'])}%</td></tr>"
        for s in summary
    )
    return (
        "<table><thead><tr><th>Metric</th><th>n</th><th>Mean</th><th>Std dev</th><th>Min</th>"
        f"<th>Max</th><th>Range</th><th>CV %</th></tr></thead><tbody>{rows}</tbody></table>"
    )


def build_report(meta: dict, conditions: dict[str, dict]) -> str:
    sections = []
    for name, cond in conditions.items():
        rows, summary = cond["rows"], cond["summary"]
        by_metric = {s["metric"]: s for s in summary}
        levels = Counter(r["competitiveness"] for r in rows if r.get("competitiveness"))
        score_summary = by_metric.get("matchScore")
        headline = (
            f"matchScore ranged <b>{score_summary['min']}–{score_summary['max']}</b> "
            f"(mean {_fmt(score_summary['mean'])}, std dev {_fmt(score_summary['sd'])}) over {score_summary['n']} runs."
            if score_summary else "No successful runs."
        )
        level_html = ""
        if levels:
            level_html = "<p>Competitiveness level: " + ", ".join(
                f"<b>{html.escape(k)}</b> ×{v}" for k, v in levels.most_common()
            ) + (" — <b>the level flipped between runs</b>." if len(levels) > 1 else " — stable.") + "</p>"
        errors_html = ""
        if cond["errors"]:
            errors_html = "<p class='warn'>Failed runs:</p><ul>" + "".join(
                f"<li>{html.escape(e)}</li>" for e in cond["errors"]
            ) + "</ul>"
        score_series = {
            "matchScore": [r["matchScore"] for r in rows],
            **{c: [r[f"breakdown: {c}"] for r in rows if f"breakdown: {c}" in r] for c in BREAKDOWN_CATEGORIES},
        }
        sd_items = [(s["metric"], s["sd"]) for s in summary]
        sections.append(f"""
<section>
  <h2>{html.escape(name)}</h2>
  <p>{headline}</p>
  {level_html}
  {errors_html}
  <h3>Score per run (each dot is one run, the line is the mean)</h3>
  {_strip_chart(score_series, f"Scores per run — {name}")}
  <h3>Which metrics vary most (standard deviation)</h3>
  {_bar_chart(sd_items, f"Std dev per metric — {name}")}
  <h3>All metrics</h3>
  {_table(summary)}
</section>""")

    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CV analyzer consistency report</title>
<style>
:root {{ --bg:#fff; --fg:#1c1c1e; --muted:#6b6b70; --line:#e3e3e6; --accent:#2f6fed; --warn:#b3261e; --card:#f7f7f9; }}
@media (prefers-color-scheme: dark) {{ :root {{ --bg:#16161a; --fg:#ececf0; --muted:#9a9aa2; --line:#2e2e35; --accent:#7aa2ff; --warn:#ff8a80; --card:#1e1e24; }} }}
body {{ background:var(--bg); color:var(--fg); font:15px/1.5 system-ui,sans-serif; max-width:760px; margin:0 auto; padding:24px 16px 64px; }}
h1 {{ font-size:1.5rem; margin-bottom:4px }} h2 {{ margin-top:40px; border-top:1px solid var(--line); padding-top:24px }}
h3 {{ font-size:.95rem; margin:24px 0 6px; color:var(--muted); font-weight:600 }}
.meta {{ color:var(--muted); font-size:.85rem }} .warn {{ color:var(--warn) }}
.note {{ background:var(--card); border-radius:8px; padding:12px 16px; margin:16px 0; font-size:.9rem }}
svg {{ width:100%; height:auto }} .grid {{ stroke:var(--line) }} .axis {{ fill:var(--muted); font-size:11px }}
.dot {{ fill:var(--accent); fill-opacity:.7 }} .mean {{ stroke:var(--fg); stroke-width:2 }} .bar {{ fill:var(--accent) }}
table {{ border-collapse:collapse; width:100%; font-size:.85rem; display:block; overflow-x:auto }}
th,td {{ padding:5px 10px; border-bottom:1px solid var(--line); text-align:right; white-space:nowrap }}
th:first-child,td:first-child {{ text-align:left }}
</style></head><body>
<h1>CV analyzer consistency report</h1>
<p class="meta">{html.escape(meta['date'])} · CV: {html.escape(meta['cv'])} · model: {html.escape(meta['model'])} · {meta['runs']} runs per condition</p>
<div class="note"><b>How to read this.</b> Every run analyzes the <i>same</i> CV, so any spread is noise from the pipeline.
Std dev is the typical distance from the mean; range is max − min; CV % is std dev relative to the mean
(above ~10% on a score means the number is not trustworthy). Ten runs show how big the spread is, not how rare
the outliers are.</div>
{''.join(sections)}
</body></html>"""


def write_outputs(out_dir: Path, meta: dict, conditions: dict[str, dict]) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "report.html").write_text(build_report(meta, conditions), encoding="utf-8")
    (out_dir / "runs.json").write_text(
        json.dumps({"meta": meta, "conditions": {k: {"rows": v["rows"], "errors": v["errors"]} for k, v in conditions.items()}},
                   ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    all_rows = [(name, i + 1, r) for name, c in conditions.items() for i, r in enumerate(c["rows"])]
    if all_rows:
        columns = ["condition", "run", *all_rows[0][2].keys()]
        with (out_dir / "runs.csv").open("w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=columns, extrasaction="ignore")
            writer.writeheader()
            for name, i, r in all_rows:
                writer.writerow({"condition": name, "run": i, **r})


async def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--runs", type=int, default=10, help="runs per condition (default 10)")
    parser.add_argument("--concurrency", type=int, default=3, help="parallel LLM calls (default 3)")
    parser.add_argument("--cv", type=Path, default=DEFAULT_CV, help="CV file to analyze (PDF or DOCX)")
    parser.add_argument("--job-file", type=Path, help="text file with the job offer (default: built-in Python backend offer)")
    args = parser.parse_args()

    from app.core.config import settings

    cv = parse_cv_file(args.cv.read_bytes(), args.cv.name)
    job_text = args.job_file.read_text(encoding="utf-8") if args.job_file else DEFAULT_JOB

    meta = {
        "date": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "cv": args.cv.name,
        "model": settings.anthropic_model,
        "runs": args.runs,
    }
    conditions: dict[str, dict] = {}
    for label, job in (("With job offer", job_text), ("Without job offer", "")):
        print(f"{label}: {args.runs} runs, {args.concurrency} at a time")
        rows, errors = await run_condition(label, cv.text, job, args.runs, args.concurrency)
        conditions[label] = {"rows": rows, "errors": errors, "summary": summarize(rows)}

    out_dir = OUTPUT_DIR / datetime.now().strftime("%Y%m%d-%H%M%S")
    write_outputs(out_dir, meta, conditions)
    print(f"\nReport: {out_dir / 'report.html'}")


if __name__ == "__main__":
    asyncio.run(main())
