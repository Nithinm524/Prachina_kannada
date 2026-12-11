from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class RecognitionJob(Base):
    __tablename__ = "recognition_jobs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    image_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("uploaded_images.id", ondelete="CASCADE"), index=True
    )
    status: Mapped[str] = mapped_column(String(40), index=True)
    provider_name: Mapped[str] = mapped_column(String(64))
    model_name: Mapped[str | None] = mapped_column(String(128), nullable=True)
    is_experimental: Mapped[bool] = mapped_column(Boolean, default=False)
    is_inscription_detected: Mapped[bool] = mapped_column(Boolean, default=False)
    image_source_type: Mapped[str] = mapped_column(String(64), default="unknown")
    image_source_warnings: Mapped[list] = mapped_column(JSON, default=list)
    extracted_text: Mapped[str] = mapped_column(Text, default="")
    corrected_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    recognized_lines: Mapped[list] = mapped_column(JSON, default=list)
    line_entries: Mapped[list] = mapped_column(JSON, default=list)
    uncertain_segments: Mapped[list] = mapped_column(JSON, default=list)
    damaged_portions: Mapped[list] = mapped_column(JSON, default=list)
    scholarly_reference: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    confidence_info: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    script_period_estimate: Mapped[str] = mapped_column(String(255), default="Undetermined")
    epigraphic_notes: Mapped[str] = mapped_column(Text, default="")
    processing_metadata: Mapped[dict] = mapped_column(JSON, default=dict)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
