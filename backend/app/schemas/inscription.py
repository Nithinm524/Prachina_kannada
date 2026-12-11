from datetime import datetime
from typing import Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class UploadImageResponse(BaseModel):
    image_id: str
    original_filename: str
    mime_type: str
    image_format: str
    file_size_bytes: int
    sha256_hash: str
    width: int
    height: int
    is_duplicate: bool = False
    variant_urls: Dict[str, str] = Field(default_factory=dict)
    created_at: datetime
    expires_at: Optional[datetime] = None


class PreprocessRequest(BaseModel):
    resize_max_dim: int = Field(default=1800, ge=256, le=4096)
    apply_denoise: bool = True
    apply_clahe: bool = True
    apply_threshold: bool = True
    apply_sharpen: bool = True
    apply_deskew: bool = False
    rotation_degrees: float = Field(default=0.0, ge=-360.0, le=360.0)
    crop_x: Optional[int] = Field(default=None, ge=0)
    crop_y: Optional[int] = Field(default=None, ge=0)
    crop_width: Optional[int] = Field(default=None, gt=0)
    crop_height: Optional[int] = Field(default=None, gt=0)


class PreprocessResponse(BaseModel):
    image_id: str
    variants_generated: List[str]
    variant_urls: Dict[str, str]
    width: int
    height: int


class DeleteImageResponse(BaseModel):
    image_id: str
    deleted: bool
    message: str


class GalleryImageItem(BaseModel):
    src: str
    caption_en: str
    caption_kn: str
    is_illustrative: bool = True


class KeyTermItem(BaseModel):
    ancient: str
    modern: str
    meaning_en: str
    meaning_kn: str


class InscriptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title_en: str
    title_kn: str
    description_en: str
    description_kn: str
    historical_background_en: str
    historical_background_kn: str
    period_en: str
    period_kn: str
    period_bucket: str
    dynasty_en: str
    dynasty_kn: str
    location_en: str
    location_kn: str
    district: str
    approximate_date: Optional[str] = None
    script_type: str
    original_text: Optional[str] = None
    modern_kannada: Optional[str] = None
    image_references: List[GalleryImageItem] = Field(default_factory=list)
    historical_references: List[str] = Field(default_factory=list)
    key_terms: List[KeyTermItem] = Field(default_factory=list)
    related_ids: List[str] = Field(default_factory=list)
    verification_status: str
    source_attribution: str


class InscriptionListResponse(BaseModel):
    items: List[InscriptionOut]
    total: int
    page: int
    page_size: int


class GlossaryTermOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ancient_word: str
    modern_kannada: str
    transliteration: str
    english_meaning: str
    explanation_en: str
    explanation_kn: str
    historical_usage: str
    example_ancient: Optional[str] = None
    example_modern: Optional[str] = None
    source_reference: str
    verification_status: str


class GlossaryListResponse(BaseModel):
    items: List[GlossaryTermOut]
    total: int
    page: int
    page_size: int
