import json

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.api.deps import get_chat, get_chat_stream, get_cv_analyzer
from app.core.errors import llm_error_to_http
from app.models.candidate import AnalyzeResponse, ChatRequest, ChatResponse
from app.services.cv_parser import CVParseError, parse_cv_upload

router = APIRouter(prefix="/candidate", tags=["candidate"])


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    cv_file: UploadFile = File(..., description="CV as PDF or DOCX (max. 10 MB)"),
    job_text: str = Form(default="", description="Job offer text (optional)"),
    analyze_cv=Depends(get_cv_analyzer),
):
    """Feedback on the candidate's own CV, optionally against a job offer."""
    try:
        cv = await parse_cv_upload(cv_file)
    except CVParseError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    try:
        result = await analyze_cv(cv.text, job_text)
    except Exception as exc:
        raise llm_error_to_http(exc, "analizar el CV")

    return AnalyzeResponse(cv_text=cv.text, result=result, warnings=cv.warnings)


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, chat_with_cv=Depends(get_chat)):
    try:
        content = await chat_with_cv(request)
    except Exception as exc:
        raise llm_error_to_http(exc, "responder en el chat")

    return ChatResponse(content=content)


@router.post("/chat/stream")
async def chat_stream(request: ChatRequest, stream_chat_with_cv=Depends(get_chat_stream)):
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
