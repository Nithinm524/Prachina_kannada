import re
import unicodedata
from typing import List


def normalize_kannada_text(text: str) -> str:
    """Normalize Kannada Unicode text (NFC) while preserving explicit uncertainty markers."""
    if not text:
        return ""
    normalized = unicodedata.normalize("NFC", text)
    # Normalize line endings and collapse excessive spaces within lines
    lines = []
    for raw_line in normalized.replace("\r\n", "\n").replace("\r", "\n").split("\n"):
        cleaned_line = re.sub(r"[ \t]+", " ", raw_line).strip()
        lines.append(cleaned_line)
    # Collapse >2 consecutive blank lines
    collapsed = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()
    return collapsed


def split_inscription_lines(text: str) -> List[str]:
    normalized = normalize_kannada_text(text)
    return [line for line in normalized.split("\n") if line.strip()]


def extract_uncertainty_markers(text: str) -> List[str]:
    markers = []
    for token in ("[ಅಸ್ಪಷ್ಟ]", "[ಭಗ್ನ]", "[unclear]", "[damaged]"):
        if token in text:
            markers.append(token)
    return markers


def is_meaningful_kannada_or_script(text: str) -> bool:
    stripped = normalize_kannada_text(text)
    if not stripped:
        return False
    # Check if there is at least one Kannada, Devanagari, or Latin letter/digit
    return bool(re.search(r"[\u0C80-\u0CFFA-Za-z0-9]", stripped))
