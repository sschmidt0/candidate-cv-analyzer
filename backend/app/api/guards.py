import hmac
import logging

from fastapi import Header, HTTPException, Request

from app.core.config import settings
from app.core.limits import estimate_tokens, limiter

logger = logging.getLogger("cv_analyzer.limits")


# SECURITY: LLM10 (Unbounded Consumption) — shared access code on every /api/candidate route, compared in constant time
# OWASP: Top 10 for LLM Applications 2025 (v2025.1, published November 2025)
# Confidence: MODERATE — one shared secret, no per-user identity; rotate it if the link leaks
# Level: Moderate
# Declined: Level C (tiered budgets, injection classifier) — single-tier public demo, no paying users
# Pattern: shared_access_code
# Requires layering: per-user auth if accounts are ever added; output validation; system prompt design
# Applied by: llm-secure-patterns v1.0.0 / LLM Endpoint Hardening
# Date applied: 2026-12-07
def require_access_code(x_access_code: str = Header(default="")) -> None:
    """Rejects requests without the shared access code. Disabled when ACCESS_CODE is empty."""
    if not settings.access_code:
        return
    if not hmac.compare_digest(x_access_code.encode(), settings.access_code.encode()):
        raise HTTPException(status_code=401, detail="Código de acceso incorrecto o ausente.")


# SECURITY: LLM10 (Unbounded Consumption) — worst-case token reservation per request with per-client and global hourly budgets (global budget is the circuit breaker)
# OWASP: Top 10 for LLM Applications 2025 (v2025.1, published November 2025)
# Confidence: MODERATE — in-memory state is per worker; chars/2 estimate, not a real tokenizer
# Level: Moderate
# Declined: Level C (tiered budgets, injection classifier) — single-tier public demo, no paying users
# Pattern: token_budget_limiter
# Requires layering: Redis-backed limiter if run with several workers; spend alerts in the Anthropic console
# Applied by: llm-secure-patterns v1.0.0 / LLM Endpoint Hardening
# Date applied: 2026-12-07
def reserve_tokens(request: Request, *texts: str, max_output_tokens: int) -> None:
    """Charges the request's worst-case token cost, or raises 429 when a budget is spent."""
    # Behind nginx this is the proxy's address, so the global budget is the real backstop.
    client = request.client.host if request.client else "unknown"
    tokens = estimate_tokens(*texts, max_output_tokens=max_output_tokens)
    refused = limiter.reserve(client, tokens)
    if refused:
        logger.warning("token budget exhausted (%s) client=%s path=%s", refused, client, request.url.path)
        raise HTTPException(status_code=429, detail="Se ha alcanzado el límite de uso. Inténtalo más tarde.")
    logger.info("llm request client=%s path=%s reserved_tokens=%d", client, request.url.path, tokens)
