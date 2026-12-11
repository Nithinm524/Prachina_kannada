from datetime import datetime
from typing import Any, Dict, Generic, List, Optional, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class ErrorResponse(BaseModel):
    error: str
    message: str
    details: Optional[Dict[str, Any]] = None


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    database_connected: bool
    ocr_provider: str
    available_ocr_providers: List[str] = ["gemini_experimental", "custom"]
    custom_ocr_model_configured: bool
    gemini_configured: bool
    gemini_model_configured: bool
    gemini_model: Optional[str] = None
    gemini_fallback_model: Optional[str] = None
    gemini_secondary_fallback_model: Optional[str] = None
    confirmed_vision_models: Optional[List[str]] = None
    timestamp: datetime


class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
