from app.services.candidate_analysis import analyze_cv
from app.services.candidate_chat import chat_with_cv, stream_chat_with_cv

# Each LLM call is a dependency so tests can swap in fakes without calling Claude.


def get_cv_analyzer():
    return analyze_cv


def get_chat():
    return chat_with_cv


def get_chat_stream():
    return stream_chat_with_cv
