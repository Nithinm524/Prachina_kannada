import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import cv2
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.inscription import UploadedImage
from app.models.recognition import RecognitionJob
from app.providers.base_ocr import BaseOcrProvider
from app.providers.custom_ocr import CustomKannadaOcrProvider
from app.providers.gemini_vision_ocr import GeminiVisionOcrProvider
from app.schemas.inscription import PreprocessRequest
from app.schemas.recognition import (
    CompareReferenceRequest,
    CompareReferenceResponse,
    RecognitionJobResponse,
    RecognitionRequest,
    ScholarlyReferenceOut,
)
from app.services.image_processor import ImageProcessorService
from app.services.reference_editions import (
    compare_transcriptions,
    get_scholarly_reference,
)
from app.utils.file_storage import get_processed_file_path, get_upload_file_path
from app.utils.text_processing import normalize_kannada_text, split_inscription_lines


class OcrService:
    """Modular OCR orchestration service supporting custom weights and experimental Gemini Vision."""

    def __init__(
        self,
        settings: Settings,
        provider: Optional[BaseOcrProvider] = None,
    ) -> None:
        self.settings = settings
        self._explicit_provider = provider
        self.image_processor = ImageProcessorService(settings)

    def get_provider(self, provider_override: Optional[str] = None) -> BaseOcrProvider:
        if self._explicit_provider is not None:
            return self._explicit_provider

        choice = (provider_override or self.settings.ocr_provider or "gemini_experimental").strip().lower()
        if choice in {"custom", "custom_ancient_kannada_ocr"}:
            return CustomKannadaOcrProvider(self.settings)
        if choice in {
            "gemini_experimental",
            "gemini_experimental_vision",
            "gemini_vision",
            "gemini",
        }:
            return GeminiVisionOcrProvider(self.settings)
        if choice == "auto":
            custom_provider = CustomKannadaOcrProvider(self.settings)
            if custom_provider.is_configured():
                return custom_provider
            return GeminiVisionOcrProvider(self.settings)

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported OCR provider '{choice}'. Expected 'gemini_experimental', 'custom', or 'auto'.",
        )

    @staticmethod
    def build_variant_urls(settings: Settings, image: UploadedImage) -> Dict[str, str]:
        prefix = settings.api_v1_prefix
        urls: Dict[str, str] = {
            "original": f"{prefix}/images/{image.id}/variants/original",
        }
        for key in (image.processed_variants or {}).keys():
            urls[key] = f"{prefix}/images/{image.id}/variants/{key}"
        return urls

    def to_response(self, image: UploadedImage, job: RecognitionJob) -> RecognitionJobResponse:
        return RecognitionJobResponse(
            job_id=job.id,
            image_id=job.image_id,
            status=job.status,
            provider_name=job.provider_name,
            model_name=job.model_name,
            is_experimental=job.is_experimental,
            is_inscription_detected=job.is_inscription_detected,
            image_source_type=job.image_source_type or "unknown",
            image_source_warnings=job.image_source_warnings or [],
            extracted_text=job.extracted_text or "",
            original_ocr_text=job.extracted_text or "",
            corrected_text=job.corrected_text,
            recognized_lines=job.recognized_lines or [],
            line_entries=job.line_entries or [],
            uncertain_segments=job.uncertain_segments or [],
            damaged_portions=job.damaged_portions or [],
            scholarly_reference=job.scholarly_reference,
            confidence_info=job.confidence_info,
            script_period_estimate=job.script_period_estimate or "Undetermined",
            epigraphic_notes=job.epigraphic_notes or "",
            processing_metadata=job.processing_metadata or {},
            variant_urls=self.build_variant_urls(self.settings, image),
            error_message=job.error_message,
            created_at=job.created_at,
            updated_at=job.updated_at,
        )

    def create_queued_job(
        self,
        db: Session,
        image_id: str,
        payload: RecognitionRequest,
    ) -> tuple[UploadedImage, RecognitionJob]:
        image = db.get(UploadedImage, image_id)
        if not image or image.is_deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Uploaded image was not found or has expired.",
            )

        provider = self.get_provider(payload.ocr_provider)
        job = RecognitionJob(
            id=f"ocr_{uuid.uuid4().hex[:16]}",
            image_id=image.id,
            status="queued" if payload.async_mode else "processing",
            provider_name=provider.provider_name,
            model_name=None,
            is_experimental=provider.provider_name == "gemini_experimental_vision",
            script_period_estimate=payload.period_hint or "Undetermined",
            processing_metadata={
                "preferred_variant": payload.preferred_variant,
                "run_preprocessing": payload.run_preprocessing,
                "period_hint": payload.period_hint,
                "requested_ocr_provider": payload.ocr_provider or self.settings.ocr_provider,
            },
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        return image, job

    def execute_job(
        self,
        db: Session,
        job_id: str,
        payload: RecognitionRequest,
    ) -> RecognitionJobResponse:
        job = db.get(RecognitionJob, job_id)
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recognition job not found.")
        image = db.get(UploadedImage, job.image_id)
        if not image or image.is_deleted:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found.")

        job.status = "processing"
        job.updated_at = datetime.now(timezone.utc)
        db.commit()

        # Run OpenCV stone-inscription preprocessing pipeline for visual inspection & custom OCR
        if payload.run_preprocessing or not image.processed_variants:
            self.image_processor.preprocess_image(db, image, PreprocessRequest())
            db.refresh(image)

        requested_provider = payload.ocr_provider or (job.processing_metadata or {}).get(
            "requested_ocr_provider"
        )
        provider = self.get_provider(requested_provider)

        orig_path: Path = get_upload_file_path(self.settings, image.file_identifier)
        target_path: Path = orig_path
        target_mime = image.mime_type
        variants = image.processed_variants or {}
        selected_variant_name = "original"

        # Deterministic OpenCV check for screenshots or printed transcriptions on the original image
        heuristics: Dict[str, Any] = {"suspected_type": "unknown", "warnings": [], "metrics": {}}
        if orig_path.exists():
            orig_mat = cv2.imread(str(orig_path), cv2.IMREAD_COLOR)
            if orig_mat is not None:
                heuristics = self.image_processor.analyze_image_source_heuristics(
                    orig_mat, image.original_filename
                )

        # Preserve the original uploaded image for Gemini Vision recognition (only allow explicit rotation/crop)
        if payload.preferred_variant and payload.preferred_variant != "original":
            if payload.preferred_variant in variants and (
                provider.provider_name != "gemini_experimental_vision"
                or payload.preferred_variant in {"rotated", "cropped"}
            ):
                candidate = get_processed_file_path(self.settings, variants[payload.preferred_variant])
                if candidate.exists():
                    target_path = candidate
                    target_mime = "image/png"
                    selected_variant_name = payload.preferred_variant
        elif provider.provider_name != "gemini_experimental_vision" and "stone_enhanced" in variants:
            candidate = get_processed_file_path(self.settings, variants["stone_enhanced"])
            if candidate.exists():
                target_path = candidate
                target_mime = "image/png"
                selected_variant_name = "stone_enhanced"
        elif provider.provider_name != "gemini_experimental_vision" and "contrast_enhanced" in variants:
            candidate = get_processed_file_path(self.settings, variants["contrast_enhanced"])
            if candidate.exists():
                target_path = candidate
                target_mime = "image/png"
                selected_variant_name = "contrast_enhanced"

        result = provider.recognize(
            image_path=target_path,
            mime_type=target_mime,
            period_hint=payload.period_hint,
        )

        # Merge deterministic heuristic warnings with model source classification without overriding authentic stone detections
        source_type = result.image_source_type or "unknown"
        warnings: List[str] = list(result.image_source_warnings or [])
        heuristic_type = str(heuristics.get("suspected_type") or "unknown")
        if source_type == "unknown" and heuristic_type != "unknown":
            source_type = heuristic_type
        if heuristic_type in {"screenshot", "printed_transcription"}:
            if source_type == "unknown":
                source_type = heuristic_type
            for hw in heuristics.get("warnings", []):
                if hw not in warnings:
                    warnings.append(hw)

        job.status = result.status
        job.provider_name = result.provider_name
        job.model_name = result.model_name
        job.is_experimental = result.is_experimental
        job.is_inscription_detected = result.is_inscription_detected
        job.image_source_type = source_type
        job.image_source_warnings = warnings
        job.extracted_text = normalize_kannada_text(result.extracted_text)
        job.recognized_lines = result.recognized_lines
        job.line_entries = result.line_entries or [
            {
                "line_number": idx + 1,
                "text": line,
                "uncertain_characters": [],
                "damaged": "[ಭಗ್ನ]" in line,
                "notes": "",
            }
            for idx, line in enumerate(result.recognized_lines or [])
        ]
        job.uncertain_segments = result.uncertain_segments
        job.damaged_portions = result.damaged_portions
        job.confidence_info = result.confidence_info
        job.script_period_estimate = result.script_period_estimate
        job.epigraphic_notes = result.epigraphic_notes
        job.error_message = result.error_message
        job.processing_metadata = {
            **(job.processing_metadata or {}),
            **(result.metadata or {}),
            "preprocessed_variants": list((image.processed_variants or {}).keys()),
            "ocr_input_variant": selected_variant_name,
            "original_image_preserved": selected_variant_name == "original",
            "image_source_heuristics": heuristics,
        }
        job.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(job)
        return self.to_response(image, job)

    def get_job(self, db: Session, job_id: str) -> RecognitionJobResponse:
        job = db.get(RecognitionJob, job_id)
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recognition job not found.")
        image = db.get(UploadedImage, job.image_id)
        if not image:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated image not found.")
        return self.to_response(image, job)

    def apply_correction(
        self,
        db: Session,
        job_id: str,
        corrected_text: str,
    ) -> RecognitionJobResponse:
        job = db.get(RecognitionJob, job_id)
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recognition job not found.")
        image = db.get(UploadedImage, job.image_id)
        if not image:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Associated image not found.")

        cleaned = normalize_kannada_text(corrected_text)
        # Keep job.extracted_text (original OCR output) untouched; store manual edits separately
        job.corrected_text = cleaned
        job.recognized_lines = split_inscription_lines(cleaned)
        if cleaned:
            job.is_inscription_detected = True
        job.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(job)
        return self.to_response(image, job)

    def compare_with_reference(
        self,
        db: Session,
        job_id: str,
        payload: CompareReferenceRequest,
    ) -> CompareReferenceResponse:
        job = db.get(RecognitionJob, job_id)
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recognition job not found.")

        if payload.custom_reference_text and payload.custom_reference_text.strip():
            ref_id = "custom"
            ref_title = (payload.custom_reference_title or "Custom Scholarly Reference").strip()
            ref_source = "User-provided scholarly edition for manual epigraphic review."
            ref_text = normalize_kannada_text(payload.custom_reference_text)
        else:
            ref_data = get_scholarly_reference(payload.reference_id or "halmidi-shasana")
            if not ref_data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Scholarly reference '{payload.reference_id}' was not found.",
                )
            ref_id = ref_data["reference_id"]
            ref_title = ref_data["title_en"]
            ref_source = ref_data["source_attribution"]
            ref_text = normalize_kannada_text(ref_data["reference_text"])

        target_text = (
            (job.corrected_text or job.extracted_text or "")
            if payload.compare_target == "corrected"
            else (job.extracted_text or "")
        )

        comparison = compare_transcriptions(
            ocr_text=target_text,
            reference_text=ref_text,
            compared_target=payload.compare_target,
        )

        stored_ref = {
            "reference_id": ref_id,
            "title": ref_title,
            "source_attribution": ref_source,
            "reference_text": ref_text,
            "compared_target": payload.compare_target,
            "compared_at": datetime.now(timezone.utc).isoformat(),
            "word_counts": comparison["word_diff"]["counts"],
            "char_counts": comparison["char_diff"]["counts"],
        }
        # Persist scholarly reference separately without modifying extracted_text or corrected_text
        job.scholarly_reference = stored_ref
        job.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(job)

        return CompareReferenceResponse(
            job_id=job.id,
            original_ocr_text=job.extracted_text or "",
            corrected_text=job.corrected_text,
            scholarly_reference=ScholarlyReferenceOut(
                reference_id=ref_id,
                title=ref_title,
                source_attribution=ref_source,
                reference_text=ref_text,
                compared_target=payload.compare_target,
            ),
            comparison=comparison,
        )
