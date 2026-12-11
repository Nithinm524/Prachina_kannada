from typing import Any, Dict, List, Optional
from app.config import Settings
from app.providers.gemini_provider import GeminiClientProvider, GeminiExecutionError
from app.utils.text_processing import extract_uncertainty_markers, normalize_kannada_text


class InterpretationService:
    """Interprets Ancient Kannada texts via configurable Gemini AI without fabricating historical facts."""

    def __init__(self, settings: Settings, gemini_provider: Optional[GeminiClientProvider] = None) -> None:
        self.settings = settings
        self.gemini = gemini_provider or GeminiClientProvider(settings)

    def interpret_and_translate(
        self,
        ancient_text: str,
        historical_context: Optional[str] = None,
        target_language: str = "kn",
        translation_mode: str = "balanced",
    ) -> Dict[str, Any]:
        cleaned_text = normalize_kannada_text(ancient_text)
        raw_result = self.gemini.translate_ancient_kannada(
            ancient_text=cleaned_text,
            historical_context=historical_context,
            target_language=target_language,
            translation_mode=translation_mode,
        )

        uncertainty_notes: List[str] = []
        raw_notes = raw_result.get("uncertainty_notes")
        if isinstance(raw_notes, list):
            uncertainty_notes = [str(n).strip() for n in raw_notes if str(n).strip()]

        markers = extract_uncertainty_markers(cleaned_text)
        if markers and not any("ಅಸ್ಪಷ್ಟ" in n or "ಭಗ್ನ" in n or "unclear" in n.lower() for n in uncertainty_notes):
            uncertainty_notes.append(
                f"Input contains explicit uncertainty/damage markers ({', '.join(markers)}); those segments are preserved without speculation."
            )

        word_by_word = []
        for item in raw_result.get("word_by_word") or []:
            if isinstance(item, dict) and item.get("ancient"):
                word_by_word.append(
                    {
                        "ancient": normalize_kannada_text(str(item.get("ancient", ""))),
                        "modern_kannada": normalize_kannada_text(str(item.get("modern_kannada", ""))),
                        "meaning_kannada": normalize_kannada_text(str(item.get("meaning_kannada", ""))),
                        "meaning_english": str(item.get("meaning_english", "")).strip(),
                        "uncertain": bool(item.get("uncertain", False)),
                    }
                )

        sentence_explanations = []
        for item in raw_result.get("sentence_explanations") or []:
            if isinstance(item, dict) and item.get("ancient_line"):
                sentence_explanations.append(
                    {
                        "ancient_line": normalize_kannada_text(str(item.get("ancient_line", ""))),
                        "modern_kannada": normalize_kannada_text(str(item.get("modern_kannada", ""))),
                        "explanation_kannada": normalize_kannada_text(str(item.get("explanation_kannada", ""))),
                        "explanation_english": str(item.get("explanation_english", "")).strip(),
                    }
                )

        historical_vocab = []
        for item in raw_result.get("historical_vocabulary") or []:
            if isinstance(item, dict):
                historical_vocab.append(item)

        modern_kannada = normalize_kannada_text(str(raw_result.get("modern_kannada", "")))
        if not modern_kannada or modern_kannada == cleaned_text:
            raise GeminiExecutionError(
                "Gemini did not return a distinct Modern Kannada translation. No translation was fabricated."
            )

        literal_translation = normalize_kannada_text(str(raw_result.get("literal_translation", "")))
        interpretive_explanation = normalize_kannada_text(str(raw_result.get("interpretive_explanation", "")))
        english_translation = str(raw_result.get("english_translation", "")).strip()
        model_name = str(raw_result.get("_model_name") or self.settings.gemini_model or "gemini")

        return {
            "modern_kannada": modern_kannada,
            "literal_translation": literal_translation,
            "interpretive_explanation": interpretive_explanation,
            "english_translation": english_translation,
            "word_by_word": word_by_word,
            "sentence_explanations": sentence_explanations,
            "historical_vocabulary": historical_vocab,
            "uncertainty_notes": uncertainty_notes,
            "provider_name": "gemini",
            "ai_interpretation": {
                "disclaimer": "AI-generated translation; verify historical readings against published epigraphic editions.",
                "translation_mode": translation_mode,
                "target_language": target_language,
                "model": model_name,
            },
        }
