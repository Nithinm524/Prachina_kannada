import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.models.inscription import UploadedImage
from app.schemas.inscription import (
    DeleteImageResponse,
    PreprocessRequest,
    PreprocessResponse,
    UploadImageResponse,
)
from app.services.image_processor import ImageProcessorService
from app.services.ocr_service import OcrService
from app.utils.file_storage import (
    compute_expiry,
    compute_sha256,
    delete_image_files,
    get_processed_file_path,
    get_upload_file_path,
    save_original_upload,
)
from app.utils.validation import ALLOWED_VARIANTS, validate_uploaded_image

router = APIRouter(tags=["Upload & Preprocessing"])


@router.post(
    "/upload",
    response_model=UploadImageResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload an Ancient Kannada inscription image",
)
async def upload_inscription_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> UploadImageResponse:
    raw_bytes = await file.read(settings.max_upload_bytes + 1)
    clean_name, normalized_mime, width, height, pil_format = validate_uploaded_image(
        raw_bytes=raw_bytes,
        filename=file.filename,
        content_type=file.content_type,
        max_bytes=settings.max_upload_bytes,
    )

    sha256_hash = compute_sha256(raw_bytes)
    now = datetime.now(timezone.utc)
    existing = (
        db.query(UploadedImage)
        .filter(
            UploadedImage.sha256_hash == sha256_hash,
            UploadedImage.is_deleted.is_(False),
        )
        .order_by(UploadedImage.created_at.desc())
        .first()
    )
    if existing:
        orig_path = get_upload_file_path(settings, existing.file_identifier)
        not_expired = existing.expires_at is None or existing.expires_at.replace(tzinfo=timezone.utc) > now
        if orig_path.exists() and not_expired:
            return UploadImageResponse(
                image_id=existing.id,
                original_filename=existing.original_filename,
                mime_type=existing.mime_type,
                image_format=existing.image_format,
                file_size_bytes=existing.file_size_bytes,
                sha256_hash=existing.sha256_hash,
                width=existing.width,
                height=existing.height,
                is_duplicate=True,
                variant_urls=OcrService.build_variant_urls(settings, existing),
                created_at=existing.created_at,
                expires_at=existing.expires_at,
            )

    file_identifier = save_original_upload(settings, raw_bytes, pil_format)
    image = UploadedImage(
        id=f"img_{uuid.uuid4().hex[:16]}",
        file_identifier=file_identifier,
        original_filename=clean_name,
        mime_type=normalized_mime,
        image_format=pil_format,
        file_size_bytes=len(raw_bytes),
        sha256_hash=sha256_hash,
        width=width,
        height=height,
        processed_variants={},
        expires_at=compute_expiry(settings.upload_retention_hours),
    )
    db.add(image)
    db.commit()
    db.refresh(image)

    return UploadImageResponse(
        image_id=image.id,
        original_filename=image.original_filename,
        mime_type=image.mime_type,
        image_format=image.image_format,
        file_size_bytes=image.file_size_bytes,
        sha256_hash=image.sha256_hash,
        width=image.width,
        height=image.height,
        is_duplicate=False,
        variant_urls=OcrService.build_variant_urls(settings, image),
        created_at=image.created_at,
        expires_at=image.expires_at,
    )


@router.post(
    "/images/{image_id}/preprocess",
    response_model=PreprocessResponse,
    summary="Apply OpenCV preprocessing pipeline to an uploaded inscription image",
)
def preprocess_image(
    image_id: str,
    options: PreprocessRequest = PreprocessRequest(),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> PreprocessResponse:
    image = db.get(UploadedImage, image_id)
    if not image or image.is_deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Uploaded image not found.")

    processor = ImageProcessorService(settings)
    variants = processor.preprocess_image(db, image, options)
    return PreprocessResponse(
        image_id=image.id,
        variants_generated=list(variants.keys()),
        variant_urls=OcrService.build_variant_urls(settings, image),
        width=image.width,
        height=image.height,
    )


@router.get(
    "/images/{image_id}/variants/{variant_name}",
    summary="Retrieve original or preprocessed image variant safely",
)
def get_image_variant(
    image_id: str,
    variant_name: str,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
):
    if variant_name not in ALLOWED_VARIANTS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid image variant requested.")

    image = db.get(UploadedImage, image_id)
    if not image or image.is_deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Uploaded image not found.")

    if variant_name == "original":
        path = get_upload_file_path(settings, image.file_identifier)
        if not path.exists():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image file not found.")
        return FileResponse(path=str(path), media_type=image.mime_type)

    stored_name = (image.processed_variants or {}).get(variant_name)
    if not stored_name:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Variant '{variant_name}' has not been generated for this image.",
        )
    path = get_processed_file_path(settings, stored_name)
    if not path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Processed image variant missing.")
    return FileResponse(path=str(path), media_type="image/png")


@router.delete(
    "/images/{image_id}",
    response_model=DeleteImageResponse,
    summary="Delete an uploaded image and all preprocessed variants",
)
def delete_uploaded_image(
    image_id: str,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> DeleteImageResponse:
    image = db.get(UploadedImage, image_id)
    if not image or image.is_deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Uploaded image not found.")

    delete_image_files(settings, image)
    image.is_deleted = True
    image.processed_variants = {}
    db.commit()

    return DeleteImageResponse(
        image_id=image_id,
        deleted=True,
        message="Uploaded image and associated processed variants were permanently deleted.",
    )
