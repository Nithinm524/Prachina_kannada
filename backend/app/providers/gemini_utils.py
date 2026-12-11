import json
import logging
import random
import re
import time
from typing import Any, Callable, Dict, Optional, TypeVar

import httpx

logger = logging.getLogger(__name__)
T = TypeVar("T")


def extract_json_object(raw_text: str) -> Dict[str, Any]:
    cleaned = (raw_text or "").strip()
    if not cleaned:
        raise ValueError("Gemini returned an empty response.")
    fenced = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, flags=re.DOTALL)
    if fenced:
        cleaned = fenced.group(1)
    try:
        value = json.loads(cleaned)
    except json.JSONDecodeError:
        start, end = cleaned.find("{"), cleaned.rfind("}")
        if start < 0 or end <= start:
            raise ValueError("Gemini response was not a JSON object.") from None
        value = json.loads(cleaned[start : end + 1])
    if not isinstance(value, dict):
        raise ValueError("Gemini response must be a JSON object.")
    return value


def extract_http_status(exc: Exception) -> Optional[int]:
    code = getattr(exc, "code", None)
    if isinstance(code, int):
        return code
    match = re.search(r"\b(400|401|403|404|429|500|502|503|504)\b", str(exc))
    return int(match.group(1)) if match else None


def is_transient_gemini_error(exc: Exception) -> bool:
    if isinstance(exc, (TimeoutError, ConnectionError, httpx.TimeoutException, httpx.ConnectError)):
        return True
    if extract_http_status(exc) in {429, 500, 502, 503, 504}:
        return True
    message = f"{getattr(exc, 'status', '')} {exc}".upper()
    return any(token in message for token in ("UNAVAILABLE", "OVERLOADED", "RESOURCE_EXHAUSTED", "TIMED OUT"))


def execute_with_retries(
    invoke: Callable[[], T],
    *,
    attempts: int,
    base_delay: float,
    max_delay: float,
    operation: str,
    model_name: str,
) -> T:
    bounded_attempts = max(1, min(int(attempts), 5))
    for attempt in range(bounded_attempts):
        try:
            return invoke()
        except Exception as exc:
            if not is_transient_gemini_error(exc) or attempt == bounded_attempts - 1:
                setattr(exc, "_failed_model", model_name)
                setattr(exc, "_attempted_models", [model_name] * (attempt + 1))
                raise
            ceiling = min(max(0.0, max_delay), max(0.0, base_delay) * (2**attempt))
            delay = random.uniform(ceiling * 0.5, ceiling) if ceiling else 0
            logger.info(
                "%s received a transient Gemini response (HTTP %s); retrying in %.2fs (%d/%d).",
                operation,
                extract_http_status(exc),
                delay,
                attempt + 1,
                bounded_attempts,
            )
            time.sleep(delay)
    raise RuntimeError(f"{operation} failed unexpectedly.")


def format_gemini_error(exc: Exception, model_name: str, api_key: str, operation: str) -> str:
    message = str(getattr(exc, "message", "") or exc).strip()
    if api_key:
        message = message.replace(api_key, "[REDACTED]")
    status_code = extract_http_status(exc)
    status_label = f" (HTTP {status_code})" if status_code else ""
    if status_code in {401, 403} or any(
        token in message.upper() for token in ("API_KEY_INVALID", "API KEY NOT VALID", "UNAUTHENTICATED")
    ):
        return f"{operation} could not authenticate with Gemini. Check the backend GEMINI_API_KEY."
    if status_code == 429:
        return f"{operation} is temporarily rate-limited by Gemini. Please retry later."
    if isinstance(exc, (TimeoutError, httpx.TimeoutException)):
        return f"{operation} timed out while waiting for Gemini."
    return f"{operation} failed on model '{model_name}'{status_label}: {message[:400]}"
