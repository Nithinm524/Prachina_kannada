import base64
import io
import json
import re
import uuid
import zipfile
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.history import HistoryDocument
from app.models.inscription import UploadedImage
from app.models.recognition import RecognitionJob
from app.models.translation import TranslationRecord
from app.schemas.translation import ExportRequest, HistoryDocumentCreate, HistoryDocumentOut
from app.utils.file_storage import get_upload_file_path
from app.utils.text_processing import normalize_kannada_text


def _safe_archive_slug(raw: str, fallback: str = "record") -> str:
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", (raw or "").strip()).strip("._")
    return cleaned[:64] or fallback


class DocumentService:
    """Manages saved recognition/translation workspace history and UTF-8 report exports."""

    @staticmethod
    def _serialize_history(db: Session, doc: HistoryDocument) -> HistoryDocumentOut:
        recognition_data: Optional[Dict[str, Any]] = None
        if doc.recognition_job_id:
            job = db.get(RecognitionJob, doc.recognition_job_id)
            if job:
                recognition_data = {
                    "job_id": job.id,
                    "status": job.status,
                    "provider_name": job.provider_name,
                    "model_name": job.model_name,
                    "is_experimental": job.is_experimental,
                    "is_inscription_detected": job.is_inscription_detected,
                    "image_source_type": job.image_source_type or "unknown",
                    "image_source_warnings": job.image_source_warnings or [],
                    "extracted_text": job.extracted_text,
                    "original_ocr_text": job.extracted_text,
                    "corrected_text": job.corrected_text,
                    "recognized_lines": job.recognized_lines or [],
                    "line_entries": job.line_entries or [],
                    "script_period_estimate": job.script_period_estimate,
                    "epigraphic_notes": job.epigraphic_notes,
                    "uncertain_segments": job.uncertain_segments or [],
                    "damaged_portions": job.damaged_portions or [],
                    "scholarly_reference": job.scholarly_reference,
                }

        translation_data: Optional[Dict[str, Any]] = None
        if doc.translation_id:
            tr = db.get(TranslationRecord, doc.translation_id)
            if tr:
                translation_data = {
                    "translation_id": tr.id,
                    "original_text": tr.original_text,
                    "modern_kannada": tr.modern_kannada,
                    "literal_translation": tr.literal_translation,
                    "interpretive_explanation": tr.interpretive_explanation,
                    "english_translation": tr.english_translation,
                    "word_by_word": tr.word_by_word or [],
                    "sentence_explanations": tr.sentence_explanations or [],
                    "uncertainty_notes": tr.uncertainty_notes or [],
                    "provider_name": tr.provider_name,
                    "is_experimental_ai": tr.is_experimental_ai,
                }

        image_info: Optional[Dict[str, Any]] = None
        if doc.image_id:
            img = db.get(UploadedImage, doc.image_id)
            if img and not img.is_deleted:
                image_info = {
                    "image_id": img.id,
                    "original_filename": img.original_filename,
                    "width": img.width,
                    "height": img.height,
                    "file_size_bytes": img.file_size_bytes,
                }

        return HistoryDocumentOut(
            id=doc.id,
            title=doc.title,
            image_id=doc.image_id,
            recognition_job_id=doc.recognition_job_id,
            translation_id=doc.translation_id,
            is_favourite=doc.is_favourite,
            notes=doc.notes,
            created_at=doc.created_at,
            updated_at=doc.updated_at,
            recognition=recognition_data,
            translation=translation_data,
            image_info=image_info,
        )

    def list_history(
        self,
        db: Session,
        favourites_only: bool = False,
        limit: int = 50,
    ) -> List[HistoryDocumentOut]:
        query = db.query(HistoryDocument)
        if favourites_only:
            query = query.filter(HistoryDocument.is_favourite.is_(True))
        docs = query.order_by(HistoryDocument.updated_at.desc()).limit(limit).all()
        return [self._serialize_history(db, d) for d in docs]

    def create_history(self, db: Session, payload: HistoryDocumentCreate) -> HistoryDocumentOut:
        doc = HistoryDocument(
            id=f"doc_{uuid.uuid4().hex[:16]}",
            title=payload.title.strip(),
            image_id=payload.image_id,
            recognition_job_id=payload.recognition_job_id,
            translation_id=payload.translation_id,
            is_favourite=payload.is_favourite,
            notes=payload.notes,
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)
        return self._serialize_history(db, doc)

    def toggle_favourite(self, db: Session, doc_id: str) -> HistoryDocumentOut:
        doc = db.get(HistoryDocument, doc_id)
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="History document not found.")
        doc.is_favourite = not doc.is_favourite
        doc.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(doc)
        return self._serialize_history(db, doc)

    def delete_history(self, db: Session, doc_id: str) -> bool:
        doc = db.get(HistoryDocument, doc_id)
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="History document not found.")
        db.delete(doc)
        db.commit()
        return True

    def clear_history(self, db: Session) -> int:
        count = db.query(HistoryDocument).delete()
        db.commit()
        return count

    def build_history_backup_payload(
        self,
        db: Session,
        client_records: Optional[List[Dict[str, Any]]] = None,
        favourite_inscription_ids: Optional[List[str]] = None,
        include_backend_records: bool = True,
    ) -> Dict[str, Any]:
        merged_records: List[Dict[str, Any]] = []
        seen_backend_ids = set()

        for rec in client_records or []:
            if not isinstance(rec, dict):
                continue
            sanitized = dict(rec)
            # Omit huge inline base64 strings from records.json metadata when image is packaged separately in ZIP
            b_id = sanitized.get("backendDocId") or sanitized.get("id")
            if isinstance(b_id, str):
                seen_backend_ids.add(b_id)
            merged_records.append(sanitized)

        if include_backend_records:
            for item in self.list_history(db, limit=200):
                if item.id in seen_backend_ids:
                    continue
                merged_records.append(item.model_dump(mode="json"))

        return {
            "platform": "Prachina Kannada (ಪ್ರಾಚೀನ ಕನ್ನಡ)",
            "backup_version": "2.0",
            "exported_at_utc": datetime.now(timezone.utc).isoformat(),
            "record_count": len(merged_records),
            "favourite_inscription_ids": list(favourite_inscription_ids or []),
            "records": merged_records,
        }

    def build_history_backup_json(
        self,
        db: Session,
        client_records: Optional[List[Dict[str, Any]]] = None,
        favourite_inscription_ids: Optional[List[str]] = None,
        include_backend_records: bool = True,
    ) -> str:
        payload = self.build_history_backup_payload(
            db=db,
            client_records=client_records,
            favourite_inscription_ids=favourite_inscription_ids,
            include_backend_records=include_backend_records,
        )
        return json.dumps(payload, ensure_ascii=False, indent=2, default=str)

    def build_history_backup_zip(
        self,
        db: Session,
        settings: Settings,
        client_records: Optional[List[Dict[str, Any]]] = None,
        favourite_inscription_ids: Optional[List[str]] = None,
        include_backend_records: bool = True,
    ) -> bytes:
        payload = self.build_history_backup_payload(
            db=db,
            client_records=client_records,
            favourite_inscription_ids=favourite_inscription_ids,
            include_backend_records=include_backend_records,
        )

        # Strip raw base64 data URLs in JSON metadata inside ZIP if we extract them as separate image files
        clean_records_for_json: List[Dict[str, Any]] = []
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
            for idx, rec in enumerate(payload["records"], start=1):
                rec_copy = dict(rec)
                title = str(rec_copy.get("fileName") or rec_copy.get("title") or f"record-{idx}")
                folder = f"records/{idx:02d}-{_safe_archive_slug(title, f'record-{idx}')}"

                recognition = rec_copy.get("recognition") or {}
                if not isinstance(recognition, dict):
                    recognition = {}
                translation = rec_copy.get("translation") or {}
                if not isinstance(translation, dict):
                    translation = {}

                original_ocr = str(
                    rec_copy.get("originalOcrText")
                    or recognition.get("originalOcrText")
                    or recognition.get("original_ocr_text")
                    or recognition.get("extracted_text")
                    or recognition.get("recognizedText")
                    or ""
                )
                corrected = str(
                    rec_copy.get("editedText")
                    or recognition.get("correctedText")
                    or recognition.get("corrected_text")
                    or rec_copy.get("notes")
                    or ""
                )
                scholarly_ref = (
                    rec_copy.get("scholarlyReference")
                    or recognition.get("scholarlyReference")
                    or recognition.get("scholarly_reference")
                )

                if original_ocr.strip():
                    zf.writestr(f"{folder}/01-original-ocr.txt", original_ocr.encode("utf-8"))
                if corrected.strip():
                    zf.writestr(f"{folder}/02-corrected-transcription.txt", corrected.encode("utf-8"))
                if isinstance(scholarly_ref, dict):
                    ref_body = str(
                        scholarly_ref.get("reference_text")
                        or scholarly_ref.get("referenceText")
                        or ""
                    )
                    if ref_body.strip():
                        ref_source = (
                            scholarly_ref.get("source_attribution")
                            or scholarly_ref.get("sourceAttribution")
                            or ""
                        )
                        ref_header = f"# {scholarly_ref.get('title', 'Scholarly Reference')}\n# Source: {ref_source}\n\n"
                        zf.writestr(
                            f"{folder}/03-scholarly-reference.txt",
                            (ref_header + ref_body).encode("utf-8"),
                        )

                export_req = ExportRequest(
                    title=title[:180],
                    original_text=(corrected or original_ocr or "No text recorded").strip(),
                    modern_kannada=str(translation.get("modernKannada") or translation.get("modern_kannada") or "") or None,
                    explanation_kannada=str(
                        translation.get("explanationKannada") or translation.get("interpretive_explanation") or ""
                    )
                    or None,
                    english_summary=str(
                        translation.get("englishSummary") or translation.get("english_translation") or ""
                    )
                    or None,
                    script_period_estimate=str(
                        recognition.get("scriptPeriodEstimate") or recognition.get("script_period_estimate") or ""
                    )
                    or None,
                    epigraphic_notes=str(
                        recognition.get("epigraphicNotes") or recognition.get("epigraphic_notes") or ""
                    )
                    or None,
                    damaged_portions=list(
                        recognition.get("damagedPortions") or recognition.get("damaged_portions") or []
                    ),
                    uncertain_segments=list(
                        recognition.get("uncertainSegments") or recognition.get("uncertain_segments") or []
                    ),
                )
                zf.writestr(f"{folder}/report.txt", self.build_txt_export(export_req, "combined").encode("utf-8"))

                # Package stored backend original image or data-URL image safely
                attached_image = False
                image_id = rec_copy.get("backendImageId") or rec_copy.get("image_id") or recognition.get("imageId")
                if isinstance(image_id, str) and image_id.strip():
                    img_row = db.get(UploadedImage, image_id.strip())
                    if img_row and not img_row.is_deleted:
                        img_path = get_upload_file_path(settings, img_row.file_identifier)
                        if img_path.exists() and img_path.is_file():
                            ext = img_path.suffix or ".jpg"
                            zf.write(img_path, arcname=f"{folder}/image{ext}")
                            attached_image = True

                data_url = str(rec_copy.get("imagePreviewDataUrl") or "")
                if not attached_image and data_url.startswith("data:image/"):
                    m = re.match(r"^data:image/(jpeg|jpg|png|webp);base64,(.+)$", data_url, flags=re.DOTALL)
                    if m:
                        ext = ".jpg" if m.group(1) in {"jpeg", "jpg"} else f".{m.group(1)}"
                        try:
                            raw_img = base64.b64decode(m.group(2), validate=True)
                            zf.writestr(f"{folder}/image{ext}", raw_img)
                            attached_image = True
                        except Exception:
                            pass

                if data_url.startswith("data:image/"):
                    rec_copy["imagePreviewDataUrl"] = f"{folder}/image" if attached_image else ""
                zf.writestr(
                    f"{folder}/metadata.json",
                    json.dumps(rec_copy, ensure_ascii=False, indent=2, default=str).encode("utf-8"),
                )
                clean_records_for_json.append(rec_copy)

            manifest = {
                "platform": payload["platform"],
                "backup_version": payload["backup_version"],
                "exported_at_utc": payload["exported_at_utc"],
                "record_count": len(clean_records_for_json),
                "favourite_inscription_ids": payload["favourite_inscription_ids"],
            }
            zf.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2).encode("utf-8"))
            zf.writestr(
                "records.json",
                json.dumps(clean_records_for_json, ensure_ascii=False, indent=2, default=str).encode("utf-8"),
            )

        return buf.getvalue()

    @staticmethod
    def build_txt_export(payload: ExportRequest, mode: str = "combined") -> str:
        original = normalize_kannada_text(payload.original_text)
        modern = normalize_kannada_text(payload.modern_kannada or "")
        explanation = normalize_kannada_text(payload.explanation_kannada or "")

        if mode == "recognized":
            return original
        if mode == "modern":
            return modern or original

        lines = [
            "============================================================",
            "PRACHINA KANNADA (ಪ್ರಾಚೀನ ಕನ್ನಡ) — EPIGRAPHIC REPORT",
            "============================================================",
            f"Document: {payload.title}",
            f"Generated (UTC): {datetime.now(timezone.utc).isoformat()}",
        ]
        if payload.script_period_estimate:
            lines.append(f"Estimated Script / Period: {payload.script_period_estimate}")
        if payload.confidence_note:
            lines.append(f"Assessment: {payload.confidence_note}")

        lines.extend(
            [
                "",
                "------------------------------------------------------------",
                "A. ANCIENT / TRANSCRIBED KANNADA TEXT (ಮೂಲ ಶಾಸನ ಪಠ್ಯ)",
                "------------------------------------------------------------",
                original,
                "",
            ]
        )

        if payload.damaged_portions:
            lines.append("Damaged / Unreadable Portions:")
            for item in payload.damaged_portions:
                lines.append(f"- {item}")
            lines.append("")

        if payload.uncertain_segments:
            lines.append("Uncertain Segments:")
            for seg in payload.uncertain_segments:
                lines.append(f"- {seg.get('text', '')}: {seg.get('reason', '')}")
            lines.append("")

        if modern:
            lines.extend(
                [
                    "------------------------------------------------------------",
                    "B. MODERN KANNADA TRANSLATION (ಆಧುನಿಕ ಕನ್ನಡ ಅನುವಾದ)",
                    "------------------------------------------------------------",
                    modern,
                    "",
                ]
            )

        if explanation:
            lines.extend(
                [
                    "------------------------------------------------------------",
                    "C. MODERN KANNADA EXPLANATION (ವಿವರಣೆ)",
                    "------------------------------------------------------------",
                    explanation,
                    "",
                ]
            )

        if payload.english_summary:
            lines.extend(
                [
                    "English Summary:",
                    payload.english_summary,
                    "",
                ]
            )

        if payload.word_by_word:
            lines.extend(
                [
                    "------------------------------------------------------------",
                    "WORD-BY-WORD GLOSSARY (ಪದಶಃ ಅರ್ಥ)",
                    "------------------------------------------------------------",
                ]
            )
            for w in payload.word_by_word:
                ancient = w.get("ancient", "")
                mod = w.get("modern_kannada") or w.get("modernKannada", "")
                mk = w.get("meaning_kannada") or w.get("meaningKannada", "")
                me = w.get("meaning_english") or w.get("meaningEnglish", "")
                lines.append(f"{ancient} -> {mod} | {mk} ({me})")
            lines.append("")

        if payload.uncertainty_notes:
            lines.append("Scholarly Uncertainty Notes:")
            for note in payload.uncertainty_notes:
                lines.append(f"- {note}")
            lines.append("")

        return "\n".join(lines)

    @staticmethod
    def build_json_export(payload: ExportRequest) -> str:
        data = {
            "platform": "Prachina Kannada (ಪ್ರಾಚೀನ ಕನ್ನಡ)",
            "generated_at_utc": datetime.now(timezone.utc).isoformat(),
            **payload.model_dump(),
        }
        return json.dumps(data, ensure_ascii=False, indent=2)
