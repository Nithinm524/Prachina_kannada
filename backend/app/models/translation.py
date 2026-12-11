from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class TranslationRecord(Base):
    __tablename__ = "translations"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    recognition_job_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("recognition_jobs.id", ondelete="SET NULL"), nullable=True, index=True
    )
    original_text: Mapped[str] = mapped_column(Text)
    corrected_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    historical_context: Mapped[str | None] = mapped_column(Text, nullable=True)
    target_language: Mapped[str] = mapped_column(String(32), default="kn")
    translation_mode: Mapped[str] = mapped_column(String(32), default="balanced")
    modern_kannada: Mapped[str] = mapped_column(Text)
    literal_translation: Mapped[str] = mapped_column(Text, default="")
    interpretive_explanation: Mapped[str] = mapped_column(Text, default="")
    english_translation: Mapped[str] = mapped_column(Text, default="")
    word_by_word: Mapped[list] = mapped_column(JSON, default=list)
    sentence_explanations: Mapped[list] = mapped_column(JSON, default=list)
    historical_vocabulary: Mapped[list] = mapped_column(JSON, default=list)
    uncertainty_notes: Mapped[list] = mapped_column(JSON, default=list)
    ai_interpretation: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    provider_name: Mapped[str] = mapped_column(String(64))
    is_experimental_ai: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
