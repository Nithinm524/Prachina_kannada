from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.providers.gemini_vision_ocr import GeminiVisionOcrProvider
from app.schemas.common import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Service and dependency health status")
def health_check(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> HealthResponse:
    db_ok = False
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        db_ok = False

    gemini_provider = GeminiVisionOcrProvider(settings)

    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service=settings.app_name,
        version=settings.api_version,
        database_connected=db_ok,
        ocr_provider="gemini",
        available_ocr_providers=["gemini"],
        gemini_configured=bool(settings.gemini_api_key.strip()),
        gemini_model_configured=gemini_provider.is_configured(),
        gemini_model=settings.gemini_model.strip() or None,
        timestamp=datetime.now(timezone.utc),
    )
