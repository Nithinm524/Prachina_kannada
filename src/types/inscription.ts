export type Language = 'en' | 'kn';

export type NavSection =
  | 'home'
  | 'inscriptions'
  | 'districts'
  | 'traditions'
  | 'heritage'
  | 'read'
  | 'library'
  | 'learning'
  | 'workspace'
  | 'about';

export interface UncertainSegment {
  text: string;
  reason: string;
  line?: number;
  characterIndex?: number;
}

export type OcrJobStatus =
  | 'queued'
  | 'processing'
  | 'completed'
  | 'model_not_configured'
  | 'failed';

export type ImageSourceType =
  | 'stone_inscription'
  | 'manuscript_or_copper_plate'
  | 'printed_transcription'
  | 'screenshot'
  | 'other'
  | 'unknown';

export interface RecognizedLineEntry {
  lineNumber: number;
  text: string;
  uncertainCharacters: string[];
  damaged: boolean;
  notes: string;
}

export interface ScholarlyReferenceInfo {
  referenceId: string;
  title: string;
  titleKn?: string;
  period?: string;
  sourceAttribution: string;
  referenceText: string;
  comparedTarget?: 'original_ocr' | 'corrected';
  lines?: string[];
}

export interface WordDiffSegment {
  op: 'equal' | 'replace' | 'insert' | 'delete';
  ocrTokens: string[];
  referenceTokens: string[];
}

export interface CharDiffSegment {
  op: 'equal' | 'replace' | 'insert' | 'delete';
  ocrText: string;
  referenceText: string;
}

export interface LineComparison {
  lineNumber: number;
  ocrLine: string;
  referenceLine: string;
  identical: boolean;
  wordDiff: WordDiffSegment[];
  charDiff: CharDiffSegment[];
}

export interface TranscriptionComparison {
  comparedTarget: 'original_ocr' | 'corrected';
  wordDiff: {
    segments: WordDiffSegment[];
    counts: {
      ocrTokenCount: number;
      referenceTokenCount: number;
      matchingTokens: number;
      substitutedSpans: number;
      missingFromOcr: number;
      extraInOcr: number;
    };
  };
  charDiff: {
    segments: CharDiffSegment[];
    counts: {
      ocrCharCount: number;
      referenceCharCount: number;
      matchingChars: number;
      substitutedChars: number;
      missingCharsInOcr: number;
      extraCharsInOcr: number;
    };
  };
  lineComparisons: LineComparison[];
  disclaimer: string;
}

export interface RecognitionResult {
  jobId?: string;
  imageId?: string;
  status?: OcrJobStatus;
  providerName?: string;
  modelName?: string | null;
  isExperimental?: boolean;
  isInscriptionDetected: boolean;
  imageSourceType?: ImageSourceType;
  imageSourceWarnings?: string[];
  originalOcrText?: string;
  recognizedText: string;
  correctedText?: string | null;
  recognizedLines?: string[];
  lineEntries?: RecognizedLineEntry[];
  scholarlyReference?: ScholarlyReferenceInfo | null;
  scriptPeriodEstimate: string;
  confidenceNote: string;
  uncertainSegments: UncertainSegment[];
  damagedPortions: string[];
  epigraphicNotes: string;
  variantUrls?: Record<string, string>;
  errorMessage?: string | null;
}

export interface WordMeaning {
  ancient: string;
  modernKannada: string;
  meaningKannada: string;
  meaningEnglish: string;
  uncertain?: boolean;
}

export interface SentenceExplanation {
  ancientLine: string;
  modernKannada: string;
  explanationKannada: string;
  explanationEnglish: string;
}

export interface TranslationResult {
  translationId?: string;
  modernKannada: string;
  literalTranslation?: string;
  englishSummary: string;
  explanationKannada: string;
  sentenceExplanations: SentenceExplanation[];
  wordByWord: WordMeaning[];
  uncertainInterpretations: string[];
  providerName?: string;
  isExperimentalAi?: boolean;
  disclaimer?: string;
}

export interface SavedDocument {
  id: string;
  backendDocId?: string;
  backendImageId?: string;
  recognitionJobId?: string;
  translationId?: string;
  timestamp: string;
  fileName: string;
  fileSizeBytes?: number;
  imageDimensions?: { width: number; height: number };
  imagePreviewDataUrl: string;
  periodHint?: string;
  originalOcrText?: string;
  recognition: RecognitionResult;
  editedText: string;
  scholarlyReference?: ScholarlyReferenceInfo | null;
  translation: TranslationResult | null;
  isSavedTranslation?: boolean;
  isFavourite?: boolean;
}

export type HistoryRecord = SavedDocument;

export interface HistoricalWord {
  ancient: string;
  modern: string;
  transliteration: string;
  meaningEn: string;
  meaningKn: string;
  category: 'verb' | 'noun' | 'expression' | 'phonetic';
  exampleAncient?: string;
  exampleModern?: string;
}

export interface Inscription {
  id: string;
  titleEn: string;
  titleKn: string;
  periodEn: string;
  periodKn: string;
  periodBucket:
    | '5th-century'
    | '6th-century'
    | '7th-8th-century'
    | '9th-10th-century'
    | '11th-12th-century';
  dynastyEn: string;
  dynastyKn: string;
  locationEn: string;
  locationKn: string;
  district: 'Hassan' | 'Bagalkot' | 'Shivamogga' | 'Mandya';
  scriptType: string;
  imagePath: string;
  galleryImages: Array<{ src: string; captionEn: string; captionKn: string; isIllustrative: boolean }>;
  imageCaptionEn: string;
  imageCaptionKn: string;
  summaryEn: string;
  summaryKn: string;
  historicalBackgroundEn: string;
  historicalBackgroundKn: string;
  verifiedOriginalText?: string;
  verifiedModernKannada?: string;
  scholarlyNoteEn: string;
  scholarlyNoteKn: string;
  sources: string[];
  keyTerms: Array<{
    ancient: string;
    modern: string;
    meaningEn: string;
    meaningKn: string;
  }>;
}

export type HistoricalInscription = Inscription;

export interface UserPreferences {
  language: Language;
  theme: 'light' | 'dark';
  favouriteInscriptionIds: string[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  text: string;
}
