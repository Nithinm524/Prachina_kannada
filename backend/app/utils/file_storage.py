import hashlib
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from sqlalchemy.orm import Session
from app.config import Settings
from app.models.inscription import UploadedImage
from app.utils.validation import safe_resolve_within

FORMAT_TO_EXT = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}


def compute_sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def generate_storage_filename(image_format: str) -> str:
    ext = FORMAT_TO_EXT.get(image_format.upper(), ".jpg")
    return f"{uuid.uuid4().hex}{ext}"


def save_original_upload(settings: Settings, raw_bytes: bytes, image_format: str) -> str:
    settings.ensure_directories()
    file_identifier = generate_storage_filename(image_format)
    dest = safe_resolve_within(settings.uploads_dir, file_identifier)
    dest.write_bytes(raw_bytes)
    return file_identifier


def get_upload_file_path(settings: Settings, file_identifier: str) -> Path:
    return safe_resolve_within(settings.uploads_dir, file_identifier)


def get_processed_file_path(settings: Settings, file_identifier: str) -> Path:
    return safe_resolve_within(settings.processed_dir, file_identifier)


def compute_expiry(retention_hours: int) -> datetime:
    return datetime.now(timezone.utc) + timedelta(hours=max(1, retention_hours))


def delete_image_files(settings: Settings, image: UploadedImage) -> None:
    try:
        orig_path = get_upload_file_path(settings, image.file_identifier)
        if orig_path.exists():
            orig_path.unlink()
    except Exception:
        pass

    for variant_file in (image.processed_variants or {}).values():
        if isinstance(variant_file, str):
            try:
                p = get_processed_file_path(settings, variant_file)
                if p.exists():
                    p.unlink()
            except Exception:
                pass


def cleanup_expired_uploads(db: Session, settings: Settings) -> int:
    now = datetime.now(timezone.utc)
    expired = (
        db.query(UploadedImage)
        .filter(
            UploadedImage.is_deleted.is_(False),
            UploadedImage.expires_at.is_not(None),
            UploadedImage.expires_at < now,
        )
        .all()
    )
    removed = 0
    for img in expired:
        delete_image_files(settings, img)
        img.is_deleted = True
        img.processed_variants = {}
        removed += 1
    if removed:
        db.commit()
    return removed
