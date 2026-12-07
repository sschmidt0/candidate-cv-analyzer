import pytest
from fastapi.testclient import TestClient

from app.api import deps
from app.core.config import settings
from app.core.limits import limiter
from app.main import app
from app.models.candidate import AnalysisResult, MatchScoreBreakdown


def make_pdf(text: str, content: str | None = None) -> bytes:
    """Builds a minimal one-page PDF containing `text`, so tests need no fixture files.

    `content` replaces the page's drawing commands, to test colors, sizes and positions.
    """
    stream = (content or f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET").encode()
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        b"/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
        b"<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    pdf = b"%PDF-1.4\n"
    offsets = []
    for number, body in enumerate(objects, 1):
        offsets.append(len(pdf))
        pdf += b"%d 0 obj\n" % number + body + b"\nendobj\n"
    xref = len(pdf)
    pdf += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)
    pdf += b"".join(b"%010d 00000 n \n" % offset for offset in offsets)
    pdf += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objects) + 1, xref)
    return pdf


def fake_analysis(score: int) -> AnalysisResult:
    return AnalysisResult(
        summary="Perfil sólido.",
        strengths=["React"],
        weaknesses=["Testing"],
        matchScore=score,
        matchScoreBreakdown=[MatchScoreBreakdown(category="Experiencia relevante", score=score, comment="Bien")],
        keywords=[],
        suggestions=[],
        offerSuggestions=[],
        improvedBullets=[],
        interviewQuestions=[],
        sectionScores=[],
        toneIssues=[],
        atsChecklist=[],
        gapAnalysis=[],
    )


@pytest.fixture(autouse=True)
def reset_limiter():
    limiter.reset()
    yield
    limiter.reset()


@pytest.fixture
def client():
    # The CV text decides the fake result: "Ana 80" -> name Ana, score 80. "FAIL" -> model error.
    async def fake_analyze(cv_text: str, job_text: str = "") -> AnalysisResult:
        if "FAIL" in cv_text:
            raise RuntimeError("model error")
        return fake_analysis(int(cv_text.split()[1]))

    async def fake_chat(request) -> str:
        return f"Respuesta a: {request.message}"

    async def fake_chat_stream(request):
        for token in ["Hola", " mundo"]:
            yield token
        if request.message == "FAIL":
            raise RuntimeError("model error")

    app.dependency_overrides[deps.get_cv_analyzer] = lambda: fake_analyze
    app.dependency_overrides[deps.get_chat] = lambda: fake_chat
    app.dependency_overrides[deps.get_chat_stream] = lambda: fake_chat_stream
    yield TestClient(app)
    app.dependency_overrides.clear()
