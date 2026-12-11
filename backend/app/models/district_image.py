from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class DistrictImageRecord(Base):
    __tablename__ = "district_images"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    district_id: Mapped[str] = mapped_column(String(64), index=True)
    district_name: Mapped[str] = mapped_column(String(128))
    attraction_name: Mapped[str] = mapped_column(String(255))
    is_cover: Mapped[bool] = mapped_column(Boolean, default=False)
    local_image_path: Mapped[str] = mapped_column(String(512))
    remote_image_url: Mapped[str] = mapped_column(String(1024))
    source_page_url: Mapped[str] = mapped_column(String(1024))
    wikimedia_title: Mapped[str] = mapped_column(String(512))
    photographer: Mapped[str] = mapped_column(String(255))
    license: Mapped[str] = mapped_column(String(128))
    description: Mapped[str] = mapped_column(Text)
    width: Mapped[int] = mapped_column(Integer, default=960)
    height: Mapped[int] = mapped_column(Integer, default=640)
    file_size_bytes: Mapped[int] = mapped_column(Integer, default=0)
    sha256_hash: Mapped[str] = mapped_column(String(64), index=True)
    verification_status: Mapped[str] = mapped_column(String(32), default="verified")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
