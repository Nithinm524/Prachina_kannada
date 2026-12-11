from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.schemas.translation import TranslationRequest, TranslationResponse
from app.services.translation_service import TranslationService

router = APIRouter(tags=["Translation"])


@router.post(
    "/translation",
    response_model=TranslationResponse,
    summary="Translate Ancient Kannada inscription text into Modern Kannada with scholarly interpretation",
)
def translate_inscription(
    payload: TranslationRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TranslationResponse:
    service = TranslationService(settings)
    return service.translate(db, payload)
