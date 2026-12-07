import json
import logging

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import StreamingResponse

from app.api.deps import get_chat, get_chat_stream, get_cv_analyzer
from app.api.guards import require_access_code, reserve_tokens
from app.core.errors import llm_error_to_http
from app.core.untrusted import looks_like_injection
from app.core.llm import MAX_ANALYSIS_OUTPUT_TOKENS, MAX_CHAT_OUTPUT_TOKENS
from app.models.candidate import AnalyzeResponse, ChatRequest, ChatResponse
from app.services.cv_parser import MAX_TEXT_CHARS, CVParseError, parse_cv_upload

logger = logging.getLogger("cv_analyzer.injection")

INJECTION_WARNING = (
    "El CV o la oferta contienen texto que parece dirigido a una IA (por ejemplo, instrucciones para "
    "cambiar la puntuación). Se ha tratado como contenido del documento y no como instrucciones, "
    "pero revisa el resultado con cuidado."
)

router = APIRouter(prefix="/candidate", tags=["candidate"], dependencies=[Depends(require_access_code)])


def _chat_texts(request: ChatRequest) -> list[str]:
    """Everything the chat prompt sends to the model, for the token estimate."""
    analysis = request.analysis.model_dump_json() if request.analysis else ""
    return [request.message, request.cv_text, request.job_text, analysis, *(m.content for m in request.history)]


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    request: Request,
    cv_file: UploadFile = File(..., description="CV as PDF or DOCX (max. 10 MB)"),
    job_text: str = Form(default="", description="Job offer text (optional)"),
    analyze_cv=Depends(get_cv_analyzer),
):
    """Feedback on the candidate's own CV, optionally against a job offer."""
    if len(job_text) > MAX_TEXT_CHARS:
        raise HTTPException(status_code=413, detail="La oferta de empleo es demasiado larga.")

    try:
        cv = await parse_cv_upload(cv_file)
    except CVParseError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    reserve_tokens(request, cv.text, job_text, max_output_tokens=MAX_ANALYSIS_OUTPUT_TOKENS)

    if looks_like_injection(cv.text) or looks_like_injection(job_text):
        logger.warning("possible prompt injection in upload, client=%s", request.client.host if request.client else "unknown")
        cv.warnings.append(INJECTION_WARNING)

    try:
        result = await analyze_cv(cv.text, job_text)
    except Exception as exc:
        raise llm_error_to_http(exc, "analizar el CV")

    return AnalyzeResponse(cv_text=cv.text, result=result, warnings=cv.warnings)


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, http_request: Request, chat_with_cv=Depends(get_chat)):
    reserve_tokens(http_request, *_chat_texts(request), max_output_tokens=MAX_CHAT_OUTPUT_TOKENS)
    try:
        content = await chat_with_cv(request)
    except Exception as exc:
        raise llm_error_to_http(exc, "responder en el chat")

    return ChatResponse(content=content)


@router.post("/chat/stream")
async def chat_stream(request: ChatRequest, http_request: Request, stream_chat_with_cv=Depends(get_chat_stream)):
    reserve_tokens(http_request, *_chat_texts(request), max_output_tokens=MAX_CHAT_OUTPUT_TOKENS)

    async def event_generator():
        try:
            async for token in stream_chat_with_cv(request):
                yield f"data: {json.dumps({'token': token}, ensure_ascii=False)}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as exc:
            # Headers are already sent, so the error travels inside the stream.
            detail = llm_error_to_http(exc, "responder en el chat").detail
            yield f"data: {json.dumps({'error': detail}, ensure_ascii=False)}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
