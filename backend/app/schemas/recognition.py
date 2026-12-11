from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class UncertainSegmentOut(BaseModel):
    text: str
    reason: str
    line: Optional[int] = None
    character_index: Optional[int] = None


class RecognizedLineOut(BaseModel):
    line_number: int
    text: str
    uncertain_characters: List[str] = Field(default_factory=list)
    damaged: bool = False
    notes: str = ""


class ScholarlyReferenceOut(BaseModel):
    reference_id: str
    title: str
    source_attribution: str
    reference_text: str
    compared_target: Optional[str] = None


class RecognitionRequest(BaseModel):
    period_hint: Optional[str] = Field(default=None, max_length=255)
    ocr_provider: Optional[str] = Field(default=None, max_length=64)
    run_preprocessing: bool = True
    preferred_variant: str = Field(default="original")
    async_mode: bool = False


class RecognitionCorrectionRequest(BaseModel):
    corrected_text: str = Field(..., min_length=1, max_length=20000)
    retranslate: bool = False
    historical_context: Optional[str] = Field(default=None, max_length=2000)
    target_language: str = Field(default="kn", pattern="^(kn|en|both)$")
    translation_mode: str = Field(default="balanced", pattern="^(literal|simple|balanced)$")


class CompareReferenceRequest(BaseModel):
    reference_id: Optional[str] = Field(default="halmidi-shasana", max_length=64)
    custom_reference_text: Optional[str] = Field(default=None, max_length=25000)
    custom_reference_title: Optional[str] = Field(default=None, max_length=255)
    compare_target: str = Field(default="original_ocr", pattern="^(original_ocr|corrected)$")


class CompareReferenceResponse(BaseModel):
    job_id: str
    original_ocr_text: str
    corrected_text: Optional[str] = None
    scholarly_reference: ScholarlyReferenceOut
    comparison: Dict[str, Any]


class RecognitionJobResponse(BaseModel):
    job_id: str
    image_id: str
    status: str  # queued | processing | completed | model_not_configured | failed
    provider_name: str
    model_name: Optional[str] = None
    is_experimental: bool = False
    is_inscription_detected: bool = False
    image_source_type: str = "unknown"
    image_source_warnings: List[str] = Field(default_factory=list)
    extracted_text: str = ""
    original_ocr_text: str = ""
    corrected_text: Optional[str] = None
    recognized_lines: List[str] = Field(default_factory=list)
    line_entries: List[RecognizedLineOut] = Field(default_factory=list)
    uncertain_segments: List[UncertainSegmentOut] = Field(default_factory=list)
    damaged_portions: List[str] = Field(default_factory=list)
    scholarly_reference: Optional[Dict[str, Any]] = None
    confidence_info: Optional[Dict[str, Any]] = None
    script_period_estimate: str = "Undetermined"
    epigraphic_notes: str = ""
    processing_metadata: Dict[str, Any] = Field(default_factory=dict)
    variant_urls: Dict[str, str] = Field(default_factory=dict)
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime
