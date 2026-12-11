from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.heritage import HeritageImageRecord

router = APIRouter(prefix="/heritage", tags=["Heritage Images"])


@router.get("/images")
def list_heritage_images(db: Session = Depends(get_db)) -> dict:
    rows = db.scalars(select(HeritageImageRecord)).all()
    items = [
        {
            "id": row.id,
            "monumentNameEn": row.monument_name_en,
            "monumentNameKn": row.monument_name_kn,
            "localImagePath": row.local_image_path,
            "remoteImageUrl": row.remote_image_url,
            "sourceName": row.source_name,
            "sourcePageUrl": row.source_page_url,
            "photographer": row.photographer,
            "license": row.license,
            "imageDescription": row.image_description,
            "mimeType": row.mime_type,
            "width": row.width,
            "height": row.height,
            "objectPosition": row.object_position,
            "verified": row.verified,
        }
        for row in rows
    ]
    return {
        "count": len(items),
        "images": items,
        "byId": {item["id"]: item for item in items},
    }


@router.get("/images/{monument_id}")
def get_heritage_image(monument_id: str, db: Session = Depends(get_db)) -> dict:
    row = db.get(HeritageImageRecord, monument_id)
    if row is None:
        raise HTTPException(status_code=404, detail=f"Heritage image '{monument_id}' not found.")
    return {
        "id": row.id,
        "monumentNameEn": row.monument_name_en,
        "monumentNameKn": row.monument_name_kn,
        "localImagePath": row.local_image_path,
        "remoteImageUrl": row.remote_image_url,
        "sourceName": row.source_name,
        "sourcePageUrl": row.source_page_url,
        "photographer": row.photographer,
        "license": row.license,
        "imageDescription": row.image_description,
        "mimeType": row.mime_type,
        "width": row.width,
        "height": row.height,
        "objectPosition": row.object_position,
        "verified": row.verified,
    }
