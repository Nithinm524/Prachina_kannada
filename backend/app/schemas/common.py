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
    available_ocr_providers: List[str] = ["gemini"]
    gemini_configured: bool
    gemini_model_configured: bool
    gemini_model: Optional[str] = None
    timestamp: datetime


class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
