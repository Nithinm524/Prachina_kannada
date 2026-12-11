from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class UploadedImage(Base):
    __tablename__ = "uploaded_images"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    file_identifier: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    original_filename: Mapped[str] = mapped_column(String(255))
    mime_type: Mapped[str] = mapped_column(String(64))
    image_format: Mapped[str] = mapped_column(String(32))
    file_size_bytes: Mapped[int] = mapped_column(Integer)
    sha256_hash: Mapped[str] = mapped_column(String(64), index=True)
    width: Mapped[int] = mapped_column(Integer)
    height: Mapped[int] = mapped_column(Integer)
    processed_variants: Mapped[dict] = mapped_column(JSON, default=dict)
    is_deleted: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class InscriptionRecord(Base):
    __tablename__ = "inscriptions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title_en: Mapped[str] = mapped_column(String(255), index=True)
    title_kn: Mapped[str] = mapped_column(String(255))
    description_en: Mapped[str] = mapped_column(Text)
    description_kn: Mapped[str] = mapped_column(Text)
    historical_background_en: Mapped[str] = mapped_column(Text)
    historical_background_kn: Mapped[str] = mapped_column(Text)
    period_en: Mapped[str] = mapped_column(String(128), index=True)
    period_kn: Mapped[str] = mapped_column(String(128))
    period_bucket: Mapped[str] = mapped_column(String(64), index=True)
    dynasty_en: Mapped[str] = mapped_column(String(255))
    dynasty_kn: Mapped[str] = mapped_column(String(255))
    location_en: Mapped[str] = mapped_column(String(255), index=True)
    location_kn: Mapped[str] = mapped_column(String(255))
    district: Mapped[str] = mapped_column(String(128), index=True)
    approximate_date: Mapped[str | None] = mapped_column(String(128), nullable=True)
    script_type: Mapped[str] = mapped_column(String(255))
    original_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    modern_kannada: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_references: Mapped[list] = mapped_column(JSON, default=list)
    historical_references: Mapped[list] = mapped_column(JSON, default=list)
    key_terms: Mapped[list] = mapped_column(JSON, default=list)
    related_ids: Mapped[list] = mapped_column(JSON, default=list)
    verification_status: Mapped[str] = mapped_column(String(64), default="verified_excerpt")
    source_attribution: Mapped[str] = mapped_column(Text)


class GlossaryTerm(Base):
    __tablename__ = "glossary_terms"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    ancient_word: Mapped[str] = mapped_column(String(128), index=True)
    modern_kannada: Mapped[str] = mapped_column(String(128), index=True)
    transliteration: Mapped[str] = mapped_column(String(128), index=True)
    english_meaning: Mapped[str] = mapped_column(Text)
    explanation_en: Mapped[str] = mapped_column(Text)
    explanation_kn: Mapped[str] = mapped_column(Text)
    historical_usage: Mapped[str] = mapped_column(String(64), index=True)
    example_ancient: Mapped[str | None] = mapped_column(Text, nullable=True)
    example_modern: Mapped[str | None] = mapped_column(Text, nullable=True)
    source_reference: Mapped[str] = mapped_column(String(255), default="Epigraphia Carnatica")
    verification_status: Mapped[str] = mapped_column(String(64), default="verified")
