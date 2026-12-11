import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlignLeft,
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  GitCompare,
  Info,
  Languages,
  ListOrdered,
  Loader2,
  RotateCcw,
  Save,
} from 'lucide-react';
import type {
  Language,
  RecognitionResult,
  ScholarlyReferenceInfo,
  TranscriptionComparison,
  TranslationResult,
} from '../types/inscription';
import { getCopy } from '../data/translations';
import {
  compareWithReferenceApi,
  fetchScholarlyReferencesApi,
} from '../services/apiClient';
import { compareTranscriptionsClient } from '../utils/transcriptionDiff';
import { downloadTextFile } from '../services/exportService';
import { SpeakSnippetButton, SpeechCadenceToggle } from './common/SpeakSnippetButton';
import {
  CinematicReveal,
  GoldRuleDraw,
  HERITAGE_EASE,
  MUSEUM_SPRING,
} from './motion/HeritageMotion';

interface RecognitionResultsProps {
  recognition: RecognitionResult;
  editedText: string;
  onEditedTextChange: (nextText: string) => void;
  onSaveCorrection?: () => void;
  isSavingCorrection?: boolean;
  onRetranslate: () => void;
  isTranslating: boolean;
  hasTranslation?: boolean;
  translation?: TranslationResult | null;
  fileName?: string;
  onReferenceCompared?: (ref: ScholarlyReferenceInfo) => void;
  language: Language;
  onNotify?: (text: string, type?: 'success' | 'info' | 'error') => void;
}

function renderUncertaintyMarkers(text: string) {
  return text.split(/(\[(?:ಅಸ್ಪಷ್ಟ|ಭಗ್ನ)(?::[^\]]+)?\])/g).map((part, index) =>
    /^\[(?:ಅಸ್ಪಷ್ಟ|ಭಗ್ನ)(?::[^\]]+)?\]$/.test(part) ? (
      <mark
        key={`${part}-${index}`}
        className="rounded bg-amber-200 px-1 text-[#713B36] underline decoration-dotted underline-offset-2"
        title="Uncertain or damaged characters; verify against the image"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

const FALLBACK_HALMIDI_REF: ScholarlyReferenceInfo = {
  referenceId: 'halmidi-shasana',
  title: 'Halmidi Shasana (c. 450 CE) — Scholarly Critical Reading',
  titleKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ (ಕ್ರಿ.ಶ. ಸುಮಾರು 450) — ವಿದ್ವಾಂಸರ ಪಾಠ',
  period: 'c. 450 CE (Kadamba / Purvada Halegannada)',
  sourceAttribution:
    'Published critical reading based on Dr. M. H. Krishna, Mysore Archaeological Report (1936), and Epigraphia Carnatica Vol. IX.',
  referenceText: [
    'ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ ಶಾರ್ಙ್ಗವ್ಯಾನತಿರಚ್ಯುತಃ |',
    'ದಾನವಕ್ಷೋಭಿಣೋ ಯಸ್ಯ ಭುಜೌ ಭುಜಗಶಾಯಿನಃ ||',
    'ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್',
    'ಕಲಭೋಱನಾ ಅರಿ ಕಕುಸ್ಥಭಟ್ಟೋರನ',
    'ಆಳೆ ನರಿದಾವಿಳೆ ನಾಡುಳ್',
    'ಮೃಗೇಶ ನಾಗೇನ್ದ್ರಾಭೀಳರ್ ಭಟಹರಿ',
    'ಪ್ರಮುಖರ್ ಸ್ಮೃತಿಯಾಱ್ ಕದಮ್ಬರ್',
    'ಕಳ್ಕುಣಿ ಅಳುಕದಮ್ಬರ್ ಎೞ್ದು',
    'ದಾನಪಶುಪತಿ ದಕ್ಷಿಣಾಪಥ',
    'ಬಹುಶತಹವನಂ ಆಹವದುಳ್',
    'ಪಶುಪ್ರದಾನಶೌರ್ಯೋದ್ಯಮ',
    'ವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ',
    'ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್',
    'ಬಟಾರಿ ಕುಲದೋಱ್ ಅಳುವ',
    'ಕದಮ್ಬನ್ ಕಳ್ ಭಟ್ಟರಿ',
    'ಸ್ವಸ್ತಿ ಪ್ರಜಾಭ್ಯಃ ||',
  ].join('\n'),
};

export function RecognitionResults({
  recognition,
  editedText,
  onEditedTextChange,
  onSaveCorrection,
  isSavingCorrection = false,
  onRetranslate,
  isTranslating,
  hasTranslation = false,
  translation,
  fileName = 'inscription.jpg',
  onReferenceCompared,
  language,
  onNotify,
}: RecognitionResultsProps) {
  const copy = getCopy(language);
  const [originalViewMode, setOriginalViewMode] = useState<'lines' | 'block'>('lines');
  const [showReferencePanel, setShowReferencePanel] = useState<boolean>(false);
  const [references, setReferences] = useState<ScholarlyReferenceInfo[]>([FALLBACK_HALMIDI_REF]);
  const [selectedRefId, setSelectedRefId] = useState<string>(
    recognition.scholarlyReference?.referenceId || 'halmidi-shasana'
  );
  const [customRefTitle, setCustomRefTitle] = useState<string>('Custom Scholarly Edition');
  const [customRefText, setCustomRefText] = useState<string>('');
  const [compareTarget, setCompareTarget] = useState<'original_ocr' | 'corrected'>('original_ocr');
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<TranscriptionComparison | null>(null);
  const [activeDiffTab, setActiveDiffTab] = useState<'word' | 'char' | 'lines'>('word');
  const [copied, setCopied] = useState(false);
  const [showEnglishSummary, setShowEnglishSummary] = useState(true);
  const [showSentenceBreakdown, setShowSentenceBreakdown] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchScholarlyReferencesApi()
      .then((items) => {
        if (mounted && items.length > 0) {
          setReferences(items);
        }
      })
      .catch(() => {
        // Keep built-in fallback references
      });
    return () => {
      mounted = false;
    };
  }, []);

  const isModelMissing = recognition.status === 'model_not_configured';
  const isFailed = recognition.status === 'failed';

  const originalOcrText =
    recognition.originalOcrText ??
    (isModelMissing ? '' : recognition.recognizedText || '');

  const lineEntries =
    recognition.lineEntries && recognition.lineEntries.length > 0
      ? recognition.lineEntries
      : originalOcrText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .map((text, idx) => ({
            lineNumber: idx + 1,
            text,
            uncertainCharacters: [],
            damaged: false,
            notes: '',
          }));

  const hasAnyManualEdits = editedText.trim() !== originalOcrText.trim();

  const baseFileName = (fileName || 'inscription').replace(/\.[^/.]+$/, '') || 'inscription';

  const handleDownloadOriginal = () => {
    if (!originalOcrText.trim()) return;
    const fname = `${baseFileName}-original-ocr.txt`;
    downloadTextFile(fname, originalOcrText);
    onNotify?.(
      language === 'kn' ? 'ಮೂಲ OCR ಪಠ್ಯ ಡೌನ್‌ಲೋಡ್ ಆಯಿತು.' : 'Downloaded original OCR text (.txt).',
      'success'
    );
  };

  const handleDownloadModern = () => {
    if (!translation?.modernKannada) return;
    const fname = `${baseFileName}-modern-kannada.txt`;
    downloadTextFile(fname, translation.modernKannada);
    onNotify?.(
      language === 'kn' ? 'ಆಧುನಿಕ ಕನ್ನಡ ಅನುವಾದ ಡೌನ್‌ಲೋಡ್ ಆಯಿತು.' : 'Downloaded modern Kannada translation (.txt).',
      'success'
    );
  };

  const handleCopyAll = async () => {
    let combined = `ORIGINAL OCR OUTPUT:\n${originalOcrText}\n\nCORRECTED ANCIENT KANNADA:\n${editedText}`;
    if (translation?.modernKannada) {
      combined += `\n\nMODERN KANNADA TRANSLATION:\n${translation.modernKannada}`;
      if (translation.explanationKannada) {
        combined += `\n\nEXPLANATION:\n${translation.explanationKannada}`;
      }
    }
    try {
      await navigator.clipboard.writeText(combined);
      setCopied(true);
      onNotify?.(
        language === 'kn' ? 'ಪಠ್ಯವನ್ನು ನಕಲಿಸಲಾಗಿದೆ.' : 'Copied transcription and translation to clipboard.',
        'success'
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Unable to access clipboard.', 'error');
    }
  };

  const activeReference: ScholarlyReferenceInfo | null =
    selectedRefId === 'custom'
      ? customRefText.trim()
        ? {
            referenceId: 'custom',
            title: customRefTitle.trim() || 'Custom Scholarly Reference',
            sourceAttribution: 'User-provided scholarly reference for manual review.',
            referenceText: customRefText,
            comparedTarget: compareTarget,
          }
        : null
      : references.find((r) => r.referenceId === selectedRefId) || references[0] || null;

  const handleRunComparison = async () => {
    setCompareError(null);
    if (selectedRefId === 'custom' && !customRefText.trim()) {
      setCompareError(
        language === 'kn'
          ? 'ದಯವಿಟ್ಟು ಹೋಲಿಕೆಗಾಗಿ ಆಧಾರ ಶಾಸನ ಪಠ್ಯವನ್ನು ನಮೂದಿಸಿ.'
          : 'Enter a custom scholarly reference text before running comparison.'
      );
      return;
    }

    const targetText = compareTarget === 'corrected' ? editedText : originalOcrText;

    if (recognition.jobId) {
      setIsComparing(true);
      try {
        const res = await compareWithReferenceApi(recognition.jobId, {
          referenceId: selectedRefId === 'custom' ? 'custom' : selectedRefId,
          customReferenceText: selectedRefId === 'custom' ? customRefText : undefined,
          customReferenceTitle: selectedRefId === 'custom' ? customRefTitle : undefined,
          compareTarget,
        });
        setComparison(res.comparison);
        onReferenceCompared?.(res.scholarlyReference);
        return;
      } catch (err) {
        if (activeReference) {
          const localCmp = compareTranscriptionsClient(
            targetText,
            activeReference.referenceText,
            compareTarget
          );
          setComparison(localCmp);
          onReferenceCompared?.({ ...activeReference, comparedTarget: compareTarget });
          return;
        }
        setCompareError(err instanceof Error ? err.message : 'Comparison failed.');
      } finally {
        setIsComparing(false);
      }
    } else if (activeReference) {
      const localCmp = compareTranscriptionsClient(
        targetText,
        activeReference.referenceText,
        compareTarget
      );
      setComparison(localCmp);
      onReferenceCompared?.({ ...activeReference, comparedTarget: compareTarget });
    }
  };

  const isIdenticalTranslation =
    Boolean(translation?.modernKannada?.trim()) &&
    translation!.modernKannada.trim() === (editedText.trim() || originalOcrText.trim());

  return (
    <div className="space-y-8 text-[#292821]">
      {/* Top Status Notices (Only genuine failures or missing model, no cosmetic warnings) */}
      {isFailed && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-xl border border-[#A95636]/55 bg-[#A95636]/10 text-sm text-[#713B36]"
        >
          <AlertCircle className="w-5 h-5 mt-0.5 shrink-0 text-[#A95636]" />
          <div className="space-y-1">
            <p className="font-bold">
              {language === 'kn' ? 'ಗುರುತಿಸುವಿಕೆ ವಿಫಲವಾಗಿದೆ' : 'Recognition Failed'}
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-[#594638]">
              {recognition.errorMessage ||
                'Recognition could not complete. You can enter or paste Kannada text manually below to translate.'}
            </p>
          </div>
        </div>
      )}

      {isModelMissing && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-[#C49A45]/60 bg-[#EFE3CD] text-sm text-[#292821]">
          <Info className="w-5 h-5 mt-0.5 shrink-0 text-[#A95636]" />
          <div className="space-y-1">
            <p className="font-bold text-[#713B36]">
              {language === 'kn'
                ? 'Gemini ಗುರುತಿಸುವಿಕೆ ಕಾನ್ಫಿಗರ್ ಆಗಿಲ್ಲ'
                : 'Gemini Recognition Not Configured'}
            </p>
            <p className="text-xs sm:text-sm text-[#594638] leading-relaxed">
              {language === 'kn'
                ? 'ಸರ್ವರ್‌ನಲ್ಲಿ GEMINI_API_KEY ಹೊಂದಿಸಿ ಅಥವಾ ಕೆಳಗೆ ಕನ್ನಡ ಪಠ್ಯವನ್ನು ನಮೂದಿಸಿ.'
                : 'Configure GEMINI_API_KEY on the backend, or enter/paste Kannada text below to translate.'}
            </p>
          </div>
        </div>
      )}

      {!isModelMissing && !isFailed && !recognition.isInscriptionDetected && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-[#A95636]/50 bg-[#A95636]/10 text-sm text-[#713B36]">
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0 text-[#A95636]" />
          <p className="font-medium">{copy.results.noInscriptionWarning}</p>
        </div>
      )}

      {/* =========================================================================
          SECTION 1: ORIGINAL OCR OUTPUT
          ========================================================================= */}
      <CinematicReveal
        variant="rise"
        className="rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <p className="text-xs text-[#594638]">
          Uncertainty markers are highlighted; verify them against the uploaded image before using the reading.
        </p>
        {/* Section Heading & View Controls in Top-Right Corner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C49A45]/30 pb-4">
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold tracking-wider uppercase text-[#713B36]">
              ORIGINAL OCR OUTPUT
            </h3>
            <GoldRuleDraw className="h-0.5 w-14 mt-1 rounded-full bg-[#C49A45]" />
            <p className="text-xs text-[#594638] mt-1">
              Original recognized historical Kannada transcription.
            </p>
          </div>

          {/* View Controls neatly placed in the top-right corner */}
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            <SpeakSnippetButton
              snippetId={`ocr-${baseFileName}-original`}
              text={originalOcrText}
              language={language}
              labelEn="Listen Original"
              labelKn="ಮೂಲ ಕೇಳಿ"
              tone="terracotta"
            />
            <div className="flex w-full items-center p-1 rounded-lg border border-[#C49A45]/45 bg-[#E8D7B8] sm:w-auto">
              <button
                type="button"
                onClick={() => setOriginalViewMode('lines')}
                className={`relative inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-xs font-bold transition-colors text-center ${
                  originalViewMode === 'lines'
                    ? 'text-[#F8F3E8]'
                    : 'text-[#594638] hover:text-[#292821]'
                }`}
              >
                {originalViewMode === 'lines' && (
                  <motion.span
                    layoutId="ocr-view-pill"
                    transition={MUSEUM_SPRING}
                    className="absolute inset-0 rounded-md bg-[#713B36] shadow-xs"
                  />
                )}
                <ListOrdered className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Line-by-Line View</span>
              </button>
              <button
                type="button"
                onClick={() => setOriginalViewMode('block')}
                className={`relative inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-xs font-bold transition-colors text-center ${
                  originalViewMode === 'block'
                    ? 'text-[#F8F3E8]'
                    : 'text-[#594638] hover:text-[#292821]'
                }`}
              >
                {originalViewMode === 'block' && (
                  <motion.span
                    layoutId="ocr-view-pill"
                    transition={MUSEUM_SPRING}
                    className="absolute inset-0 rounded-md bg-[#713B36] shadow-xs"
                  />
                )}
                <AlignLeft className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Text Block View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Transcription Display */}
        <AnimatePresence mode="wait">
          {originalViewMode === 'lines' && lineEntries.length > 0 ? (
            <motion.div
              key="lines-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: HERITAGE_EASE }}
              className="rounded-xl border border-[#C49A45]/35 bg-[#F8F3E8] overflow-hidden"
            >
              <div className="divide-y divide-[#C49A45]/20">
                {lineEntries.map((line) => (
                  <div
                    key={line.lineNumber}
                    className="flex items-start gap-4 sm:gap-6 px-4 py-3.5 sm:px-6 sm:py-4 hover:bg-[#EFE3CD]/50 transition-colors"
                  >
                    {/* Distinct Column for Line Number */}
                    <div className="w-10 sm:w-12 text-right shrink-0 pt-0.5 select-none">
                      <span className="font-mono text-xs sm:text-sm font-bold text-[#A95636]">
                        {String(line.lineNumber).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Clean Kannada Text Container */}
                    <div className="flex-1 min-w-0">
                      <p className="font-kannada text-base sm:text-lg leading-relaxed text-[#292821] break-words">
                        {renderUncertaintyMarkers(line.text)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="block-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: HERITAGE_EASE }}
              className="rounded-xl border border-[#C49A45]/35 bg-[#F8F3E8] p-5 sm:p-6"
            >
              <p className="font-kannada text-base sm:text-lg leading-loose text-[#292821] whitespace-pre-wrap break-words">
                {originalOcrText
                  ? renderUncertaintyMarkers(originalOcrText)
                  : language === 'kn'
                    ? '[ಯಾವುದೇ ಪಠ್ಯ ಗುರುತಿಸಲಾಗಿಲ್ಲ]'
                    : '[No recognized text]'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CinematicReveal>

      {(recognition.confidenceNote ||
        recognition.uncertainSegments.length > 0 ||
        recognition.damagedPortions.length > 0 ||
        recognition.epigraphicNotes ||
        recognition.imageSourceWarnings?.length) && (
        <section
          aria-label="Recognition confidence and uncertainty"
          className="rounded-xl border border-amber-700/25 bg-amber-50/75 p-4 sm:p-5 space-y-3"
        >
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#713B36]">
            Reading notes and uncertainty
          </h4>
          {recognition.confidenceNote && (
            <p className="text-sm leading-relaxed text-[#594638]">
              {recognition.confidenceNote}
            </p>
          )}
          {recognition.uncertainSegments.length > 0 && (
            <ul className="space-y-1 text-sm text-[#594638]">
              {recognition.uncertainSegments.map((segment, index) => (
                <li key={`${segment.text}-${segment.line ?? index}`}>
                  <span className="font-semibold">{segment.text}</span>
                  {segment.line ? ` · line ${segment.line}` : ''}: {segment.reason}
                </li>
              ))}
            </ul>
          )}
          {recognition.damagedPortions.length > 0 && (
            <p className="text-sm leading-relaxed text-[#594638]">
              Damaged areas: {recognition.damagedPortions.join('; ')}
            </p>
          )}
          {recognition.epigraphicNotes && (
            <p className="text-sm leading-relaxed text-[#594638]">
              {recognition.epigraphicNotes}
            </p>
          )}
          {recognition.imageSourceWarnings?.map((warning) => (
            <p key={warning} className="text-xs leading-relaxed text-[#713B36]">
              {warning}
            </p>
          ))}
        </section>
      )}

      {/* =========================================================================
          SECTION 2: CORRECTED ANCIENT KANNADA TEXT
          ========================================================================= */}
      <CinematicReveal
        variant="slide-left"
        delay={0.04}
        className="rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-5 sm:p-6 space-y-3 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C49A45]/30 pb-3">
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold tracking-wider uppercase text-[#713B36]">
              CORRECTED ANCIENT KANNADA TEXT
            </h3>
            <p className="text-xs text-[#594638] mt-0.5">
              Review and edit historical Kannada transcription before translation. Stored separately from Original OCR.
            </p>
          </div>

          {hasAnyManualEdits && (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#496B50] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Modified</span>
              </span>
              <button
                type="button"
                onClick={() => onEditedTextChange(originalOcrText)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#A95636] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        <textarea
          id="recognized-kannada-editor"
          rows={6}
          value={editedText}
          placeholder={
            language === 'kn'
              ? 'ಪ್ರಾಚೀನ ಕನ್ನಡ ಶಾಸನದ ಪಠ್ಯವನ್ನು ಇಲ್ಲಿ ತಿದ್ದುಪಡಿ ಮಾಡಿ...'
              : 'Review or refine ancient Kannada transcription here...'
          }
          onChange={(e) => onEditedTextChange(e.target.value)}
          className="heritage-input-focus w-full font-kannada text-lg sm:text-xl leading-loose p-4 sm:p-5 rounded-xl border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] transition-all resize-y"
        />
      </CinematicReveal>

      {/* =========================================================================
          SECTION 3: MODERN KANNADA TRANSLATION
          ========================================================================= */}
      <CinematicReveal
        variant="scale-depth"
        delay={0.05}
        className="rounded-2xl border-2 border-[#496B50]/35 bg-[#EFE3CD]/90 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#496B50]/20 pb-3">
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold tracking-wider uppercase text-[#496B50]">
              MODERN KANNADA TRANSLATION
            </h3>
            <p className="text-xs text-[#594638] mt-0.5">
              Scholarly interpretation in contemporary Kannada (ಆಧುನಿಕ ಕನ್ನಡ).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {translation?.modernKannada && <SpeechCadenceToggle language={language} />}

            {(isIdenticalTranslation || !translation) && !isTranslating && editedText.trim() && (
              <button
                type="button"
                onClick={onRetranslate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'kn' ? 'ಮರುಪ್ರಯತ್ನಿಸಿ' : 'Retry Translation'}</span>
              </button>
            )}
          </div>
        </div>

        {isTranslating ? (
          <div className="flex items-center gap-3 p-5 rounded-xl bg-[#496B50]/10 border border-[#496B50]/30 text-sm text-[#496B50]">
            <Loader2 className="w-5 h-5 animate-spin shrink-0 text-[#496B50]" />
            <span className="font-semibold">
              {language === 'kn'
                ? 'ಪ್ರಾಚೀನ ಕನ್ನಡದಿಂದ ಆಧುನಿಕ ಕನ್ನಡಕ್ಕೆ ಭಾಷಾಂತರಿಸಲಾಗುತ್ತಿದೆ...'
                : 'Translating Old Kannada inscription into Modern Kannada...'}
            </span>
          </div>
        ) : translation ? (
          <div className="space-y-4">
            {isIdenticalTranslation && (
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#A95636]/45 bg-[#A95636]/10 text-xs text-[#713B36]">
                <span className="font-medium">
                  Translation output closely matches the source text. Click Retry Translation to generate a fresh Modern Kannada interpretation.
                </span>
                <button
                  type="button"
                  onClick={onRetranslate}
                  className="px-3 py-1.5 rounded-md bg-[#713B36] text-[#F8F3E8] font-bold shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Primary Modern Kannada Translation Box */}
            <div className="p-5 sm:p-6 rounded-xl border border-[#496B50]/35 bg-[#F8F3E8] shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#496B50]">
                  {language === 'kn' ? 'ಆಧುನಿಕ ಕನ್ನಡ ಅನುವಾದ' : 'Modern Kannada'}
                </span>
                <SpeakSnippetButton
                  snippetId={`rr-${baseFileName}-modern`}
                  text={translation.modernKannada}
                  language={language}
                  labelEn="Listen Modern"
                  labelKn="ಆಧುನಿಕ ಕೇಳಿ"
                  tone="olive"
                />
              </div>
              <p className="font-kannada text-lg sm:text-xl leading-loose text-[#292821] whitespace-pre-wrap break-words">
                {translation.modernKannada}
              </p>
            </div>

            {/* Literal Rendering if distinct */}
            {translation.literalTranslation &&
              translation.literalTranslation.trim() !== translation.modernKannada.trim() && (
                <div className="p-4 rounded-xl border border-[#C49A45]/35 bg-[#F8F3E8]/80 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#A95636]">
                      Literal Rendering
                    </p>
                    <SpeakSnippetButton
                      snippetId={`rr-${baseFileName}-literal`}
                      text={translation.literalTranslation}
                      language={language}
                      variant="icon"
                      tone="terracotta"
                    />
                  </div>
                  <p className="font-kannada text-sm sm:text-base text-[#594638] leading-relaxed">
                    {translation.literalTranslation}
                  </p>
                </div>
              )}

            {/* Scholarly Explanation in Kannada */}
            {translation.explanationKannada && (
              <div className="p-4 sm:p-5 rounded-xl border border-[#C49A45]/35 bg-[#F8F3E8]/90 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold tracking-wider uppercase text-[#713B36]">
                    {language === 'kn' ? 'ವ್ಯಾಖ್ಯಾನ ಮತ್ತು ಐತಿಹಾಸಿಕ ಸಂದರ್ಭ' : 'Scholarly Explanation & Context'}
                  </h4>
                  <SpeakSnippetButton
                    snippetId={`rr-${baseFileName}-explanation`}
                    text={translation.explanationKannada}
                    language={language}
                    variant="icon"
                    tone="terracotta"
                  />
                </div>
                <p className="font-kannada text-sm sm:text-base leading-relaxed text-[#292821] whitespace-pre-wrap">
                  {translation.explanationKannada}
                </p>
              </div>
            )}

            {/* English Summary with toggle */}
            {translation.englishSummary && (
              <div className="p-4 rounded-xl border border-[#C49A45]/30 bg-[#F8F3E8]/70 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#713B36]">
                    English Summary
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowEnglishSummary((v) => !v)}
                    className="text-xs font-bold text-[#496B50] hover:underline"
                  >
                    {showEnglishSummary ? 'Hide' : 'Show'}
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {showEnglishSummary && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: HERITAGE_EASE }}
                      className="overflow-hidden text-xs sm:text-sm text-[#594638] leading-relaxed"
                    >
                      {translation.englishSummary}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Optional Expandable Sentence & Word Details */}
            {translation.sentenceExplanations && translation.sentenceExplanations.length > 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowSentenceBreakdown((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#496B50] hover:underline"
                >
                  <span>
                    {showSentenceBreakdown
                      ? 'Hide Sentence Analysis'
                      : `View Sentence Breakdown (${translation.sentenceExplanations.length} lines)`}
                  </span>
                </button>

                <AnimatePresence>
                  {showSentenceBreakdown && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.26, ease: HERITAGE_EASE }}
                      className="overflow-hidden mt-3 space-y-2.5"
                    >
                      {translation.sentenceExplanations.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-lg border border-[#C49A45]/35 bg-[#F8F3E8] space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-kannada font-bold text-sm text-[#713B36]">
                              {item.ancientLine}
                            </p>
                            <SpeakSnippetButton
                              snippetId={`rr-${baseFileName}-sent-anc-${idx}`}
                              text={item.ancientLine}
                              language={language}
                              variant="icon"
                              tone="terracotta"
                            />
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-kannada text-xs sm:text-sm font-semibold text-[#496B50]">
                              → {item.modernKannada}
                            </p>
                            <SpeakSnippetButton
                              snippetId={`rr-${baseFileName}-sent-mod-${idx}`}
                              text={item.modernKannada}
                              language={language}
                              variant="icon"
                              tone="olive"
                            />
                          </div>
                          <p className="text-xs text-[#594638]">
                            {language === 'kn' ? item.explanationKannada : item.explanationEnglish}
                          </p>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 rounded-xl border border-dashed border-[#C49A45]/60 text-center space-y-3 bg-[#F8F3E8]/80">
            <p className="text-sm text-[#594638] font-medium">
              Click &quot;Translate to Modern Kannada&quot; in the Document Actions below to translate this inscription.
            </p>
            {editedText.trim() && (
              <button
                type="button"
                onClick={onRetranslate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold transition-colors"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{language === 'kn' ? 'ಈಗಲೇ ಅನುವಾದಿಸಿ' : 'Translate Now'}</span>
              </button>
            )}
          </div>
        )}
      </CinematicReveal>

      {/* =========================================================================
          SECTION 4: DOCUMENT ACTIONS
          ========================================================================= */}
      <CinematicReveal
        variant="rise"
        delay={0.06}
        className="rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C49A45]/30 pb-3">
          <h3 className="font-display text-sm sm:text-base font-bold tracking-wider uppercase text-[#713B36]">
            DOCUMENT ACTIONS
          </h3>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#594638] hover:text-[#713B36] transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#496B50]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy All'}</span>
            </button>
          </div>
        </div>

        {/* 4 Primary Action Buttons in a Clean Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Action 1: Save Correction */}
          <button
            type="button"
            onClick={onSaveCorrection}
            disabled={isSavingCorrection || isTranslating || !editedText.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#C49A45]/50 bg-[#F8F3E8] hover:border-[#713B36] text-xs sm:text-sm font-bold text-[#713B36] disabled:opacity-40 transition-colors shadow-xs"
          >
            {isSavingCorrection ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#C49A45]" />
            ) : (
              <Save className="w-4 h-4 text-[#A95636]" />
            )}
            <span>{isSavingCorrection ? 'Saving...' : 'Save Correction'}</span>
          </button>

          {/* Action 2: Translate Again */}
          <button
            type="button"
            onClick={onRetranslate}
            disabled={isTranslating || isSavingCorrection || !editedText.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#A95636] to-[#713B36] hover:from-[#944A2D] hover:to-[#5E2F2B] text-[#F8F3E8] text-xs sm:text-sm font-bold disabled:opacity-50 transition-colors shadow-sm"
          >
            {isTranslating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Languages className="w-4 h-4" />
            )}
            <span>
              {isTranslating
                ? 'Translating...'
                : hasTranslation
                ? 'Translate Again'
                : 'Translate to Modern Kannada'}
            </span>
          </button>

          {/* Action 3: Download Original Text */}
          <button
            type="button"
            onClick={handleDownloadOriginal}
            disabled={!originalOcrText.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#C49A45]/50 bg-[#F8F3E8] hover:border-[#496B50] text-xs sm:text-sm font-bold text-[#292821] disabled:opacity-40 transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-[#496B50]" />
            <span>Download Original Text</span>
          </button>

          {/* Action 4: Download Modern Kannada Translation */}
          <button
            type="button"
            onClick={handleDownloadModern}
            disabled={!translation?.modernKannada}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#C49A45]/50 bg-[#F8F3E8] hover:border-[#713B36] text-xs sm:text-sm font-bold text-[#292821] disabled:opacity-40 transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-[#A95636]" />
            <span>Download Modern Kannada Translation</span>
          </button>
        </div>

        {/* Optional Scholarly Reference Comparison Tool (Quiet Collapsible) */}
        <div className="pt-2 border-t border-[#C49A45]/30">
          <button
            type="button"
            onClick={() => setShowReferencePanel((v) => !v)}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#713B36] hover:underline"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>
              {showReferencePanel
                ? 'Hide Scholarly Reference Review'
                : 'Compare with Halmidi Shasana / Scholarly Edition (Optional)'}
            </span>
          </button>

          <AnimatePresence>
          {showReferencePanel && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: HERITAGE_EASE }}
              className="overflow-hidden mt-4 p-4 rounded-xl border border-[#C49A45]/50 bg-[#F8F3E8] space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-5 space-y-1">
                  <label
                    htmlFor="scholarly-ref-select"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#713B36]"
                  >
                    Reference Edition
                  </label>
                  <select
                    id="scholarly-ref-select"
                    value={selectedRefId}
                    onChange={(e) => setSelectedRefId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#292821]"
                  >
                    {references.map((ref) => (
                      <option key={ref.referenceId} value={ref.referenceId}>
                        {language === 'kn' && ref.titleKn ? ref.titleKn : ref.title}
                      </option>
                    ))}
                    <option value="custom">Custom Reference Edition</option>
                  </select>
                </div>

                <div className="md:col-span-4 space-y-1">
                  <label
                    htmlFor="compare-target-select"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#713B36]"
                  >
                    Compare Against
                  </label>
                  <select
                    id="compare-target-select"
                    value={compareTarget}
                    onChange={(e) => setCompareTarget(e.target.value as 'original_ocr' | 'corrected')}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#292821]"
                  >
                    <option value="original_ocr">Original OCR Output</option>
                    <option value="corrected">Corrected Transcription</option>
                  </select>
                </div>

                <div className="md:col-span-3">
                  <button
                    type="button"
                    onClick={() => void handleRunComparison()}
                    disabled={isComparing}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#C49A45] hover:bg-[#B28937] text-[#292821] text-xs font-bold disabled:opacity-50 transition-colors"
                  >
                    {isComparing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <GitCompare className="w-3.5 h-3.5" />
                    )}
                    <span>Run Comparison</span>
                  </button>
                </div>
              </div>

              {selectedRefId === 'custom' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={customRefTitle}
                    onChange={(e) => setCustomRefTitle(e.target.value)}
                    placeholder="Reference Title"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#292821]"
                  />
                  <textarea
                    rows={4}
                    value={customRefText}
                    onChange={(e) => setCustomRefText(e.target.value)}
                    placeholder="Paste reference Kannada text here..."
                    className="w-full font-kannada text-sm p-3 rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#292821]"
                  />
                </div>
              )}

              {compareError && (
                <p className="text-xs text-[#A95636] font-semibold">{compareError}</p>
              )}

              {activeReference && selectedRefId !== 'custom' && (
                <div className="p-3.5 rounded-lg border border-[#C49A45]/35 bg-[#EFE3CD]/70 space-y-1.5">
                  <p className="text-xs font-bold text-[#713B36]">
                    {activeReference.title}
                  </p>
                  <p className="text-[11px] text-[#594638]">
                    {activeReference.sourceAttribution}
                  </p>
                  <pre className="font-kannada text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-[#292821] max-h-36 overflow-y-auto pt-1">
                    {activeReference.referenceText}
                  </pre>
                </div>
              )}

              {comparison && (
                <div className="space-y-3 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center p-0.5 rounded-lg border border-[#C49A45]/45 bg-[#EFE3CD]">
                      {(
                        [
                          { id: 'word', label: 'Word-Level Diff' },
                          { id: 'char', label: 'Character-Level Diff' },
                          { id: 'lines', label: 'Line-by-Line Diff' },
                        ] as const
                      ).map((tab) => {
                        const isDiffActive = activeDiffTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveDiffTab(tab.id)}
                            className={`relative px-3 py-1 rounded text-[11px] font-bold transition-colors ${
                              isDiffActive ? 'text-[#F8F3E8]' : 'text-[#594638]'
                            }`}
                          >
                            {isDiffActive && (
                              <motion.span
                                layoutId="diff-tab-pill"
                                transition={MUSEUM_SPRING}
                                className="absolute inset-0 rounded bg-[#713B36] shadow-2xs"
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-[#594638] font-medium tabular-nums">
                      {activeDiffTab === 'char'
                        ? `Chars: ${comparison.charDiff.counts.matchingChars} matched · ${comparison.charDiff.counts.substitutedChars} substituted · ${comparison.charDiff.counts.missingCharsInOcr} missing in OCR`
                        : `Words: ${comparison.wordDiff.counts.matchingTokens} matched · ${comparison.wordDiff.counts.substitutedSpans} substituted · ${comparison.wordDiff.counts.missingFromOcr} missing in OCR`}
                    </p>
                  </div>

                  {activeDiffTab === 'word' && (
                    <div className="p-3.5 rounded-lg border border-[#C49A45]/35 bg-[#EFE3CD]/60 font-kannada text-sm sm:text-base leading-loose flex flex-wrap gap-1.5">
                      {comparison.wordDiff.segments.map((seg, idx) => {
                        if (seg.op === 'equal') {
                          return (
                            <span key={idx} className="text-[#292821]">
                              {seg.ocrTokens.join(' ')}
                            </span>
                          );
                        }
                        if (seg.op === 'replace') {
                          return (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#C49A45]/20 border border-[#C49A45]/45 text-xs sm:text-sm"
                            >
                              <span className="line-through text-[#A95636]">
                                −{seg.ocrTokens.join(' ')}
                              </span>
                              <span className="text-[#496B50] font-bold">
                                +{seg.referenceTokens.join(' ')}
                              </span>
                            </span>
                          );
                        }
                        if (seg.op === 'insert') {
                          return (
                            <span
                              key={idx}
                              className="px-1.5 py-0.5 rounded bg-[#496B50]/12 border border-[#496B50]/35 text-[#496B50] text-xs sm:text-sm font-bold"
                            >
                              +{seg.referenceTokens.join(' ')}
                            </span>
                          );
                        }
                        return (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-[#A95636]/15 border border-[#A95636]/40 text-[#A95636] line-through text-xs sm:text-sm"
                          >
                            −{seg.ocrTokens.join(' ')}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {activeDiffTab === 'char' && (
                    <div className="p-3.5 rounded-lg border border-[#C49A45]/35 bg-[#EFE3CD]/60 font-kannada text-sm sm:text-base leading-loose whitespace-pre-wrap break-words">
                      {comparison.charDiff.segments.map((seg, idx) => {
                        if (seg.op === 'equal') {
                          return (
                            <span key={idx} className="text-[#292821]">
                              {seg.ocrText}
                            </span>
                          );
                        }
                        if (seg.op === 'replace') {
                          return (
                            <span
                              key={idx}
                              className="inline-block mx-0.5 px-1 rounded bg-[#C49A45]/20 border border-[#C49A45]/45 text-xs sm:text-sm"
                            >
                              <span className="line-through text-[#A95636]">
                                −{seg.ocrText}
                              </span>
                              <span className="text-[#496B50] font-bold">
                                {' '}+{seg.referenceText}
                              </span>
                            </span>
                          );
                        }
                        if (seg.op === 'insert') {
                          return (
                            <span
                              key={idx}
                              className="mx-0.5 px-1 rounded bg-[#496B50]/15 text-[#496B50] font-bold text-xs sm:text-sm"
                            >
                              +{seg.referenceText}
                            </span>
                          );
                        }
                        return (
                          <span
                            key={idx}
                            className="mx-0.5 px-1 rounded bg-[#A95636]/15 text-[#A95636] line-through text-xs sm:text-sm"
                          >
                            −{seg.ocrText}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {activeDiffTab === 'lines' && (
                    <div className="divide-y divide-[#C49A45]/25 rounded-lg border border-[#C49A45]/35 bg-[#EFE3CD]/60 max-h-64 overflow-y-auto">
                      {comparison.lineComparisons.map((lc) => (
                        <div key={lc.lineNumber} className="p-2.5 grid grid-cols-1 md:grid-cols-12 gap-2 text-xs sm:text-sm">
                          <div className="md:col-span-1 font-mono font-bold text-[#A95636]">
                            L{lc.lineNumber}
                          </div>
                          <div className="md:col-span-5 font-kannada text-[#292821]">
                            {lc.ocrLine || '—'}
                          </div>
                          <div className="md:col-span-6 font-kannada font-medium text-[#496B50]">
                            {lc.referenceLine || '—'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </CinematicReveal>
    </div>
  );
}
