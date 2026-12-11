import re
from fastapi import APIRouter, Query
from fastapi.responses import Response

from app.schemas.translation import ExportRequest
from app.services.document_service import DocumentService

router = APIRouter(tags=["Exports"])


def _safe_download_stem(title: str) -> str:
    stem = re.sub(r"[^A-Za-z0-9._-]", "_", title.strip()) or "inscription"
    return stem[:100]


@router.post("/exports/txt", summary="Export recognized or translated Kannada text as UTF-8 TXT")
def export_txt(
    payload: ExportRequest,
    mode: str = Query(default="combined", pattern="^(recognized|modern|combined)$"),
):
    content = DocumentService.build_txt_export(payload, mode=mode)
    stem = _safe_download_stem(payload.title)
    filename = f"{stem}-{mode}.txt"
    return Response(
        content=content.encode("utf-8"),
        media_type="text/plain; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/exports/json", summary="Export structured epigraphic analysis as UTF-8 JSON")
def export_json(payload: ExportRequest):
    content = DocumentService.build_json_export(payload)
    stem = _safe_download_stem(payload.title)
    filename = f"{stem}.json"
    return Response(
        content=content.encode("utf-8"),
        media_type="application/json; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/exports/report", summary="Export combined scholarly Ancient-to-Modern Kannada report")
def export_report(payload: ExportRequest):
    content = DocumentService.build_txt_export(payload, mode="combined")
    stem = _safe_download_stem(payload.title)
    filename = f"{stem}-report.txt"
    return Response(
        content=content.encode("utf-8"),
        media_type="text/plain; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
