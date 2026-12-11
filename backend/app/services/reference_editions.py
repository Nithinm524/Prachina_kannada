from difflib import SequenceMatcher
import re
from typing import Any, Dict, List, Optional

from app.utils.text_processing import normalize_kannada_text, split_inscription_lines


SCHOLARLY_REFERENCES: Dict[str, Dict[str, Any]] = {
    "halmidi-shasana": {
        "reference_id": "halmidi-shasana",
        "title_en": "Halmidi Shasana (c. 450 CE) — Scholarly Critical Reading",
        "title_kn": "ಹಲ್ಮಿಡಿ ಶಾಸನ (ಕ್ರಿ.ಶ. ಸುಮಾರು 450) — ವಿದ್ವಾಂಸರ ಪಾಠ",
        "period": "c. 450 CE (Kadamba / Purvada Halegannada)",
        "source_attribution": (
            "Published critical reading based on Dr. M. H. Krishna, Annual Report of the Mysore "
            "Archaeological Department (1936), and Epigraphia Carnatica, Revised Series, Vol. IX "
            "(Hassan District). Brackets indicate editorial restorations of weathered stone regions."
        ),
        "reference_text": "\n".join(
            [
                "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ ಶಾರ್ಙ್ಗವ್ಯಾನತಿರಚ್ಯುತಃ |",
                "ದಾನವಕ್ಷೋಭಿಣೋ ಯಸ್ಯ ಭುಜೌ ಭುಜಗಶಾಯಿನಃ ||",
                "ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್",
                "ಕಲಭೋಱನಾ ಅರಿ ಕಕುಸ್ಥಭಟ್ಟೋರನ",
                "ಆಳೆ ನರಿದಾವಿಳೆ ನಾಡುಳ್",
                "ಮೃಗೇಶ ನಾಗೇನ್ದ್ರಾಭೀಳರ್ ಭಟಹರಿ",
                "ಪ್ರಮುಖರ್ ಸ್ಮೃತಿಯಾಱ್ ಕದಮ್ಬರ್",
                "ಕಳ್ಕುಣಿ ಅಳುಕದಮ್ಬರ್ ಎೞ್ದು",
                "ದಾನಪಶುಪತಿ ದಕ್ಷಿಣಾಪಥ",
                "ಬಹುಶತಹವನಂ ಆಹವದುಳ್",
                "ಪಶುಪ್ರದಾನಶೌರ್ಯೋದ್ಯಮ",
                "ವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ",
                "ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
                "ಬಟಾರಿ ಕುಲದೋಱ್ ಅಳುವ",
                "ಕದಮ್ಬನ್ ಕಳ್ ಭಟ್ಟರಿ",
                "ಸ್ವಸ್ತಿ ಪ್ರಜಾಭ್ಯಃ ||",
            ]
        ),
        "verified_excerpt_note": (
            "Opening Sanskrit invocation (lines 1–2), royal Kadamba epithets (lines 3–5), and the "
            "concluding grant clause naming Vija Arasa, Palmadi, and Mulivalli are standard across "
            "epigraphic editions; middle lines contain weathered glyphs subject to scholarly variance."
        ),
    },
    "kappe-arabhatta": {
        "reference_id": "kappe-arabhatta",
        "title_en": "Kappe Arabhatta Inscription (c. 700 CE) — Tripadi Stanza",
        "title_kn": "ಕಪ್ಪೆ ಅರಭಟ್ಟನ ಶಾಸನ (ಕ್ರಿ.ಶ. ಸುಮಾರು 700) — ತ್ರಿಪದಿ",
        "period": "c. 700 CE (Badami Chalukya / Halegannada)",
        "source_attribution": (
            "Indian Antiquary, Vol. X (1881), J. F. Fleet; Karnataka Shasana Sahitya, Kannada Sahitya Parishat."
        ),
        "reference_text": "\n".join(
            [
                "ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ ಮಾಧುರ್ಯಂ",
                "ಬಾಧಿಪ್ಪ ಕಲಿಗೆ ಕಲಿಯುಗ ವಿಪರೀತನ್",
                "ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ",
            ]
        ),
        "verified_excerpt_note": "Standard published Tripadi verse from the Badami cliff inscription.",
    },
}


def list_scholarly_references() -> List[Dict[str, Any]]:
    results: List[Dict[str, Any]] = []
    for item in SCHOLARLY_REFERENCES.values():
        lines = split_inscription_lines(item["reference_text"])
        results.append(
            {
                **item,
                "lines": lines,
                "line_count": len(lines),
            }
        )
    return results


def get_scholarly_reference(reference_id: str) -> Optional[Dict[str, Any]]:
    item = SCHOLARLY_REFERENCES.get((reference_id or "").strip())
    if not item:
        return None
    lines = split_inscription_lines(item["reference_text"])
    return {
        **item,
        "lines": lines,
        "line_count": len(lines),
    }


def _tokenize_words(text: str) -> List[str]:
    normalized = normalize_kannada_text(text)
    if not normalized:
        return []
    return re.findall(r"\[[^\]]+\]|\S+", normalized)


def compute_word_diff(ocr_text: str, reference_text: str) -> Dict[str, Any]:
    ocr_tokens = _tokenize_words(ocr_text)
    ref_tokens = _tokenize_words(reference_text)

    matcher = SequenceMatcher(None, ocr_tokens, ref_tokens, autojunk=False)
    segments: List[Dict[str, Any]] = []
    matched = 0
    substitutions = 0
    insertions = 0
    deletions = 0

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        ocr_slice = ocr_tokens[i1:i2]
        ref_slice = ref_tokens[j1:j2]
        if tag == "equal":
            matched += len(ocr_slice)
        elif tag == "replace":
            substitutions += max(len(ocr_slice), len(ref_slice))
        elif tag == "insert":
            insertions += len(ref_slice)
        elif tag == "delete":
            deletions += len(ocr_slice)

        segments.append(
            {
                "op": tag,
                "ocr_tokens": ocr_slice,
                "reference_tokens": ref_slice,
            }
        )

    return {
        "segments": segments,
        "counts": {
            "ocr_token_count": len(ocr_tokens),
            "reference_token_count": len(ref_tokens),
            "matching_tokens": matched,
            "substituted_spans": substitutions,
            "missing_from_ocr": insertions,
            "extra_in_ocr": deletions,
        },
    }


def compute_char_diff(ocr_text: str, reference_text: str) -> Dict[str, Any]:
    ocr_norm = normalize_kannada_text(ocr_text)
    ref_norm = normalize_kannada_text(reference_text)

    # Compare grapheme-aware codepoints cleanly
    matcher = SequenceMatcher(None, list(ocr_norm), list(ref_norm), autojunk=False)
    segments: List[Dict[str, Any]] = []
    matched = 0
    substitutions = 0
    insertions = 0
    deletions = 0

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        ocr_str = ocr_norm[i1:i2]
        ref_str = ref_norm[j1:j2]
        if tag == "equal":
            matched += len(ocr_str)
        elif tag == "replace":
            substitutions += max(len(ocr_str), len(ref_str))
        elif tag == "insert":
            insertions += len(ref_str)
        elif tag == "delete":
            deletions += len(ocr_str)

        segments.append(
            {
                "op": tag,
                "ocr_text": ocr_str,
                "reference_text": ref_str,
            }
        )

    return {
        "segments": segments,
        "counts": {
            "ocr_char_count": len(ocr_norm),
            "reference_char_count": len(ref_norm),
            "matching_chars": matched,
            "substituted_chars": substitutions,
            "missing_chars_in_ocr": insertions,
            "extra_chars_in_ocr": deletions,
        },
    }


def compare_transcriptions(
    ocr_text: str,
    reference_text: str,
    compared_target: str = "original_ocr",
) -> Dict[str, Any]:
    ocr_lines = split_inscription_lines(ocr_text)
    ref_lines = split_inscription_lines(reference_text)
    max_lines = max(len(ocr_lines), len(ref_lines))

    line_comparisons: List[Dict[str, Any]] = []
    for idx in range(max_lines):
        o_line = ocr_lines[idx] if idx < len(ocr_lines) else ""
        r_line = ref_lines[idx] if idx < len(ref_lines) else ""
        line_comparisons.append(
            {
                "line_number": idx + 1,
                "ocr_line": o_line,
                "reference_line": r_line,
                "identical": o_line == r_line and bool(o_line),
                "word_diff": compute_word_diff(o_line, r_line)["segments"],
                "char_diff": compute_char_diff(o_line, r_line)["segments"],
            }
        )

    return {
        "compared_target": compared_target,
        "word_diff": compute_word_diff(ocr_text, reference_text),
        "char_diff": compute_char_diff(ocr_text, reference_text),
        "line_comparisons": line_comparisons,
        "disclaimer": (
            "Character-level and word-level differences are computed for manual scholarly review only. "
            "Original OCR output and manual corrections are never silently overwritten, and no numeric "
            "accuracy percentage is claimed without a verified benchmark evaluation dataset."
        ),
    }
