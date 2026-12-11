from typing import Any, Dict
from fastapi import APIRouter, BackgroundTasks, Depends, Response, status
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import create_session, get_db
from app.schemas.recognition import (
    CompareReferenceRequest,
    CompareReferenceResponse,
    RecognitionCorrectionRequest,
    RecognitionJobResponse,
    RecognitionRequest,
)
from app.schemas.translation import TranslationRequest
from app.services.ocr_service import OcrService
from app.services.reference_editions import list_scholarly_references
from app.services.translation_service import TranslationService

router = APIRouter(tags=["Recognition"])


def _run_background_recognition(job_id: str, payload: RecognitionRequest, settings: Settings) -> None:
    db = create_session()
    try:
        service = OcrService(settings)
        service.execute_job(db, job_id, payload)
    finally:
        db.close()


@router.get(
    "/recognition/references",
    summary="List optional scholarly reference transcriptions (e.g., Halmidi Shasana)",
)
def get_scholarly_references() -> Dict[str, Any]:
    return {"items": list_scholarly_references()}


@router.post(
    "/recognition/{image_id}",
    response_model=RecognitionJobResponse,
    summary="Preprocess and run modular Ancient Kannada OCR on an uploaded image",
)
def run_recognition(
    image_id: str,
    response: Response,
    background_tasks: BackgroundTasks,
    payload: RecognitionRequest = RecognitionRequest(),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> RecognitionJobResponse:
    service = OcrService(settings)
    image, job = service.create_queued_job(db, image_id, payload)

    if payload.async_mode:
        background_tasks.add_task(_run_background_recognition, job.id, payload, settings)
        response.status_code = status.HTTP_202_ACCEPTED
        return service.to_response(image, job)

    return service.execute_job(db, job.id, payload)


@router.get(
    "/recognition/{job_id}",
    response_model=RecognitionJobResponse,
    summary="Retrieve recognition job status and extracted Ancient Kannada text",
)
def get_recognition_job(
    job_id: str,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> RecognitionJobResponse:
    service = OcrService(settings)
    return service.get_job(db, job_id)


@router.post(
    "/recognition/{job_id}/compare",
    response_model=CompareReferenceResponse,
    summary="Compare OCR output or manual correction against a scholarly reference without overwriting either",
)
def compare_recognition_with_reference(
    job_id: str,
    payload: CompareReferenceRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> CompareReferenceResponse:
    service = OcrService(settings)
    return service.compare_with_reference(db, job_id, payload)


@router.post(
    "/recognition/{job_id}/correct",
    summary="Save manual paleographic text correction and optionally re-translate",
)
def correct_recognition_text(
    job_id: str,
    payload: RecognitionCorrectionRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> Dict[str, Any]:
    ocr_service = OcrService(settings)
    updated_job = ocr_service.apply_correction(db, job_id, payload.corrected_text)

    translation_data = None
    if payload.retranslate:
        tr_service = TranslationService(settings)
        translation_data = tr_service.translate(
            db,
            TranslationRequest(
                ancient_text=updated_job.corrected_text or updated_job.extracted_text,
                recognition_job_id=updated_job.job_id,
                historical_context=payload.historical_context or updated_job.script_period_estimate,
                target_language=payload.target_language,
                translation_mode=payload.translation_mode,
            ),
        ).model_dump()

    return {
        "job": updated_job.model_dump(),
        "translation": translation_data,
    }
