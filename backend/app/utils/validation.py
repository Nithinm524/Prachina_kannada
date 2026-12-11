import io
import re
from pathlib import Path
from typing import Tuple
from fastapi import HTTPException, status
from PIL import Image, UnidentifiedImageError

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_MIME_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
ALLOWED_PIL_FORMATS = {"JPEG", "PNG", "WEBP"}
ALLOWED_VARIANTS = {
    "original",
    "resized",
    "grayscale",
    "denoised",
    "contrast_enhanced",
    "stone_enhanced",
    "thresholded",
    "sharpened",
    "deskewed",
    "rotated",
    "cropped",
    "line_segments",
}


def sanitize_filename(filename: str | None) -> str:
    if not filename:
        return "inscription.jpg"
    name = Path(filename).name
    name = re.sub(r"[^A-Za-z0-9._-]", "_", name).strip("._")
    return name[:180] or "inscription.jpg"


def safe_resolve_within(base_dir: Path, relative_name: str) -> Path:
    if not relative_name or ".." in Path(relative_name).parts or "/" in relative_name or "\\" in relative_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file identifier.",
        )
    base_resolved = base_dir.resolve()
    target = (base_resolved / relative_name).resolve()
    try:
        target.relative_to(base_resolved)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file path reference.",
        ) from exc
    return target


def validate_uploaded_image(
    raw_bytes: bytes,
    filename: str | None,
    content_type: str | None,
    max_bytes: int,
) -> Tuple[str, str, int, int, str]:
    """Validate uploaded image size, extension, MIME type, and actual image header.

    Returns: (sanitized_filename, normalized_mime_type, width, height, pil_format)
    """
    if not raw_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(raw_bytes) > max_bytes:
        max_mb = max_bytes // (1024 * 1024)
        raise HTTPException(
            status_code=getattr(status, "HTTP_413_CONTENT_TOO_LARGE", 413),
            detail=f"Image exceeds the maximum allowed size of {max_mb} MB.",
        )

    clean_name = sanitize_filename(filename)
    ext = Path(clean_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported file extension. Allowed formats: JPG, JPEG, PNG, WEBP.",
        )

    mime = (content_type or "").lower().split(";")[0].strip()
    if mime and mime not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported MIME type. Allowed types: image/jpeg, image/png, image/webp.",
        )

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            img.verify()
        with Image.open(io.BytesIO(raw_bytes)) as img:
            pil_format = (img.format or "").upper()
            width, height = img.size
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File content could not be verified as a valid image.",
        ) from exc

    if pil_format not in ALLOWED_PIL_FORMATS:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Image format is not supported. Allowed formats: JPEG, PNG, WEBP.",
        )

    if width <= 0 or height <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image dimensions must be positive.",
        )

    format_to_mime = {
        "JPEG": "image/jpeg",
        "PNG": "image/png",
        "WEBP": "image/webp",
    }
    normalized_mime = format_to_mime[pil_format]
    return clean_name, normalized_mime, width, height, pil_format
