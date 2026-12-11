from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.inscription import GlossaryListResponse, GlossaryTermOut
from app.services.glossary_service import GlossaryService

router = APIRouter(tags=["Kannada Glossary"])


@router.get(
    "/glossary",
    response_model=GlossaryListResponse,
    summary="List historical Kannada vocabulary and epigraphic terms",
)
def list_glossary(
    category: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
) -> GlossaryListResponse:
    items, total = GlossaryService.list_terms(db, category=category, page=page, page_size=page_size)
    return GlossaryListResponse(
        items=[GlossaryTermOut.model_validate(t) for t in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/glossary/search",
    response_model=GlossaryListResponse,
    summary="Search historical Kannada glossary terms",
)
def search_glossary(
    q: str = Query(default=""),
    category: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
) -> GlossaryListResponse:
    items, total = GlossaryService.search_terms(
        db, q=q, category=category, page=page, page_size=page_size
    )
    return GlossaryListResponse(
        items=[GlossaryTermOut.model_validate(t) for t in items],
        total=total,
        page=page,
        page_size=page_size,
    )
