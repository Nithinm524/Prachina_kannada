from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.district_image import DistrictImageRecord

router = APIRouter(prefix="/districts", tags=["District Images"])


def _serialize_row(row: DistrictImageRecord) -> dict:
    return {
        "id": row.id,
        "districtId": row.district_id,
        "districtName": row.district_name,
        "attractionName": row.attraction_name,
        "isCover": row.is_cover,
        "localImagePath": row.local_image_path,
        "remoteImageUrl": row.remote_image_url,
        "sourceName": "Wikimedia Commons",
        "sourcePageUrl": row.source_page_url,
        "wikimediaTitle": row.wikimedia_title,
        "photographer": row.photographer,
        "license": row.license,
        "description": row.description,
        "width": row.width,
        "height": row.height,
        "fileSizeBytes": row.file_size_bytes,
        "sha256Hash": row.sha256_hash,
        "verificationStatus": row.verification_status,
    }


@router.get("/images")
def list_district_images(db: Session = Depends(get_db)) -> dict:
    rows = db.scalars(select(DistrictImageRecord).order_by(DistrictImageRecord.district_id, DistrictImageRecord.id)).all()
    items = [_serialize_row(row) for row in rows]

    by_district: dict[str, dict] = {}
    for item in items:
        did = item["districtId"]
        if did not in by_district:
            by_district[did] = {
                "districtId": did,
                "districtName": item["districtName"],
                "cover": None,
                "attractions": [],
                "allPhotos": [],
                "totalPhotos": 0,
            }
        bucket = by_district[did]
        if item["isCover"] and bucket["cover"] is None:
            bucket["cover"] = item
        else:
            bucket["attractions"].append(item)
        bucket["allPhotos"].append(item)
        bucket["totalPhotos"] += 1

    # Order cover first in allPhotos for every district
    for bucket in by_district.values():
        if bucket["cover"] is not None:
            bucket["allPhotos"] = [bucket["cover"], *bucket["attractions"]]

    return {
        "count": len(items),
        "districtCount": len(by_district),
        "images": items,
        "byDistrictId": by_district,
    }


@router.get("/{district_id}/images")
def get_district_images(district_id: str, db: Session = Depends(get_db)) -> dict:
    rows = db.scalars(
        select(DistrictImageRecord)
        .where(DistrictImageRecord.district_id == district_id)
        .order_by(DistrictImageRecord.is_cover.desc(), DistrictImageRecord.id)
    ).all()
    if not rows:
        raise HTTPException(status_code=404, detail=f"District images for '{district_id}' not found.")

    items = [_serialize_row(row) for row in rows]
    cover = next((x for x in items if x["isCover"]), items[0])
    attractions = [x for x in items if x["id"] != cover["id"]]

    return {
        "districtId": district_id,
        "districtName": cover["districtName"],
        "cover": cover,
        "attractions": attractions,
        "allPhotos": [cover, *attractions],
        "totalPhotos": len(items),
    }
