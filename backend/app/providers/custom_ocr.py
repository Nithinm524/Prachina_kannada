from pathlib import Path
from typing import Optional
from app.config import Settings
from app.providers.base_ocr import BaseOcrProvider, OcrProviderResult


class CustomKannadaOcrProvider(BaseOcrProvider):
    """Adapter for future custom-trained Ancient Kannada OCR models (ONNX / PyTorch / Paddle)."""

    provider_name = "custom_ancient_kannada_ocr"

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.model_path = Path(settings.custom_ocr_model_path).expanduser() if settings.custom_ocr_model_path else None
        self.framework = settings.custom_ocr_framework

    def is_configured(self) -> bool:
        return bool(self.model_path and self.model_path.exists() and self.model_path.is_file())

    def recognize(
        self,
        image_path: Path,
        mime_type: str,
        period_hint: Optional[str] = None,
    ) -> OcrProviderResult:
        if not self.is_configured():
            return OcrProviderResult(
                status="model_not_configured",
                provider_name=self.provider_name,
                model_name=None,
                is_experimental=False,
                is_inscription_detected=False,
                extracted_text="",
                recognized_lines=[],
                uncertain_segments=[],
                damaged_portions=[],
                confidence_info=None,
                script_period_estimate=period_hint or "Undetermined",
                epigraphic_notes=(
                    "Image preprocessing completed cleanly, but no trained Ancient Kannada OCR model "
                    "weights are configured (CUSTOM_OCR_MODEL_PATH is unset or missing). "
                    "No text or confidence score was fabricated. You may enter or paste transcribed "
                    "Kannada text manually in the editor to run scholarly translation."
                ),
                error_message="Custom Ancient Kannada OCR model weights are not configured.",
            )

        # Extension point for custom ONNX/PyTorch epigraphic OCR weights.
        try:
            if self.framework == "onnx":
                import onnxruntime as ort  # type: ignore
                session = ort.InferenceSession(str(self.model_path))
                _ = session.get_inputs()
                return OcrProviderResult(
                    status="failed",
                    provider_name=self.provider_name,
                    model_name=self.model_path.name,
                    is_experimental=False,
                    script_period_estimate=period_hint or "Undetermined",
                    epigraphic_notes="ONNX runtime session initialized; implement model-specific tensor decoder for your trained checkpoint.",
                    error_message="Model-specific tensor decoder must match the custom checkpoint architecture.",
                )
        except ImportError:
            return OcrProviderResult(
                status="model_not_configured",
                provider_name=self.provider_name,
                model_name=self.model_path.name if self.model_path else None,
                script_period_estimate=period_hint or "Undetermined",
                epigraphic_notes=(
                    f"Model file '{self.model_path}' was found, but runtime dependency for framework "
                    f"'{self.framework}' is not installed."
                ),
                error_message=f"Missing inference runtime for framework '{self.framework}'.",
            )
        except Exception as exc:
            return OcrProviderResult(
                status="failed",
                provider_name=self.provider_name,
                model_name=self.model_path.name if self.model_path else None,
                script_period_estimate=period_hint or "Undetermined",
                error_message=f"Custom OCR execution error: {exc}",
            )

        return OcrProviderResult(
            status="model_not_configured",
            provider_name=self.provider_name,
            model_name=self.model_path.name if self.model_path else None,
            script_period_estimate=period_hint or "Undetermined",
            error_message=f"Unsupported custom OCR framework '{self.framework}'.",
        )
