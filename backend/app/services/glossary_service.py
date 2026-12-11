from typing import List, Optional, Tuple
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.models.inscription import GlossaryTerm


class GlossaryService:
    """Query, search, and filter service for Ancient Kannada epigraphic glossary."""

    @staticmethod
    def list_terms(
        db: Session,
        category: Optional[str] = None,
        page: int = 1,
        page_size: int = 25,
    ) -> Tuple[List[GlossaryTerm], int]:
        query = db.query(GlossaryTerm)
        if category and category != "all":
            query = query.filter(GlossaryTerm.historical_usage == category)
        total = query.count()
        items = (
            query.order_by(GlossaryTerm.id.asc())
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )
        return items, total

    @staticmethod
    def search_terms(
        db: Session,
        q: str,
        category: Optional[str] = None,
        page: int = 1,
        page_size: int = 25,
    ) -> Tuple[List[GlossaryTerm], int]:
        query = db.query(GlossaryTerm)
        if category and category != "all":
            query = query.filter(GlossaryTerm.historical_usage == category)
        term = q.strip()
        if term:
            like = f"%{term}%"
            query = query.filter(
                or_(
                    GlossaryTerm.ancient_word.ilike(like),
                    GlossaryTerm.modern_kannada.ilike(like),
                    GlossaryTerm.transliteration.ilike(like),
                    GlossaryTerm.english_meaning.ilike(like),
                    GlossaryTerm.explanation_en.ilike(like),
                    GlossaryTerm.explanation_kn.ilike(like),
                )
            )
        total = query.count()
        items = (
            query.order_by(GlossaryTerm.id.asc())
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )
        return items, total
