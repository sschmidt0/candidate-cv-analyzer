from langchain_anthropic import ChatAnthropic

from app.core.config import settings


def get_chat_model() -> ChatAnthropic:
    """Claude model shared by every feature, so the model is configured in one place."""
    # Sonnet 5.5 rejects non-default sampling params, so no temperature here.
    return ChatAnthropic(
        model=settings.anthropic_model,
        api_key=settings.anthropic_api_key or None,
        max_tokens=16000,
    )


def with_cv_structured_output(schema):
    """Wraps the model so it returns `schema` instead of text.

    method="json_schema" constrains Claude to answer with JSON matching the Pydantic model.
    (The default method forces a tool call, which this model doesn't support.)
    """
    return get_chat_model().with_structured_output(schema, method="json_schema")
