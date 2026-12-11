from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class HeritageImageRecord(Base):
    __tablename__ = "heritage_images"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    monument_name_en: Mapped[str] = mapped_column(String(255))
    monument_name_kn: Mapped[str] = mapped_column(String(255))
    local_image_path: Mapped[str] = mapped_column(String(512))
    remote_image_url: Mapped[str] = mapped_column(String(1024))
    source_name: Mapped[str] = mapped_column(String(255), default="Wikimedia Commons")
    source_page_url: Mapped[str] = mapped_column(String(1024))
    photographer: Mapped[str] = mapped_column(String(255))
    license: Mapped[str] = mapped_column(String(128))
    image_description: Mapped[str] = mapped_column(Text)
    mime_type: Mapped[str] = mapped_column(String(64), default="image/jpeg")
    width: Mapped[int] = mapped_column(Integer, default=1280)
    height: Mapped[int] = mapped_column(Integer, default=853)
    object_position: Mapped[str] = mapped_column(String(64), default="center")
    verified: Mapped[bool] = mapped_column(Boolean, default=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
