from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class WordMeaningOut(BaseModel):
    ancient: str
    modern_kannada: str
    meaning_kannada: str
    meaning_english: str
    uncertain: bool = False


class SentenceExplanationOut(BaseModel):
    ancient_line: str
    modern_kannada: str
    explanation_kannada: str
    explanation_english: str


class TranslationRequest(BaseModel):
    ancient_text: str = Field(..., min_length=1, max_length=20000)
    recognition_job_id: Optional[str] = None
    historical_context: Optional[str] = Field(default=None, max_length=2000)
    target_language: str = Field(default="kn", pattern="^(kn|en|both)$")
    translation_mode: str = Field(default="balanced", pattern="^(literal|simple|balanced)$")


class TranslationResponse(BaseModel):
    translation_id: str
    recognition_job_id: Optional[str] = None
    original_text: str
    corrected_text: Optional[str] = None
    modern_kannada: str
    literal_translation: str
    interpretive_explanation: str
    english_translation: str
    word_by_word: List[WordMeaningOut] = Field(default_factory=list)
    sentence_explanations: List[SentenceExplanationOut] = Field(default_factory=list)
    historical_vocabulary: List[Dict[str, Any]] = Field(default_factory=list)
    uncertainty_notes: List[str] = Field(default_factory=list)
    ai_interpretation: Optional[Dict[str, Any]] = None
    provider_name: str
    is_experimental_ai: bool = True
    created_at: datetime


class HistoryDocumentCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    image_id: Optional[str] = None
    recognition_job_id: Optional[str] = None
    translation_id: Optional[str] = None
    is_favourite: bool = False
    notes: Optional[str] = Field(default=None, max_length=4000)


class HistoryDocumentOut(BaseModel):
    id: str
    title: str
    image_id: Optional[str] = None
    recognition_job_id: Optional[str] = None
    translation_id: Optional[str] = None
    is_favourite: bool
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    recognition: Optional[Dict[str, Any]] = None
    translation: Optional[Dict[str, Any]] = None
    image_info: Optional[Dict[str, Any]] = None


class HistoryListResponse(BaseModel):
    items: List[HistoryDocumentOut]
    total: int


class ExportRequest(BaseModel):
    title: str = Field(default="inscription-report", max_length=200)
    original_text: str = Field(..., min_length=1, max_length=25000)
    modern_kannada: Optional[str] = None
    explanation_kannada: Optional[str] = None
    english_summary: Optional[str] = None
    script_period_estimate: Optional[str] = None
    confidence_note: Optional[str] = None
    epigraphic_notes: Optional[str] = None
    damaged_portions: List[str] = Field(default_factory=list)
    uncertain_segments: List[Dict[str, Any]] = Field(default_factory=list)
    word_by_word: List[Dict[str, Any]] = Field(default_factory=list)
    sentence_explanations: List[Dict[str, Any]] = Field(default_factory=list)
    uncertainty_notes: List[str] = Field(default_factory=list)


class HistoryBackupExportRequest(BaseModel):
    records: List[Dict[str, Any]] = Field(default_factory=list)
    favourite_inscription_ids: List[str] = Field(default_factory=list)
    include_backend_records: bool = True
