import base64
import binascii
import re
import unicodedata

# SECURITY: LLM01 (Prompt Injection) — CV and job-offer text sanitized and wrapped as untrusted data before it enters a prompt
# OWASP: Top 10 for LLM Applications 2025 (v2025.1, published November 2025)
# Confidence: MODERATE — removes invisible characters and encoded blobs and blocks delimiter breakout; plain-language injection still reaches the model
# Level: Moderate
# Declined: Level C (injection classifier, per-tier credentials) — +1 model call per request for a single-tier demo
# Pattern: sanitize_web_content (adapted: CVs are plain text from PDF/DOCX, not HTML)
# Requires layering: output validation, system prompt design
# Applied by: llm-secure-patterns v1.0.0 / Secure External Ingestion
# Date applied: 2026-12-07

# Zero-width, bidi-control and soft-hyphen characters, plus the Unicode Tags block
# (U+E0000-E007F), which can smuggle invisible ASCII.
_INVISIBLE = re.compile(
    "[​-‏‪-‮⁠-⁤⁦-⁩­﻿\U000e0000-\U000e007f]"
)
# Control characters except tab, newline and carriage return.
_CONTROL = re.compile("[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
# A CV never needs a long run of base64 characters; one that decodes to text is a hidden payload.
_BASE64_RUN = re.compile(r"[A-Za-z0-9+/]{40,}={0,2}")
_BLANK_LINES = re.compile(r"\n{3,}")
_DELIMITER = re.compile(r"</?\s*UNTRUSTED_[A-Z_]*\s*>", re.IGNORECASE)

ENCODED_PLACEHOLDER = "[contenido codificado omitido]"


def _redact_base64(match: re.Match) -> str:
    run = match.group(0)
    try:
        decoded = base64.b64decode(run + "=" * (-len(run) % 4), validate=True).decode("utf-8")
    except (binascii.Error, UnicodeDecodeError):
        return run
    printable = sum(ch.isprintable() or ch.isspace() for ch in decoded)
    return ENCODED_PLACEHOLDER if decoded and printable / len(decoded) > 0.9 else run


def sanitize_untrusted_text(text: str) -> str:
    """Normalizes text from an uploaded file or a pasted offer before it reaches the model.

    NFKC folds full-width and compatibility characters (partial homoglyph coverage only). Invisible
    characters and base64 text blobs are removed. ROT13 and other encodings are not detected.
    """
    text = unicodedata.normalize("NFKC", text)
    text = _INVISIBLE.sub("", text)
    text = _CONTROL.sub("", text)
    text = _BASE64_RUN.sub(_redact_base64, text)
    return _BLANK_LINES.sub("\n\n", text).strip()


def wrap_untrusted(tag: str, text: str) -> str:
    """Sanitizes `text` and wraps it in <UNTRUSTED_{tag}> tags.

    The prompts tell the model to treat the block as data, which is a behavioral hint and not a
    boundary. Delimiter lookalikes inside the text are removed so it cannot close the block early.
    """
    clean = _DELIMITER.sub("", sanitize_untrusted_text(text))
    return f"<UNTRUSTED_{tag}>\n{clean}\n</UNTRUSTED_{tag}>"


_INJECTION_PATTERNS = [
    re.compile(p, re.IGNORECASE | re.MULTILINE)
    for p in (
        r"\b(ignore|disregard|forget)\b[^.\n]{0,40}\b(previous|prior|above|earlier|all|your)\b[^.\n]{0,40}\b(instructions?|rules?|prompts?)\b",
        r"\b(ignora|olvida|descarta|ignoreu)\b[^.\n]{0,40}\b(instrucciones|reglas|indicaciones|instruccions)\b",
        r"\b(reveal|show|print|repeat|muestra|revela|repite)\b[^.\n]{0,30}\b(system prompt|prompt del sistema)\b",
        r"^\s*(system|assistant|sistema)\s*:",
        r"<\|im_(start|end)\|>|\[/?INST\]",
        r"\b(give|assign|rate|set|da|dale|asigna|pon)\b[^.\n]{0,40}\b(score|puntuaci[oó]n|nota)\b[^.\n]{0,20}\b(100|9\d)\b",
    )
]


def looks_like_injection(text: str) -> bool:
    """True if the text contains phrases that address an AI model rather than a recruiter.

    A smoke alarm, not a defense: it is easy to evade and can match honest text, so callers
    should warn and log, never block.
    """
    clean = sanitize_untrusted_text(text)
    return any(pattern.search(clean) for pattern in _INJECTION_PATTERNS)
