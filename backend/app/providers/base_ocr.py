from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional


@dataclass
class OcrProviderResult:
    status: str  # completed | model_not_configured | failed
    provider_name: str
    model_name: Optional[str] = None
    is_experimental: bool = False
    is_inscription_detected: bool = False
    image_source_type: str = "unknown"
    image_source_reason: str = ""
    image_source_warnings: List[str] = field(default_factory=list)
    extracted_text: str = ""
    recognized_lines: List[str] = field(default_factory=list)
    line_entries: List[Dict[str, Any]] = field(default_factory=list)
    uncertain_segments: List[Dict[str, Any]] = field(default_factory=list)
    damaged_portions: List[str] = field(default_factory=list)
    confidence_info: Optional[Dict[str, Any]] = None
    script_period_estimate: str = "Undetermined"
    epigraphic_notes: str = ""
    error_message: Optional[str] = None
    metadata: Dict[str, Any] = field(default_factory=dict)


class BaseOcrProvider(ABC):
    """Abstract interface for Ancient Kannada inscription OCR providers."""

    provider_name: str = "base"

    @abstractmethod
    def is_configured(self) -> bool:
        """Return True only when required model weights or credentials are available."""

    @abstractmethod
    def recognize(
        self,
        image_path: Path,
        mime_type: str,
        period_hint: Optional[str] = None,
    ) -> OcrProviderResult:
        """Execute recognition on a preprocessed inscription image."""
