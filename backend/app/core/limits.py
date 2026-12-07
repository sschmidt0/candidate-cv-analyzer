import logging
import time
from collections import defaultdict, deque

from app.core.config import settings

logger = logging.getLogger("cv_analyzer.limits")

_WINDOW_SECONDS = 3600
# Spanish CV text is about 3 characters per token. 2 overestimates on purpose, so the
# reservation stays above the real cost for non-Latin text too.
_CHARS_PER_TOKEN = 2


class TokenBudgetLimiter:
    """Rolling one-hour token budget per client and for the whole service.

    A request reserves its worst case (input estimate + max output tokens) before the model
    is called, so one oversized request cannot slip past a check that only counts afterwards.
    The global budget is the circuit breaker: once spent, everyone gets 429 until it drains.

    State is in memory, so each worker process keeps its own budgets. Behind several workers
    the effective budget is multiplied by the worker count; use a shared store (Redis) then.
    """

    def __init__(self) -> None:
        self._global: deque[tuple[float, int]] = deque()
        self._clients: dict[str, deque[tuple[float, int]]] = defaultdict(deque)

    @staticmethod
    def _spent(entries: deque[tuple[float, int]], now: float) -> int:
        while entries and entries[0][0] <= now - _WINDOW_SECONDS:
            entries.popleft()
        return sum(tokens for _, tokens in entries)

    def reserve(self, client: str, tokens: int) -> str | None:
        """Reserves `tokens`; returns None if allowed, or the reason it was refused."""
        # No await between the check and the append, so this is atomic on the event loop.
        now = time.monotonic()
        if self._spent(self._global, now) + tokens > settings.hourly_token_budget_global:
            return "global"
        if self._spent(self._clients[client], now) + tokens > settings.hourly_token_budget_per_client:
            return "client"
        self._global.append((now, tokens))
        self._clients[client].append((now, tokens))
        return None

    def reset(self) -> None:
        self._global.clear()
        self._clients.clear()


limiter = TokenBudgetLimiter()


def estimate_tokens(*texts: str, max_output_tokens: int) -> int:
    return sum(len(text) for text in texts) // _CHARS_PER_TOKEN + max_output_tokens
