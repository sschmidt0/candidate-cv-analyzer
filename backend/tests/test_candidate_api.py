import io
import json

from docx import Document

from tests.conftest import make_pdf

CHAT_BODY = {"message": "¿Cómo mejoro mi CV?", "cv_text": "Ana 70", "job_text": "", "history": []}


def test_analyze_pdf(client):
    response = client.post(
        "/api/candidate/analyze",
        files={"cv_file": ("cv.pdf", make_pdf("Ana 70"), "application/pdf")},
        data={"job_text": "Frontend React"},
    )
    assert response.status_code == 200
    body = response.json()
    assert "Ana 70" in body["cv_text"]
    assert body["result"]["matchScore"] == 70


def test_analyze_docx(client):
    doc = Document()
    doc.add_paragraph("Luis 55")
    buffer = io.BytesIO()
    doc.save(buffer)
    response = client.post(
        "/api/candidate/analyze",
        files={"cv_file": ("cv.docx", buffer.getvalue(), "application/octet-stream")},
    )
    assert response.status_code == 200
    assert response.json()["result"]["matchScore"] == 55


def test_analyze_rejects_unsupported_format(client):
    response = client.post(
        "/api/candidate/analyze",
        files={"cv_file": ("cv.txt", b"Ana 70", "text/plain")},
    )
    assert response.status_code == 422


def test_analyze_model_error_returns_502(client):
    response = client.post(
        "/api/candidate/analyze",
        files={"cv_file": ("cv.pdf", make_pdf("FAIL"), "application/pdf")},
    )
    assert response.status_code == 502


def test_chat(client):
    response = client.post("/api/candidate/chat", json=CHAT_BODY)
    assert response.json() == {"content": "Respuesta a: ¿Cómo mejoro mi CV?"}


def _stream_events(response) -> list:
    return [line[6:] for line in response.text.splitlines() if line.startswith("data: ")]


def test_chat_stream_sends_tokens_then_done(client):
    response = client.post("/api/candidate/chat/stream", json=CHAT_BODY)
    events = _stream_events(response)
    assert [json.loads(e)["token"] for e in events[:-1]] == ["Hola", " mundo"]
    assert events[-1] == "[DONE]"


def test_chat_stream_reports_errors_inside_the_stream(client):
    response = client.post("/api/candidate/chat/stream", json={**CHAT_BODY, "message": "FAIL"})
    events = _stream_events(response)
    assert "error" in json.loads(events[-1])
