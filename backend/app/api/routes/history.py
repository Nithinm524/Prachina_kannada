from datetime import datetime, timezone
from typing import Dict
from fastapi import APIRouter, Depends, Query, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.schemas.translation import (
    HistoryBackupExportRequest,
    HistoryDocumentCreate,
    HistoryDocumentOut,
    HistoryListResponse,
)
from app.services.document_service import DocumentService

router = APIRouter(tags=["History & Workspace"])
_service = DocumentService()


@router.get(
    "/history",
    response_model=HistoryListResponse,
    summary="List saved inscription recognition and translation workspace records",
)
def list_history(
    favourites_only: bool = Query(default=False),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> HistoryListResponse:
    items = _service.list_history(db, favourites_only=favourites_only, limit=limit)
    return HistoryListResponse(items=items, total=len(items))


@router.get(
    "/history/export/json",
    summary="Export all backend history records as a local JSON backup",
)
def export_history_json_get(db: Session = Depends(get_db)) -> Response:
    content = _service.build_history_backup_json(db)
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    return Response(
        content=content.encode("utf-8"),
        media_type="application/json; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="prachina-kannada-history-backup-{stamp}.json"'
        },
    )


@router.post(
    "/history/export/json",
    summary="Export merged client and backend history records as a local JSON backup",
)
def export_history_json_post(
    payload: HistoryBackupExportRequest,
    db: Session = Depends(get_db),
) -> Response:
    content = _service.build_history_backup_json(
        db=db,
        client_records=payload.records,
        favourite_inscription_ids=payload.favourite_inscription_ids,
        include_backend_records=payload.include_backend_records,
    )
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    return Response(
        content=content.encode("utf-8"),
        media_type="application/json; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="prachina-kannada-history-backup-{stamp}.json"'
        },
    )


@router.get(
    "/history/export/zip",
    summary="Export all backend history records and attached images as a local ZIP backup",
)
def export_history_zip_get(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> Response:
    zip_bytes = _service.build_history_backup_zip(db=db, settings=settings)
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    return Response(
        content=zip_bytes,
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="prachina-kannada-history-backup-{stamp}.zip"'
        },
    )


@router.post(
    "/history/export/zip",
    summary="Export merged history records and attached images as a local ZIP backup",
)
def export_history_zip_post(
    payload: HistoryBackupExportRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> Response:
    zip_bytes = _service.build_history_backup_zip(
        db=db,
        settings=settings,
        client_records=payload.records,
        favourite_inscription_ids=payload.favourite_inscription_ids,
        include_backend_records=payload.include_backend_records,
    )
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    return Response(
        content=zip_bytes,
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="prachina-kannada-history-backup-{stamp}.zip"'
        },
    )


@router.post(
    "/history",
    response_model=HistoryDocumentOut,
    status_code=status.HTTP_201_CREATED,
    summary="Save an inscription analysis/translation record to workspace history",
)
def create_history(
    payload: HistoryDocumentCreate,
    db: Session = Depends(get_db),
) -> HistoryDocumentOut:
    return _service.create_history(db, payload)


@router.patch(
    "/history/{doc_id}/favourite",
    response_model=HistoryDocumentOut,
    summary="Toggle favourite flag on a saved workspace document",
)
def toggle_history_favourite(
    doc_id: str,
    db: Session = Depends(get_db),
) -> HistoryDocumentOut:
    return _service.toggle_favourite(db, doc_id)


@router.delete(
    "/history/{doc_id}",
    summary="Delete a specific saved workspace document",
)
def delete_history_item(
    doc_id: str,
    db: Session = Depends(get_db),
) -> Dict[str, object]:
    _service.delete_history(db, doc_id)
    return {"deleted": True, "id": doc_id}


@router.delete(
    "/history",
    summary="Clear all saved workspace history records",
)
def clear_history(db: Session = Depends(get_db)) -> Dict[str, int]:
    deleted_count = _service.clear_history(db)
    return {"deleted_count": deleted_count}


@router.post(
    "/documents/{doc_id}/chat",
    summary="Ask questions and chat with an Epigraphic Assistant about a saved document",
)
def chat_with_document(
    doc_id: str,
    payload: dict,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict:
    from fastapi import HTTPException
    from app.models.history import HistoryDocument
    from app.models.recognition import RecognitionJob
    from app.models.translation import TranslationRecord
    from app.providers.gemini_utils import format_gemini_error

    doc = db.get(HistoryDocument, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    question = str(payload.get("question", "")).strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is required.")

    context_text = f"Document Title: {doc.title}\nNotes: {doc.notes or 'None'}\n"
    if doc.recognition_job_id:
        job = db.get(RecognitionJob, doc.recognition_job_id)
        if job:
            context_text += f"OCR Extracted Text: {job.extracted_text}\n"
            context_text += f"Corrected Text: {job.corrected_text}\n"
            context_text += f"Period Estimate: {job.script_period_estimate}\n"
            context_text += f"Epigraphic Notes: {job.epigraphic_notes}\n"
    if doc.translation_id:
        tr = db.get(TranslationRecord, doc.translation_id)
        if tr:
            context_text += f"Modern Kannada Translation: {tr.modern_kannada}\n"
            context_text += f"English Summary: {tr.english_translation}\n"

    from app.providers.gemini_interactions import (
        build_gemini_client,
        create_text_interaction,
    )

    if not settings.gemini_api_key.strip():
        raise HTTPException(status_code=503, detail="Gemini API key not configured.")

    model = settings.gemini_model.strip()
    try:
        client = build_gemini_client(settings)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    prompt = f"""You are an expert Kannada epigraphist and historical linguist. A researcher is asking a question about the following historical inscription document.

DOCUMENT CONTEXT:
{context_text}

RESEARCHER QUESTION:
{question}

Provide a clear, scholarly, and helpful response in professional epigraphic detail answering the researcher's question accurately based on the document context.
"""
    try:
        answer = create_text_interaction(
            client,
            model_name=model,
            input_content=prompt,
            system_instruction="You are a senior epigraphist specializing in Old Kannada (Halegannada) inscriptions.",
        )
        answer = answer or "No response generated."
        return {"answer": answer, "model": model}
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=format_gemini_error(
                exc,
                model,
                settings.gemini_api_key.strip(),
                "Gemini chat",
            ),
        ) from exc

