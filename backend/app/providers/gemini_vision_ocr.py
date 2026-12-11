import json
import logging
import random
import re
import time
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

import httpx
from google import genai
from google.genai import types

from app.config import Settings
from app.prompts.ancient_kannada import (
    EXPERIMENTAL_VISION_PROMPT,
    EXPERIMENTAL_VISION_SYSTEM_PROMPT,
)
from app.providers.base_ocr import BaseOcrProvider, OcrProviderResult
from app.utils.text_processing import normalize_kannada_text, split_inscription_lines

logger = logging.getLogger(__name__)

NON_RETRYABLE_STATUS_CODES = {400, 401, 403, 404}
TRANSIENT_STATUS_CODES = {429, 503}
_MODEL_COOLDOWN_UNTIL: Dict[str, float] = {}


def reset_model_cooldowns() -> None:
    _MODEL_COOLDOWN_UNTIL.clear()


def _is_model_in_cooldown(model_name: str) -> bool:
    norm = model_name.removeprefix("models/").strip().lower()
    until = _MODEL_COOLDOWN_UNTIL.get(norm)
    if until is None:
        return False
    if time.monotonic() >= until:
        _MODEL_COOLDOWN_UNTIL.pop(norm, None)
        return False
    return True


def _mark_model_cooldown(model_name: str, cooldown_seconds: float) -> None:
    if cooldown_seconds <= 0:
        return
    norm = model_name.removeprefix("models/").strip().lower()
    _MODEL_COOLDOWN_UNTIL[norm] = time.monotonic() + float(cooldown_seconds)
NON_IMAGE_MODEL_TOKENS = (
    "embedding",
    "-tts",
    "transcribe",
    "lyria",
    "decision",
    "genie",
    "veo",
    "imagen",
    "-live",
    "aqa",
)


def extract_json_object(raw_text: str) -> Dict[str, Any]:
    cleaned = (raw_text or "").strip()
    if not cleaned:
        raise ValueError("Empty response received from Gemini model.")
    fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, flags=re.DOTALL)
    if fence_match:
        cleaned = fence_match.group(1)
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            parsed = json.loads(cleaned[start : end + 1])
        else:
            raise
    if not isinstance(parsed, dict):
        raise ValueError("Expected JSON object from Gemini model.")
    return parsed


def extract_http_status(exc: Exception) -> Optional[int]:
    code = getattr(exc, "code", None)
    if isinstance(code, int):
        return code
    match = re.search(r"\b(400|401|403|404|429|500|502|503|504)\b", str(exc))
    if match:
        return int(match.group(1))
    return None


def is_non_retryable_error(exc: Exception) -> bool:
    code = extract_http_status(exc)
    if code in NON_RETRYABLE_STATUS_CODES:
        return True
    status_str = str(getattr(exc, "status", "") or "").upper()
    msg_upper = str(exc).upper()
    combined = f"{status_str} {msg_upper}"
    return any(
        token in combined
        for token in (
            "API_KEY_INVALID",
            "API KEY NOT VALID",
            "UNAUTHENTICATED",
            "PERMISSION_DENIED",
            "INVALID_ARGUMENT",
            "NOT_FOUND",
            "IS NOT FOUND",
            "MODEL NOT FOUND",
        )
    )


def is_transient_unavailable_error(exc: Exception) -> bool:
    if is_non_retryable_error(exc):
        return False
    code = extract_http_status(exc)
    if code in TRANSIENT_STATUS_CODES:
        return True
    if isinstance(exc, (TimeoutError, ConnectionError, httpx.TimeoutException, httpx.ConnectError)):
        return True
    status_str = str(getattr(exc, "status", "") or "").upper()
    msg_upper = str(exc).upper()
    combined = f"{status_str} {msg_upper}"
    return any(
        token in combined
        for token in (
            "UNAVAILABLE",
            "HIGH DEMAND",
            "OVERLOADED",
            "RESOURCE_EXHAUSTED",
            "RATE LIMIT",
            "QUOTA",
            "TIMED OUT",
        )
    )


def compute_backoff_delay(attempt: int, base_delay: float, max_delay: float) -> float:
    safe_base = max(0.0, float(base_delay))
    safe_max = max(safe_base, float(max_delay))
    cap = min(safe_max, safe_base * (2**attempt))
    if cap <= 0:
        return 0.0
    return round(random.uniform(cap * 0.5, cap), 3)


def sanitize_secret_text(text: str, secret: str = "") -> str:
    if secret and secret in text:
        return text.replace(secret, "[REDACTED]")
    return text


def format_actual_provider_error(
    exc: Exception,
    model_name: str,
    operation: str = "Gemini Vision",
    api_key: str = "",
    extra_context: str = "",
) -> str:
    code = extract_http_status(exc)
    status_str = str(getattr(exc, "status", "") or "").strip()
    provider_msg = str(getattr(exc, "message", "") or "").strip() or str(exc).strip()
    provider_msg = sanitize_secret_text(provider_msg, api_key)

    status_label = ""
    if code and status_str:
        status_label = f" (HTTP {code} {status_str})"
    elif code:
        status_label = f" (HTTP {code})"
    elif status_str:
        status_label = f" ({status_str})"

    base = f"{operation} failed on model '{model_name}'{status_label}: {provider_msg}"
    if extra_context:
        return f"{base} ({extra_context})"
    return base


def format_gemini_error(
    exc: Exception,
    model_name: str,
    operation: str = "Gemini Vision",
) -> str:
    return format_actual_provider_error(exc=exc, model_name=model_name, operation=operation)


def model_supports_image_input(model_obj: Any, require_image_input: bool = True) -> bool:
    raw_name = str(getattr(model_obj, "name", "") or "").strip().lower()
    if not raw_name:
        return False
    norm_name = raw_name.removeprefix("models/")

    supported_actions = getattr(model_obj, "supported_actions", None)
    if isinstance(supported_actions, (list, tuple)) and len(supported_actions) > 0:
        actions_lower = {str(a).strip().lower() for a in supported_actions}
        if "generatecontent" not in actions_lower:
            return False

    if not require_image_input:
        return True

    if any(token in norm_name for token in NON_IMAGE_MODEL_TOKENS):
        return False

    description = str(getattr(model_obj, "description", "") or "").lower()
    if any(token in description for token in ("text-only", "audio-only", "embedding only")):
        return False

    return True


def execute_with_fallback(
    *,
    primary_model: str,
    fallback_candidates: List[str],
    invoke_fn: Callable[[str], Any],
    list_models_fn: Callable[[], List[Any]],
    max_retries: int,
    base_delay: float,
    max_delay: float,
    operation: str,
    require_image_input: bool = True,
    cooldown_seconds: float = 120.0,
) -> Tuple[Any, str, Dict[str, Any]]:
    """
    Execute a Gemini call against primary_model with bounded jittered exponential backoff
    on HTTP 503/429, and only fall back to confirmed available image-capable models.
    Never retries authentication, invalid model, or permission errors.
    """
    bounded_retries = max(1, min(int(max_retries), 5))
    attempted_models: List[str] = []
    skipped_fallbacks: List[str] = []
    transiently_failed_models: List[str] = []

    def run_single_model(model_name: str) -> Any:
        attempted_models.append(model_name)
        last_exc: Optional[Exception] = None
        for attempt in range(bounded_retries):
            try:
                return invoke_fn(model_name)
            except Exception as exc:
                last_exc = exc
                if is_non_retryable_error(exc):
                    logger.info(
                        "%s non-retryable error on model '%s' (status=%s); aborting without retry.",
                        operation,
                        model_name,
                        extract_http_status(exc),
                    )
                    raise
                if is_transient_unavailable_error(exc) and attempt < bounded_retries - 1:
                    delay = compute_backoff_delay(attempt, base_delay, max_delay)
                    logger.info(
                        "%s transient availability response on model '%s' (status=%s); retrying in %.2fs (attempt %d/%d).",
                        operation,
                        model_name,
                        extract_http_status(exc),
                        delay,
                        attempt + 1,
                        bounded_retries,
                    )
                    time.sleep(delay)
                    continue
                raise
        if last_exc is not None:
            raise last_exc
        raise RuntimeError(f"{operation} failed unexpectedly on model '{model_name}'.")

    # 1. Try primary model first unless it is currently in transient cooldown
    last_error: Optional[Exception] = None
    last_failed_model = primary_model
    primary_in_cooldown = _is_model_in_cooldown(primary_model)

    if not primary_in_cooldown:
        try:
            result = run_single_model(primary_model)
            logger.info("%s succeeded using primary model '%s'.", operation, primary_model)
            return (
                result,
                primary_model,
                {
                    "gemini_model_used": primary_model,
                    "fallback_used": False,
                    "attempted_models": attempted_models,
                    "skipped_fallback_models": skipped_fallbacks,
                },
            )
        except Exception as exc:
            if is_non_retryable_error(exc) or not is_transient_unavailable_error(exc):
                raise
            last_error = exc
            last_failed_model = primary_model
            transiently_failed_models.append(primary_model)
    else:
        logger.info(
            "%s skipping primary model '%s' during active transient cooldown.",
            operation,
            primary_model,
        )

    # 2. Confirm available fallback models for configured API key before falling back
    dedup_candidates: List[str] = []
    seen = {primary_model.removeprefix("models/").strip().lower()}
    for cand in fallback_candidates:
        cleaned = (cand or "").strip()
        norm = cleaned.removeprefix("models/").strip().lower()
        if cleaned and norm not in seen:
            seen.add(norm)
            dedup_candidates.append(cleaned)

    confirmed_fallbacks: List[str] = []
    if dedup_candidates:
        try:
            listed = list_models_fn()
            available_map = {
                str(getattr(m, "name", "")).removeprefix("models/").strip().lower(): m
                for m in listed
                if getattr(m, "name", None)
            }
            for cand in dedup_candidates:
                norm = cand.removeprefix("models/").strip().lower()
                model_obj = available_map.get(norm)
                if model_obj is not None and model_supports_image_input(
                    model_obj, require_image_input=require_image_input
                ):
                    confirmed_fallbacks.append(cand)
                    logger.info(
                        "%s confirmed fallback model '%s' is available for configured API key.",
                        operation,
                        cand,
                    )
                else:
                    reason = (
                        "not listed for configured API key"
                        if model_obj is None
                        else "does not support required image input / generateContent"
                    )
                    skipped_fallbacks.append(f"{cand} ({reason})")
                    logger.info(
                        "%s skipping fallback candidate '%s': %s.",
                        operation,
                        cand,
                        reason,
                    )
        except Exception as list_exc:
            if is_non_retryable_error(list_exc):
                raise list_exc
            logger.info(
                "%s could not confirm fallback model availability via models.list(): status=%s",
                operation,
                extract_http_status(list_exc),
            )
            for cand in dedup_candidates:
                skipped_fallbacks.append(f"{cand} (availability check failed)")

    # Prefer healthy confirmed fallbacks ahead of any currently cooled-down fallbacks
    ordered_fallbacks = [m for m in confirmed_fallbacks if not _is_model_in_cooldown(m)] + [
        m for m in confirmed_fallbacks if _is_model_in_cooldown(m)
    ]
    if primary_in_cooldown:
        ordered_fallbacks.append(primary_model)

    # 3. Try confirmed fallback models in order
    for fb_model in ordered_fallbacks:
        try:
            result = run_single_model(fb_model)
            for failed_m in transiently_failed_models:
                _mark_model_cooldown(failed_m, cooldown_seconds)
            logger.info(
                "%s succeeded using model '%s' (fallback_used=%s).",
                operation,
                fb_model,
                fb_model != primary_model,
            )
            return (
                result,
                fb_model,
                {
                    "gemini_model_used": fb_model,
                    "fallback_used": fb_model != primary_model,
                    "attempted_models": attempted_models,
                    "skipped_fallback_models": skipped_fallbacks,
                },
            )
        except Exception as exc:
            last_error = exc
            last_failed_model = fb_model
            if is_non_retryable_error(exc):
                raise
            if is_transient_unavailable_error(exc):
                transiently_failed_models.append(fb_model)

    # All configured models failed or no fallback confirmed available
    if last_error is not None:
        setattr(last_error, "_failed_model", last_failed_model)
        setattr(last_error, "_attempted_models", attempted_models)
        setattr(last_error, "_skipped_fallbacks", skipped_fallbacks)
        raise last_error
    raise RuntimeError(f"{operation} failed across all configured models.")


class GeminiVisionOcrProvider(BaseOcrProvider):
    """Configurable Experimental Gemini Vision OCR provider for Ancient Kannada inscriptions."""

    provider_name = "gemini_experimental_vision"

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def is_configured(self) -> bool:
        return bool(self.settings.gemini_api_key.strip() and self.settings.gemini_model.strip())

    def _missing_config_reason(self) -> Optional[str]:
        if not self.settings.gemini_api_key.strip():
            return (
                "Experimental Gemini Vision recognition is unavailable: GEMINI_API_KEY is not configured "
                "in the backend environment."
            )
        if not self.settings.gemini_model.strip():
            return (
                "Experimental Gemini Vision recognition is unavailable: GEMINI_MODEL is not configured "
                "in the backend environment."
            )
        return None

    def _build_client(self) -> genai.Client:
        return genai.Client(
            api_key=self.settings.gemini_api_key.strip(),
            http_options={"headers": {"User-Agent": "aistudio-build"}},
        )

    def _list_models(self) -> List[Any]:
        client = self._build_client()
        return list(client.models.list())

    def _call_vision_model(
        self,
        image_bytes: bytes,
        mime_type: str,
        prompt: str,
        model_name: str,
    ) -> str:
        client = self._build_client()
        response = client.models.generate_content(
            model=model_name,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                prompt,
            ],
            config=types.GenerateContentConfig(
                system_instruction=EXPERIMENTAL_VISION_SYSTEM_PROMPT,
                response_mime_type="application/json",
            ),
        )
        return response.text or ""

    @staticmethod
    def _sanitize_uncertain_segments(raw_segments: Any) -> List[Dict[str, Any]]:
        if not isinstance(raw_segments, list):
            return []
        cleaned: List[Dict[str, Any]] = []
        for item in raw_segments:
            if not isinstance(item, dict):
                continue
            text = normalize_kannada_text(str(item.get("text", "")))
            reason = str(item.get("reason", "")).strip() or "Uncertain / partially legible glyph"
            if not text:
                continue
            entry: Dict[str, Any] = {"text": text, "reason": reason}
            if isinstance(item.get("line"), int):
                entry["line"] = item["line"]
            if isinstance(item.get("character_index"), int):
                entry["character_index"] = item["character_index"]
            cleaned.append(entry)
        return cleaned

    @staticmethod
    def _sanitize_line_entries(raw_lines: Any) -> List[Dict[str, Any]]:
        if not isinstance(raw_lines, list):
            return []
        cleaned: List[Dict[str, Any]] = []
        for idx, item in enumerate(raw_lines, start=1):
            if isinstance(item, str):
                txt = normalize_kannada_text(item)
                if not txt:
                    continue
                cleaned.append(
                    {
                        "line_number": idx,
                        "text": txt,
                        "uncertain_characters": [],
                        "damaged": "[ಭಗ್ನ]" in txt,
                        "notes": "",
                    }
                )
                continue
            if not isinstance(item, dict):
                continue
            txt = normalize_kannada_text(str(item.get("text", "")))
            if not txt:
                continue
            line_num = item.get("line_number")
            if not isinstance(line_num, int) or line_num < 1:
                line_num = len(cleaned) + 1
            raw_uncertain = item.get("uncertain_characters")
            uncertain_chars = (
                [normalize_kannada_text(str(c)) for c in raw_uncertain if str(c).strip()]
                if isinstance(raw_uncertain, list)
                else []
            )
            cleaned.append(
                {
                    "line_number": line_num,
                    "text": txt,
                    "uncertain_characters": uncertain_chars,
                    "damaged": bool(item.get("damaged", False)) or "[ಭಗ್ನ]" in txt,
                    "notes": str(item.get("notes", "") or "").strip(),
                }
            )
        return cleaned

    @staticmethod
    def _normalize_image_source(raw_type: Any, reason: str) -> Tuple[str, List[str]]:
        normalized = str(raw_type or "unknown").strip().lower().replace(" ", "_")
        mapping = {
            "stone_inscription": "stone_inscription",
            "stone": "stone_inscription",
            "inscription_photograph": "stone_inscription",
            "manuscript_or_copper_plate": "manuscript_or_copper_plate",
            "copper_plate": "manuscript_or_copper_plate",
            "manuscript": "manuscript_or_copper_plate",
            "printed_transcription": "printed_transcription",
            "printed_text": "printed_transcription",
            "handwritten_transcription": "printed_transcription",
            "screenshot": "screenshot",
            "screen_capture": "screenshot",
            "other": "other",
        }
        source_type = mapping.get(normalized, "unknown")
        warnings: List[str] = []
        if source_type == "screenshot":
            warnings.append(
                "Screenshot detected: this image appears to be a screen capture rather than a direct stone inscription photograph."
            )
        elif source_type == "printed_transcription":
            warnings.append(
                "Printed or already-transcribed text detected: upload an original inscription photograph for epigraphic stone OCR."
            )
        elif source_type == "other":
            warnings.append(
                "Image does not appear to be an inscription photograph. Verify the uploaded file before translating."
            )
        if reason and source_type in {"screenshot", "printed_transcription", "other"}:
            warnings.append(reason)
        return source_type, warnings

    def recognize(
        self,
        image_path: Path,
        mime_type: str,
        period_hint: Optional[str] = None,
    ) -> OcrProviderResult:
        missing_reason = self._missing_config_reason()
        primary_model = self.settings.gemini_model.strip() or None
        if missing_reason:
            return OcrProviderResult(
                status="failed",
                provider_name=self.provider_name,
                model_name=primary_model,
                is_experimental=True,
                is_inscription_detected=False,
                extracted_text="",
                recognized_lines=[],
                line_entries=[],
                uncertain_segments=[],
                damaged_portions=[],
                confidence_info=None,
                script_period_estimate=period_hint or "Undetermined",
                epigraphic_notes=(
                    "OpenCV image preprocessing completed cleanly, but Experimental Gemini Vision "
                    "could not run because required backend environment variables are missing. "
                    "You may enter or paste transcribed Kannada text manually below."
                ),
                error_message=missing_reason,
            )

        if not image_path.exists():
            return OcrProviderResult(
                status="failed",
                provider_name=self.provider_name,
                model_name=primary_model,
                is_experimental=True,
                confidence_info=None,
                script_period_estimate=period_hint or "Undetermined",
                error_message="Uploaded inscription image file could not be found on backend storage.",
            )

        try:
            image_bytes = image_path.read_bytes()
            hint_note = f"\nOptional user historical period hint: {period_hint}" if period_hint else ""
            prompt = f"{EXPERIMENTAL_VISION_PROMPT}{hint_note}"

            logger.info(
                "Starting Gemini Vision OCR (primary_model='%s', mime_type='%s', bytes=%d)",
                primary_model,
                mime_type,
                len(image_bytes),
            )

            raw_output, used_model, exec_meta = execute_with_fallback(
                primary_model=str(primary_model),
                fallback_candidates=[
                    self.settings.gemini_fallback_model,
                    self.settings.gemini_secondary_fallback_model,
                ],
                invoke_fn=lambda m: self._call_vision_model(
                    image_bytes=image_bytes,
                    mime_type=mime_type,
                    prompt=prompt,
                    model_name=m,
                ),
                list_models_fn=self._list_models,
                max_retries=self.settings.gemini_max_retries,
                base_delay=self.settings.gemini_retry_base_delay_seconds,
                max_delay=self.settings.gemini_retry_max_delay_seconds,
                operation="Gemini Vision OCR",
                require_image_input=True,
                cooldown_seconds=self.settings.gemini_model_cooldown_seconds,
            )

            data = extract_json_object(raw_output)

            source_reason = str(data.get("image_source_reason") or "").strip()
            image_source_type, image_source_warnings = self._normalize_image_source(
                data.get("image_source_type"), source_reason
            )

            line_entries = self._sanitize_line_entries(data.get("line_by_line"))
            extracted = normalize_kannada_text(str(data.get("extracted_text", "")))
            raw_lines = data.get("recognized_lines")

            if line_entries:
                lines = [entry["text"] for entry in line_entries]
                # Keep extracted_text faithfully aligned line-by-line when line_by_line is returned
                joined_lines = "\n".join(lines)
                if not extracted or len(lines) >= len(split_inscription_lines(extracted)):
                    extracted = joined_lines
            elif isinstance(raw_lines, list) and any(str(item).strip() for item in raw_lines):
                lines = [normalize_kannada_text(str(item)) for item in raw_lines if str(item).strip()]
                line_entries = self._sanitize_line_entries(lines)
                if not extracted:
                    extracted = "\n".join(lines)
            else:
                lines = split_inscription_lines(extracted)
                line_entries = self._sanitize_line_entries(lines)

            uncertain = self._sanitize_uncertain_segments(data.get("uncertain_segments"))
            raw_damaged = data.get("damaged_portions")
            damaged = (
                [str(d).strip() for d in raw_damaged if str(d).strip()]
                if isinstance(raw_damaged, list)
                else []
            )

            detected = bool(data.get("is_inscription_detected", bool(extracted)))
            if not detected and not extracted:
                lines = []
                line_entries = []

            return OcrProviderResult(
                status="completed",
                provider_name=self.provider_name,
                model_name=used_model,
                is_experimental=True,
                is_inscription_detected=detected,
                image_source_type=image_source_type,
                image_source_reason=source_reason,
                image_source_warnings=image_source_warnings,
                extracted_text=extracted,
                recognized_lines=lines,
                line_entries=line_entries,
                uncertain_segments=uncertain,
                damaged_portions=damaged,
                confidence_info={
                    "is_experimental_ai": True,
                    "numeric_confidence_available": False,
                    "assessment": (
                        "Experimental Gemini Vision Recognition — line-by-line transcription only (no numeric "
                        "confidence score generated). Verify all characters and uncertainty markers "
                        "against the stone image before scholarly use or Modern Kannada translation."
                    ),
                },
                script_period_estimate=str(
                    data.get("script_period_estimate") or period_hint or "Undetermined"
                ),
                epigraphic_notes=str(
                    data.get("epigraphic_notes")
                    or "Experimental Gemini Vision line-by-line transcription completed. Review and correct manually before translating."
                ),
                error_message=None,
                metadata={
                    **(exec_meta or {}),
                    "image_source_reason": source_reason,
                },
            )
        except Exception as exc:
            failed_model = str(getattr(exc, "_failed_model", None) or primary_model or "")
            attempted = getattr(exc, "_attempted_models", [failed_model] if failed_model else [])
            skipped = getattr(exc, "_skipped_fallbacks", [])
            extra_parts = []
            if attempted:
                extra_parts.append(f"attempted: {', '.join(attempted)}")
            if skipped:
                extra_parts.append(f"skipped unconfirmed fallbacks: {', '.join(skipped)}")
            extra_context = "; ".join(extra_parts)

            logger.error(
                "Experimental Gemini Vision OCR failed (last_model='%s', status=%s, %s)",
                failed_model,
                extract_http_status(exc),
                extra_context or "no fallback context",
            )
            return OcrProviderResult(
                status="failed",
                provider_name=self.provider_name,
                model_name=failed_model or primary_model,
                is_experimental=True,
                is_inscription_detected=False,
                extracted_text="",
                recognized_lines=[],
                uncertain_segments=[],
                damaged_portions=[],
                confidence_info=None,
                script_period_estimate=period_hint or "Undetermined",
                epigraphic_notes=(
                    "OpenCV image preprocessing completed, but Experimental Gemini Vision could not "
                    "complete transcription. No text or confidence score was fabricated."
                ),
                error_message=format_actual_provider_error(
                    exc=exc,
                    model_name=failed_model,
                    operation="Gemini Vision",
                    api_key=self.settings.gemini_api_key.strip(),
                    extra_context=extra_context,
                ),
                metadata={
                    "gemini_model_used": None,
                    "fallback_used": len(attempted) > 1,
                    "attempted_models": attempted,
                    "skipped_fallback_models": skipped,
                },
            )
