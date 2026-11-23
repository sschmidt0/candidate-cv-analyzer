from anthropic import APIConnectionError, AuthenticationError, RateLimitError
from fastapi import HTTPException


def llm_error_to_http(exc: Exception, action: str) -> HTTPException:
    """Maps Claude API errors to HTTP errors the frontend can show."""
    if isinstance(exc, AuthenticationError):
        return HTTPException(status_code=401, detail="API key de Anthropic inválida. Revisa el fichero .env.")
    if isinstance(exc, RateLimitError):
        return HTTPException(status_code=429, detail="Demasiadas peticiones a la API de Anthropic. Inténtalo en unos segundos.")
    if isinstance(exc, APIConnectionError):
        return HTTPException(status_code=503, detail="No se pudo conectar con la API de Anthropic.")
    return HTTPException(status_code=502, detail=f"Error al {action}: {exc}")
