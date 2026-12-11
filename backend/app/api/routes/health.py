from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.providers.custom_ocr import CustomKannadaOcrProvider
from app.providers.gemini_vision_ocr import GeminiVisionOcrProvider, model_supports_image_input
from app.schemas.common import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Service and dependency health status")
def health_check(
    check_models: bool = Query(default=False, description="Optionally probe confirmed vision models"),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> HealthResponse:
    db_ok = False
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        db_ok = False

    custom_provider = CustomKannadaOcrProvider(settings)
    gemini_provider = GeminiVisionOcrProvider(settings)

    confirmed_models: Optional[List[str]] = None
    if check_models and gemini_provider.is_configured():
        try:
            listed = gemini_provider._list_models()
            confirmed_models = [
                str(getattr(m, "name", "")).removeprefix("models/")
                for m in listed
                if getattr(m, "name", None) and model_supports_image_input(m, require_image_input=True)
            ]
        except Exception:
            confirmed_models = []

    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service=settings.app_name,
        version=settings.api_version,
        database_connected=db_ok,
        ocr_provider=settings.ocr_provider,
        available_ocr_providers=["gemini_experimental", "custom"],
        custom_ocr_model_configured=custom_provider.is_configured(),
        gemini_configured=bool(settings.gemini_api_key.strip()),
        gemini_model_configured=gemini_provider.is_configured(),
        gemini_model=settings.gemini_model.strip() or None,
        gemini_fallback_model=settings.gemini_fallback_model.strip() or None,
        gemini_secondary_fallback_model=settings.gemini_secondary_fallback_model.strip() or None,
        confirmed_vision_models=confirmed_models,
        timestamp=datetime.now(timezone.utc),
    )
