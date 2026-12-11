import logging
from typing import Any, Dict, Optional

from google import genai
from google.genai import types

from app.config import Settings
from app.prompts.ancient_kannada import (
    TRANSLATION_SYSTEM_PROMPT,
    build_translation_prompt,
)
from app.providers.gemini_utils import (
    execute_with_retries,
    extract_json_object,
    format_gemini_error,
)

logger = logging.getLogger(__name__)


class GeminiNotConfiguredError(RuntimeError):
    """Raised when GEMINI_API_KEY or GEMINI_MODEL is not configured."""


class GeminiExecutionError(RuntimeError):
    """Raised when Gemini API invocation or response parsing fails."""


class GeminiClientProvider:
    """Google Gemini client for separate Ancient Kannada translation."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def _build_client(self) -> genai.Client:
        if not self.settings.gemini_api_key.strip():
            raise GeminiNotConfiguredError(
                "GEMINI_API_KEY is not configured in backend environment variables."
            )
        if not self.settings.gemini_model.strip():
            raise GeminiNotConfiguredError(
                "GEMINI_MODEL is not configured in backend environment variables."
            )
        return genai.Client(
            api_key=self.settings.gemini_api_key.strip(),
            http_options=types.HttpOptions(timeout=60_000),
        )

    def _call_translation_model(self, prompt: str, model_name: str) -> str:
        client = self._build_client()
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=TRANSLATION_SYSTEM_PROMPT,
                response_mime_type="application/json",
            ),
        )
        return response.text or ""

    def translate_ancient_kannada(
        self,
        ancient_text: str,
        historical_context: Optional[str] = None,
        target_language: str = "kn",
        translation_mode: str = "balanced",
    ) -> Dict[str, Any]:
        # Validate configuration upfront before retry/fallback logic
        self._build_client()
        primary_model = self.settings.gemini_model.strip()
        prompt = build_translation_prompt(
            ancient_text=ancient_text,
            historical_context=historical_context,
            target_language=target_language,
            translation_mode=translation_mode,
        )

        try:
            raw_output = execute_with_retries(
                lambda: self._call_translation_model(prompt=prompt, model_name=primary_model),
                attempts=self.settings.gemini_max_retries,
                base_delay=self.settings.gemini_retry_base_delay_seconds,
                max_delay=self.settings.gemini_retry_max_delay_seconds,
                operation="Gemini Translation",
                model_name=primary_model,
            )
            payload = extract_json_object(raw_output)
            payload["_model_name"] = primary_model
            return payload
        except GeminiNotConfiguredError:
            raise
        except Exception as exc:
            failed_model = str(getattr(exc, "_failed_model", None) or primary_model)
            logger.error(
                "Gemini translation failed on model '%s' (HTTP %s).",
                failed_model,
                getattr(exc, "code", None),
            )
            raise GeminiExecutionError(
                format_gemini_error(
                    exc, failed_model, self.settings.gemini_api_key.strip(), "Gemini Translation"
                )
            ) from exc
