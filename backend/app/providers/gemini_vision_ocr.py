import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

from google import genai
from google.genai import types

from app.config import Settings
from app.prompts.ancient_kannada import (
    IMAGE_RECOGNITION_PROMPT,
    IMAGE_RECOGNITION_SYSTEM_PROMPT,
)
from app.providers.base_ocr import BaseOcrProvider, OcrProviderResult
from app.providers.gemini_utils import (
    execute_with_retries,
    extract_json_object,
    format_gemini_error,
)

logger = logging.getLogger(__name__)
SUPPORTED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


class GeminiVisionOcrProvider(BaseOcrProvider):
    """Reads inscription characters directly from uploaded images using Gemini."""

    provider_name = "gemini"

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def is_configured(self) -> bool:
        return bool(self.settings.gemini_api_key.strip() and self.settings.gemini_model.strip())

    def _build_client(self) -> genai.Client:
        if not self.settings.gemini_api_key.strip():
            raise RuntimeError("GEMINI_API_KEY is not configured in backend environment variables.")
        if not self.settings.gemini_model.strip():
            raise RuntimeError("GEMINI_MODEL is not configured in backend environment variables.")
        return genai.Client(
            api_key=self.settings.gemini_api_key.strip(),
            http_options=types.HttpOptions(timeout=60_000),
        )

    def _call_vision_model(
        self,
        image_bytes: bytes,
        mime_type: str,
        prompt: str,
        model_name: str,
    ) -> str:
        client = self._build_client()
        image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)
        response = client.models.generate_content(
            model=model_name,
            contents=[image_part, prompt],
            config=types.GenerateContentConfig(
                system_instruction=IMAGE_RECOGNITION_SYSTEM_PROMPT,
                response_mime_type="application/json",
            ),
        )
        return response.text or ""

    @staticmethod
    def _line_entries(raw_lines: Any) -> List[Dict[str, Any]]:
        if not isinstance(raw_lines, list):
            return []
        entries = []
        for index, item in enumerate(raw_lines, start=1):
            if isinstance(item, str):
                text = item.strip()
                raw_uncertain: Any = []
                damaged = "[ಭಗ್ನ]" in text
                notes = ""
                line_number = index
            elif isinstance(item, dict):
                text = item.get("text")
                if not isinstance(text, str):
                    continue
                text = text.strip()
                raw_uncertain = item.get("uncertain_characters", [])
                damaged = bool(item.get("damaged", False)) or "[ಭಗ್ನ]" in text
                notes = str(item.get("notes") or "").strip()
                line_number = item.get("line_number", index)
                if not isinstance(line_number, int) or line_number < 1:
                    line_number = index
            else:
                continue
            if not text:
                continue
            uncertain = (
                [str(value).strip() for value in raw_uncertain if str(value).strip()]
                if isinstance(raw_uncertain, list)
                else []
            )
            entries.append(
                {
                    "line_number": line_number,
                    "text": text,
                    "uncertain_characters": uncertain,
                    "damaged": damaged,
                    "notes": notes,
                }
            )
        return entries

    @staticmethod
    def _uncertain_segments(raw_segments: Any) -> List[Dict[str, Any]]:
        if not isinstance(raw_segments, list):
            return []
        segments: List[Dict[str, Any]] = []
        for item in raw_segments:
            if not isinstance(item, dict) or not isinstance(item.get("text"), str):
                continue
            text = item["text"].strip()
            if not text:
                continue
            segment: Dict[str, Any] = {
                "text": text,
                "reason": str(item.get("reason") or "Partially legible character").strip(),
            }
            if isinstance(item.get("line"), int):
                segment["line"] = item["line"]
            if isinstance(item.get("character_index"), int):
                segment["character_index"] = item["character_index"]
            segments.append(segment)
        return segments

    def recognize(
        self,
        image_path: Path,
        mime_type: str,
        period_hint: Optional[str] = None,
    ) -> OcrProviderResult:
        model_name = self.settings.gemini_model.strip()
        if not self.settings.gemini_api_key.strip():
            return self._failure(
                model_name,
                period_hint,
                "GEMINI_API_KEY is not configured in the backend environment.",
            )
        if not model_name:
            return self._failure(
                model_name,
                period_hint,
                "GEMINI_MODEL is not configured in the backend environment.",
            )
        if mime_type not in SUPPORTED_IMAGE_TYPES:
            return self._failure(
                model_name,
                period_hint,
                "Unsupported image format. Use JPEG, PNG, or WEBP.",
            )
        if not image_path.is_file():
            return self._failure(model_name, period_hint, "Uploaded inscription image was not found.")

        try:
            image_bytes = image_path.read_bytes()
            if not image_bytes or len(image_bytes) > self.settings.max_upload_bytes:
                return self._failure(model_name, period_hint, "Uploaded image is empty or exceeds the size limit.")
            prompt = IMAGE_RECOGNITION_PROMPT
            if period_hint:
                prompt += f"\nOptional historical period hint (not evidence of characters): {period_hint}"

            logger.info(
                "Sending uploaded inscription image to Gemini (model=%s, mime_type=%s, bytes=%d).",
                model_name,
                mime_type,
                len(image_bytes),
            )
            raw_output = execute_with_retries(
                lambda: self._call_vision_model(
                    image_bytes=image_bytes,
                    mime_type=mime_type,
                    prompt=prompt,
                    model_name=model_name,
                ),
                attempts=self.settings.gemini_max_retries,
                base_delay=self.settings.gemini_retry_base_delay_seconds,
                max_delay=self.settings.gemini_retry_max_delay_seconds,
                operation="Gemini image recognition",
                model_name=model_name,
            )
            data = extract_json_object(raw_output)
            raw_text = data.get("extracted_text", "")
            if not isinstance(raw_text, str):
                raise ValueError("Gemini recognition text had an invalid format.")

            line_entries = self._line_entries(data.get("line_by_line"))
            if not line_entries:
                line_entries = self._line_entries(data.get("recognized_lines"))
            if line_entries:
                lines = [entry["text"] for entry in line_entries]
                extracted_text = "\n".join(lines)
            else:
                extracted_text = raw_text
                lines = extracted_text.splitlines()

            detected_value = data.get("is_inscription_detected")
            detected = detected_value if isinstance(detected_value, bool) else bool(extracted_text.strip())
            if not detected:
                extracted_text = ""
                lines = []
                line_entries = []

            raw_confidence = data.get("confidence_info")
            confidence_info = (
                {
                    "numeric_confidence_available": False,
                    "assessment": str(raw_confidence.get("assessment") or "").strip()
                    or "Gemini did not provide a qualitative confidence assessment; review uncertain markers against the image.",
                }
                if isinstance(raw_confidence, dict)
                else {
                    "numeric_confidence_available": False,
                    "assessment": "Review uncertain and damaged markers against the image; no numeric confidence is available.",
                }
            )
            raw_damaged = data.get("damaged_portions")
            damaged = (
                [str(value).strip() for value in raw_damaged if str(value).strip()]
                if isinstance(raw_damaged, list)
                else []
            )
            source_type = str(data.get("image_source_type") or "unknown").strip().lower().replace(" ", "_")
            if source_type not in {
                "stone_inscription",
                "manuscript_or_copper_plate",
                "printed_transcription",
                "screenshot",
                "other",
            }:
                source_type = "unknown"
            source_reason = str(data.get("image_source_reason") or "").strip()
            warnings = []
            if source_type == "screenshot":
                warnings.append("Screenshot detected; this may not be a direct inscription photograph.")
            elif source_type == "printed_transcription":
                warnings.append("Printed text detected; this is not a direct reading of a carved inscription.")
            elif source_type == "other":
                warnings.append("The image may not contain an inscription.")
            if source_reason and warnings:
                warnings.append(source_reason)

            return OcrProviderResult(
                status="completed",
                provider_name=self.provider_name,
                model_name=model_name,
                is_inscription_detected=detected,
                image_source_type=source_type,
                image_source_reason=source_reason,
                image_source_warnings=warnings,
                extracted_text=extracted_text,
                recognized_lines=lines,
                line_entries=line_entries,
                uncertain_segments=self._uncertain_segments(data.get("uncertain_segments")),
                damaged_portions=damaged,
                confidence_info=confidence_info,
                script_period_estimate=str(data.get("script_period_estimate") or period_hint or "Undetermined"),
                epigraphic_notes=str(data.get("epigraphic_notes") or "").strip(),
                metadata={
                    "image_sent_to_gemini": True,
                    "image_mime_type": mime_type,
                    "image_size_bytes": len(image_bytes),
                },
            )
        except ValueError:
            logger.warning("Gemini returned a malformed image-recognition response.")
            return self._failure(
                model_name,
                period_hint,
                "Gemini returned an invalid recognition response. No transcription was saved.",
            )
        except Exception as exc:
            logger.error(
                "Gemini image recognition failed (model=%s, status=%s).",
                getattr(exc, "_failed_model", model_name),
                getattr(exc, "code", None),
            )
            return self._failure(
                model_name,
                period_hint,
                format_gemini_error(exc, model_name, self.settings.gemini_api_key.strip(), "Gemini recognition"),
            )

    def _failure(self, model_name: str, period_hint: Optional[str], message: str) -> OcrProviderResult:
        return OcrProviderResult(
            status="failed",
            provider_name=self.provider_name,
            model_name=model_name or None,
            is_inscription_detected=False,
            confidence_info=None,
            script_period_estimate=period_hint or "Undetermined",
            epigraphic_notes="No transcription was returned.",
            error_message=message,
        )
