from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.inscription import InscriptionRecord
from app.schemas.inscription import InscriptionListResponse, InscriptionOut

router = APIRouter(tags=["Historical Inscriptions"])


@router.get(
    "/inscriptions",
    response_model=InscriptionListResponse,
    summary="List documented historical Kannada inscriptions with filters and pagination",
)
def list_inscriptions(
    period: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    dynasty: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
) -> InscriptionListResponse:
    query = db.query(InscriptionRecord)
    if period and period != "all":
        query = query.filter(InscriptionRecord.period_bucket == period)
    if district and district != "all":
        query = query.filter(InscriptionRecord.district == district)
    if dynasty and dynasty != "all":
        like = f"%{dynasty.strip()}%"
        query = query.filter(
            or_(
                InscriptionRecord.dynasty_en.ilike(like),
                InscriptionRecord.dynasty_kn.ilike(like),
            )
        )

    total = query.count()
    items = (
        query.order_by(InscriptionRecord.id.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return InscriptionListResponse(
        items=[InscriptionOut.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/inscriptions/search",
    response_model=InscriptionListResponse,
    summary="Search historical Kannada inscriptions by title, dynasty, location, or text",
)
def search_inscriptions(
    q: str = Query(default=""),
    period: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
) -> InscriptionListResponse:
    query = db.query(InscriptionRecord)
    if period and period != "all":
        query = query.filter(InscriptionRecord.period_bucket == period)
    if district and district != "all":
        query = query.filter(InscriptionRecord.district == district)

    term = q.strip()
    if term:
        like = f"%{term}%"
        query = query.filter(
            or_(
                InscriptionRecord.title_en.ilike(like),
                InscriptionRecord.title_kn.ilike(like),
                InscriptionRecord.dynasty_en.ilike(like),
                InscriptionRecord.dynasty_kn.ilike(like),
                InscriptionRecord.location_en.ilike(like),
                InscriptionRecord.location_kn.ilike(like),
                InscriptionRecord.period_en.ilike(like),
                InscriptionRecord.description_en.ilike(like),
                InscriptionRecord.original_text.ilike(like),
            )
        )

    total = query.count()
    items = (
        query.order_by(InscriptionRecord.id.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return InscriptionListResponse(
        items=[InscriptionOut.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/inscriptions/{inscription_id}",
    response_model=InscriptionOut,
    summary="Get full historical record for a single inscription",
)
def get_inscription(
    inscription_id: str,
    db: Session = Depends(get_db),
) -> InscriptionOut:
    record = db.get(InscriptionRecord, inscription_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Historical inscription not found.",
        )
    return InscriptionOut.model_validate(record)
