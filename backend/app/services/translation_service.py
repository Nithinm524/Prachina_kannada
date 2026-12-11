import uuid
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.recognition import RecognitionJob
from app.models.translation import TranslationRecord
from app.providers.gemini_provider import (
    GeminiClientProvider,
    GeminiExecutionError,
    GeminiNotConfiguredError,
)
from app.schemas.translation import TranslationRequest, TranslationResponse
from app.services.interpretation_service import InterpretationService
from app.utils.text_processing import is_meaningful_kannada_or_script, normalize_kannada_text


class TranslationService:
    """Coordinates Ancient Kannada -> Modern Kannada translation persistence and AI interpretation."""

    def __init__(
        self,
        settings: Settings,
        gemini_provider: Optional[GeminiClientProvider] = None,
    ) -> None:
        self.settings = settings
        self.interpreter = InterpretationService(settings, gemini_provider=gemini_provider)

    def translate(self, db: Session, payload: TranslationRequest) -> TranslationResponse:
        cleaned = normalize_kannada_text(payload.ancient_text)
        if not is_meaningful_kannada_or_script(cleaned):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please provide recognizable Kannada or epigraphic text for translation.",
            )

        if payload.recognition_job_id:
            job = db.get(RecognitionJob, payload.recognition_job_id)
            if not job:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Referenced recognition job was not found.",
                )

        try:
            interpreted = self.interpreter.interpret_and_translate(
                ancient_text=cleaned,
                historical_context=payload.historical_context,
                target_language=payload.target_language,
                translation_mode=payload.translation_mode,
            )
        except GeminiNotConfiguredError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=str(exc),
            ) from exc
        except GeminiExecutionError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=str(exc),
            ) from exc

        modern_trans_val = normalize_kannada_text(str(interpreted.get("modern_kannada", "")))
        if not modern_trans_val.strip() or modern_trans_val.strip() == cleaned:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Translation validation rejected output: modern Kannada translation is empty or identical to the Old Kannada source text.",
            )

        record = TranslationRecord(
            id=f"tr_{uuid.uuid4().hex[:16]}",
            recognition_job_id=payload.recognition_job_id,
            original_text=cleaned,
            corrected_text=cleaned,
            historical_context=payload.historical_context,
            target_language=payload.target_language,
            translation_mode=payload.translation_mode,
            modern_kannada=interpreted["modern_kannada"],
            literal_translation=interpreted["literal_translation"],
            interpretive_explanation=interpreted["interpretive_explanation"],
            english_translation=interpreted["english_translation"],
            word_by_word=interpreted["word_by_word"],
            sentence_explanations=interpreted["sentence_explanations"],
            historical_vocabulary=interpreted["historical_vocabulary"],
            uncertainty_notes=interpreted["uncertainty_notes"],
            ai_interpretation=interpreted["ai_interpretation"],
            provider_name=interpreted["provider_name"],
            is_experimental_ai=interpreted["is_experimental_ai"],
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        return TranslationResponse(
            translation_id=record.id,
            recognition_job_id=record.recognition_job_id,
            original_text=record.original_text,
            corrected_text=record.corrected_text,
            modern_kannada=record.modern_kannada,
            literal_translation=record.literal_translation,
            interpretive_explanation=record.interpretive_explanation,
            english_translation=record.english_translation,
            word_by_word=record.word_by_word,
            sentence_explanations=record.sentence_explanations,
            historical_vocabulary=record.historical_vocabulary,
            uncertainty_notes=record.uncertainty_notes,
            ai_interpretation=record.ai_interpretation,
            provider_name=record.provider_name,
            is_experimental_ai=record.is_experimental_ai,
            created_at=record.created_at,
        )
