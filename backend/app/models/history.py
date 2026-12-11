from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class HistoryDocument(Base):
    __tablename__ = "history_documents"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(255))
    image_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("uploaded_images.id", ondelete="SET NULL"), nullable=True, index=True
    )
    recognition_job_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("recognition_jobs.id", ondelete="SET NULL"), nullable=True, index=True
    )
    translation_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("translations.id", ondelete="SET NULL"), nullable=True, index=True
    )
    is_favourite: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    scope_owner: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
