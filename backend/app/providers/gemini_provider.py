import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

from google import genai
from google.genai import types

from app.config import Settings
from app.prompts.ancient_kannada import (
    TRANSLATION_SYSTEM_PROMPT,
    build_translation_prompt,
)
from app.providers.base_ocr import BaseOcrProvider, OcrProviderResult
from app.providers.gemini_vision_ocr import (
    GeminiVisionOcrProvider,
    execute_with_fallback,
    extract_json_object,
    format_actual_provider_error,
)

logger = logging.getLogger(__name__)


class GeminiNotConfiguredError(RuntimeError):
    """Raised when GEMINI_API_KEY or GEMINI_MODEL is not configured."""


class GeminiExecutionError(RuntimeError):
    """Raised when Gemini API invocation or response parsing fails."""


class GeminiClientProvider(BaseOcrProvider):
    """Configurable Google Gemini provider for Ancient Kannada scholarly translation and experimental OCR delegation."""

    provider_name = "gemini_experimental_vision"

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._vision_ocr = GeminiVisionOcrProvider(settings)

    def is_configured(self) -> bool:
        return bool(self.settings.gemini_api_key.strip() and self.settings.gemini_model.strip())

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
            http_options={"headers": {"User-Agent": "aistudio-build"}},
        )

    def _list_models(self) -> List[Any]:
        client = self._build_client()
        return list(client.models.list())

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
            raw_output, used_model, _ = execute_with_fallback(
                primary_model=primary_model,
                fallback_candidates=[
                    self.settings.gemini_fallback_model,
                    self.settings.gemini_secondary_fallback_model,
                ],
                invoke_fn=lambda m: self._call_translation_model(prompt=prompt, model_name=m),
                list_models_fn=self._list_models,
                max_retries=self.settings.gemini_max_retries,
                base_delay=self.settings.gemini_retry_base_delay_seconds,
                max_delay=self.settings.gemini_retry_max_delay_seconds,
                operation="Gemini Translation",
                require_image_input=False,
                cooldown_seconds=self.settings.gemini_model_cooldown_seconds,
            )
            payload = extract_json_object(raw_output)
            payload["_model_name"] = used_model
            return payload
        except GeminiNotConfiguredError:
            raise
        except Exception as exc:
            failed_model = str(getattr(exc, "_failed_model", None) or primary_model)
            attempted = getattr(exc, "_attempted_models", [failed_model])
            skipped = getattr(exc, "_skipped_fallbacks", [])
            extra_parts = []
            if attempted:
                extra_parts.append(f"attempted: {', '.join(attempted)}")
            if skipped:
                extra_parts.append(f"skipped unconfirmed fallbacks: {', '.join(skipped)}")
            extra_context = "; ".join(extra_parts)
            logger.error("Gemini translation failed on model '%s': %s", failed_model, extra_context or str(exc))
            raise GeminiExecutionError(
                format_actual_provider_error(
                    exc=exc,
                    model_name=failed_model,
                    operation="Gemini Translation",
                    api_key=self.settings.gemini_api_key.strip(),
                    extra_context=extra_context,
                )
            ) from exc

    def recognize(
        self,
        image_path: Path,
        mime_type: str,
        period_hint: Optional[str] = None,
    ) -> OcrProviderResult:
        return self._vision_ocr.recognize(
            image_path=image_path,
            mime_type=mime_type,
            period_hint=period_hint,
        )
