import type {
  HistoricalWord,
  ImageSourceType,
  Inscription,
  OcrJobStatus,
  RecognitionResult,
  ScholarlyReferenceInfo,
  TranscriptionComparison,
  TranslationResult,
} from '../types/inscription';
import defaultHalmidiImg from '../assets/images/inscription_halmidi_1795080555185.jpg';

export const BACKEND_UNREACHABLE_MESSAGE =
  'Backend server is not reachable. Please start the API server.';

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

function isLocalhostUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

function resolveApiBaseUrl(): string {
  if (!RAW_BASE) return '/api/v1';
  if (typeof window !== 'undefined' && isLocalhostUrl(RAW_BASE)) {
    try {
      const parsedRaw = new URL(RAW_BASE);
      // Port 8000 on localhost is reserved by control-plane-api; use Vite /api/v1 proxy to backend :8001
      if (parsedRaw.port === '8000' && window.location.port === '3000') {
        return '/api/v1';
      }
      if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        return '/api/v1';
      }
    } catch {
      return '/api/v1';
    }
  }
  return RAW_BASE;
}

export const API_BASE_URL = resolveApiBaseUrl();

/**
 * Resolve API-relative paths (e.g., `/api/v1/images/...`) against configured backend origin if any.
 */
export function resolveBackendUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (API_BASE_URL !== '/api/v1' && /^https?:\/\//i.test(API_BASE_URL)) {
    try {
      const origin = new URL(API_BASE_URL).origin;
      return `${origin}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
    } catch {
      return pathOrUrl;
    }
  }
  return pathOrUrl;
}

function endpoint(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${clean}`;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  isUnreachable: boolean;

  constructor(message: string, status: number, code?: string, isUnreachable = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isUnreachable = isUnreachable;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  const contentType = response.headers.get('content-type') || '';
  const rawText = await response.text().catch(() => '');

  if (
    contentType.includes('text/html') ||
    rawText.trim().toLowerCase().startsWith('<!doctype') ||
    rawText.trim().toLowerCase().startsWith('<html')
  ) {
    const isStarting =
      rawText.includes('Starting Server') ||
      rawText.includes('backend_starting') ||
      rawText.includes('Starting') ||
      response.status === 503 ||
      response.status === 502 ||
      response.status === 504;
    return new ApiError(
      isStarting ? BACKEND_UNREACHABLE_MESSAGE : `Server returned an HTML page instead of JSON (HTTP ${response.status}).`,
      response.status,
      isStarting ? 'backend_unreachable' : 'html_response',
      isStarting
    );
  }

  let parsed: Record<string, unknown> | null = null;
  if (rawText) {
    try {
      const candidate = JSON.parse(rawText);
      if (candidate && typeof candidate === 'object') {
        parsed = candidate as Record<string, unknown>;
      }
    } catch {
      parsed = null;
    }
  }

  if ((response.status === 502 || response.status === 504) && !parsed) {
    return new ApiError(BACKEND_UNREACHABLE_MESSAGE, response.status, 'backend_unreachable', true);
  }

  let detail = response.statusText || 'Request failed';
  let code: string | undefined;

  if (parsed) {
    if (typeof parsed.message === 'string' && parsed.message.trim()) {
      detail = parsed.message.trim();
    } else if (typeof parsed.detail === 'string' && parsed.detail.trim()) {
      detail = parsed.detail.trim();
    }
    if (typeof parsed.error === 'string' && parsed.error.trim()) {
      code = parsed.error.trim();
    }
  } else if (rawText.trim()) {
    detail = rawText.trim().slice(0, 240);
  }

  return new ApiError(`HTTP ${response.status}: ${detail}`, response.status, code, false);
}

async function apiFetch<T>(path: string, init?: RequestInit, retries = 3, delayMs = 350): Promise<T> {
  let response: Response = {} as Response;
  let rawText = '';
  let contentType = '';

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      response = await fetch(endpoint(path), init);
      contentType = response.headers.get('content-type') || '';
      rawText = await response.text().catch(() => '');
    } catch {
      if (attempt === retries) {
        throw new ApiError(BACKEND_UNREACHABLE_MESSAGE, 0, 'backend_unreachable', true);
      }
      await new Promise((r) => setTimeout(r, delayMs * Math.pow(1.5, attempt)));
      continue;
    }

    const isHtml =
      contentType.includes('text/html') ||
      rawText.trim().toLowerCase().startsWith('<!doctype') ||
      rawText.trim().toLowerCase().startsWith('<html');

    if (isHtml) {
      const isStarting =
        rawText.includes('Starting Server') ||
        rawText.includes('backend_starting') ||
        rawText.includes('Starting') ||
        response.status === 200 ||
        response.status === 503 ||
        response.status === 502 ||
        response.status === 504;

      if (isStarting && attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs * Math.pow(1.5, attempt)));
        continue;
      }

      throw new ApiError(
        isStarting ? BACKEND_UNREACHABLE_MESSAGE : `API endpoint ${path} returned an HTML page instead of JSON.`,
        response.status || (isStarting ? 503 : 500),
        isStarting ? 'backend_unreachable' : 'html_response',
        isStarting
      );
    }
    break;
  }

  if (!response.ok) {
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
    let detail = response.statusText || 'Request failed';
    let code: string | undefined;
    if (parsed) {
      if (typeof parsed.message === 'string' && parsed.message.trim()) detail = parsed.message.trim();
      else if (typeof parsed.detail === 'string' && parsed.detail.trim()) detail = parsed.detail.trim();
      if (typeof parsed.error === 'string' && parsed.error.trim()) code = parsed.error.trim();
    } else if (rawText.trim()) {
      detail = rawText.trim().slice(0, 240);
    }
    throw new ApiError(`HTTP ${response.status}: ${detail}`, response.status, code, false);
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    throw new ApiError(`Invalid JSON response from server for ${path}`, response.status, 'invalid_json', false);
  }
}

export interface BackendHealth {
  status: string;
  service: string;
  version: string;
  database_connected: boolean;
  ocr_provider: string;
  available_ocr_providers?: string[];
  custom_ocr_model_configured: boolean;
  gemini_configured: boolean;
  gemini_model_configured: boolean;
  gemini_model?: string | null;
  timestamp: string;
}

export async function fetchBackendHealth(): Promise<BackendHealth> {
  return apiFetch<BackendHealth>('/health');
}

export interface UploadedImageMetadata {
  image_id: string;
  original_filename: string;
  mime_type: string;
  image_format: string;
  file_size_bytes: number;
  sha256_hash: string;
  width: number;
  height: number;
  is_duplicate: boolean;
  variant_urls: Record<string, string>;
  created_at: string;
  expires_at?: string | null;
}

export async function uploadInscriptionFile(file: File): Promise<UploadedImageMetadata> {
  const form = new FormData();
  form.append('file', file);
  return apiFetch<UploadedImageMetadata>('/upload', {
    method: 'POST',
    body: form,
  });
}

export async function preprocessUploadedImage(
  imageId: string,
  options: {
    rotation_degrees?: number;
    apply_deskew?: boolean;
    apply_denoise?: boolean;
    apply_clahe?: boolean;
    apply_threshold?: boolean;
    apply_sharpen?: boolean;
  }
): Promise<{ image_id: string; variants_generated: string[]; variant_urls: Record<string, string> }> {
  return apiFetch(`/images/${encodeURIComponent(imageId)}/preprocess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });
}

export async function deleteUploadedImage(imageId: string): Promise<void> {
  await apiFetch(`/images/${encodeURIComponent(imageId)}`, {
    method: 'DELETE',
  });
}

interface BackendRecognitionJob {
  job_id: string;
  image_id: string;
  status: OcrJobStatus;
  provider_name: string;
  model_name?: string | null;
  is_experimental: boolean;
  is_inscription_detected: boolean;
  image_source_type?: ImageSourceType;
  image_source_warnings?: string[];
  extracted_text: string;
  original_ocr_text?: string;
  corrected_text?: string | null;
  recognized_lines: string[];
  line_entries?: Array<{
    line_number: number;
    text: string;
    uncertain_characters?: string[];
    damaged?: boolean;
    notes?: string;
  }>;
  uncertain_segments: Array<{
    text: string;
    reason: string;
    line?: number;
    character_index?: number;
  }>;
  damaged_portions: string[];
  scholarly_reference?: {
    reference_id: string;
    title: string;
    source_attribution: string;
    reference_text: string;
    compared_target?: 'original_ocr' | 'corrected';
  } | null;
  confidence_info?: Record<string, unknown> | null;
  script_period_estimate: string;
  epigraphic_notes: string;
  variant_urls: Record<string, string>;
  error_message?: string | null;
}

export function mapRecognitionJob(raw: BackendRecognitionJob): RecognitionResult {
  const mappedVariants: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw.variant_urls || {})) {
    mappedVariants[k] = resolveBackendUrl(v);
  }

  let confidenceNote =
    'No numeric accuracy claim is made without ground-truth epigraphic validation.';
  if (raw.status === 'failed') {
    confidenceNote =
      'Recognition did not complete; no text or confidence score was fabricated.';
  } else if (raw.status === 'model_not_configured') {
    confidenceNote =
      'Custom OCR model weights not configured: preprocessing finished cleanly without inventing text or confidence scores.';
  } else if (raw.confidence_info && typeof raw.confidence_info.assessment === 'string') {
    confidenceNote = raw.confidence_info.assessment;
  }

  const originalOcrText = raw.original_ocr_text ?? raw.extracted_text ?? '';

  return {
    jobId: raw.job_id,
    imageId: raw.image_id,
    status: raw.status,
    providerName: raw.provider_name,
    modelName: raw.model_name,
    isExperimental: raw.is_experimental,
    isInscriptionDetected: raw.is_inscription_detected,
    imageSourceType: raw.image_source_type || 'unknown',
    imageSourceWarnings: raw.image_source_warnings || [],
    originalOcrText,
    recognizedText: raw.corrected_text ?? originalOcrText,
    correctedText: raw.corrected_text ?? null,
    recognizedLines: raw.recognized_lines || [],
    lineEntries: (raw.line_entries || []).map((entry) => ({
      lineNumber: entry.line_number,
      text: entry.text,
      uncertainCharacters: entry.uncertain_characters || [],
      damaged: Boolean(entry.damaged),
      notes: entry.notes || '',
    })),
    scholarlyReference: raw.scholarly_reference
      ? {
          referenceId: raw.scholarly_reference.reference_id,
          title: raw.scholarly_reference.title,
          sourceAttribution: raw.scholarly_reference.source_attribution,
          referenceText: raw.scholarly_reference.reference_text,
          comparedTarget: raw.scholarly_reference.compared_target,
        }
      : null,
    scriptPeriodEstimate: raw.script_period_estimate || 'Undetermined',
    confidenceNote,
    uncertainSegments: (raw.uncertain_segments || []).map((seg) => ({
      text: seg.text,
      reason: seg.reason,
      line: seg.line,
      characterIndex: seg.character_index,
    })),
    damagedPortions: raw.damaged_portions || [],
    epigraphicNotes: raw.epigraphic_notes || '',
    variantUrls: mappedVariants,
    errorMessage: raw.error_message,
  };
}

export async function triggerRecognitionJob(
  imageId: string,
  options?: {
    periodHint?: string;
    ocrProvider?: 'gemini_experimental' | 'custom';
    runPreprocessing?: boolean;
    asyncMode?: boolean;
  }
): Promise<RecognitionResult> {
  const raw = await apiFetch<BackendRecognitionJob>(
    `/recognition/${encodeURIComponent(imageId)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        period_hint: options?.periodHint || null,
        ocr_provider: options?.ocrProvider || null,
        run_preprocessing: options?.runPreprocessing ?? true,
        preferred_variant: 'original',
        async_mode: options?.asyncMode ?? false,
      }),
    }
  );
  return mapRecognitionJob(raw);
}

export async function pollRecognitionJob(jobId: string): Promise<RecognitionResult> {
  const raw = await apiFetch<BackendRecognitionJob>(
    `/recognition/${encodeURIComponent(jobId)}`
  );
  return mapRecognitionJob(raw);
}

interface BackendTranslationResponse {
  translation_id: string;
  recognition_job_id?: string | null;
  original_text: string;
  modern_kannada: string;
  literal_translation: string;
  interpretive_explanation: string;
  english_translation: string;
  word_by_word: Array<{
    ancient: string;
    modern_kannada: string;
    meaning_kannada: string;
    meaning_english: string;
    uncertain?: boolean;
  }>;
  sentence_explanations: Array<{
    ancient_line: string;
    modern_kannada: string;
    explanation_kannada: string;
    explanation_english: string;
  }>;
  uncertainty_notes: string[];
  ai_interpretation?: { disclaimer?: string } | null;
  provider_name: string;
  is_experimental_ai: boolean;
}

export function mapTranslationResponse(raw: BackendTranslationResponse): TranslationResult {
  return {
    translationId: raw.translation_id,
    modernKannada: raw.modern_kannada,
    literalTranslation: raw.literal_translation,
    explanationKannada: raw.interpretive_explanation || raw.modern_kannada,
    englishSummary: raw.english_translation || '',
    sentenceExplanations: (raw.sentence_explanations || []).map((s) => ({
      ancientLine: s.ancient_line,
      modernKannada: s.modern_kannada,
      explanationKannada: s.explanation_kannada,
      explanationEnglish: s.explanation_english,
    })),
    wordByWord: (raw.word_by_word || []).map((w) => ({
      ancient: w.ancient,
      modernKannada: w.modern_kannada,
      meaningKannada: w.meaning_kannada,
      meaningEnglish: w.meaning_english,
      uncertain: w.uncertain,
    })),
    uncertainInterpretations: raw.uncertainty_notes || [],
    providerName: raw.provider_name,
    isExperimentalAi: raw.is_experimental_ai,
    disclaimer: raw.ai_interpretation?.disclaimer,
  };
}

export async function saveCorrectionAndTranslate(
  jobId: string,
  payload: {
    correctedText: string;
    retranslate?: boolean;
    historicalContext?: string;
    targetLanguage?: 'kn' | 'en' | 'both';
    translationMode?: 'literal' | 'simple' | 'balanced';
  }
): Promise<{ job: RecognitionResult; translation: TranslationResult | null }> {
  const res = await apiFetch<{
    job: BackendRecognitionJob;
    translation: BackendTranslationResponse | null;
  }>(`/recognition/${encodeURIComponent(jobId)}/correct`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      corrected_text: payload.correctedText,
      retranslate: payload.retranslate ?? false,
      historical_context: payload.historicalContext || null,
      target_language: payload.targetLanguage || 'both',
      translation_mode: payload.translationMode || 'balanced',
    }),
  });
  return {
    job: mapRecognitionJob(res.job),
    translation: res.translation ? mapTranslationResponse(res.translation) : null,
  };
}

export async function translateTextApi(payload: {
  ancientText: string;
  recognitionJobId?: string;
  contextNotes?: string;
  targetLanguage?: 'kn' | 'en' | 'both';
  translationMode?: 'literal' | 'simple' | 'balanced';
}): Promise<TranslationResult> {
  const raw = await apiFetch<BackendTranslationResponse>('/translation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ancient_text: payload.ancientText,
      recognition_job_id: payload.recognitionJobId || null,
      historical_context: payload.contextNotes || null,
      target_language: payload.targetLanguage || 'both',
      translation_mode: payload.translationMode || 'balanced',
    }),
  });
  return mapTranslationResponse(raw);
}

interface BackendInscription {
  id: string;
  title_en: string;
  title_kn: string;
  description_en: string;
  description_kn: string;
  historical_background_en: string;
  historical_background_kn: string;
  period_en: string;
  period_kn: string;
  period_bucket: '5th-century' | '6th-century' | '7th-8th-century';
  dynasty_en: string;
  dynasty_kn: string;
  location_en: string;
  location_kn: string;
  district: 'Hassan' | 'Bagalkot' | 'Shivamogga';
  script_type: string;
  original_text?: string | null;
  modern_kannada?: string | null;
  image_references: Array<{
    src: string;
    caption_en: string;
    caption_kn: string;
    is_illustrative: boolean;
  }>;
  historical_references: string[];
  key_terms: Array<{
    ancient: string;
    modern: string;
    meaning_en: string;
    meaning_kn: string;
  }>;
  source_attribution: string;
}

export async function fetchInscriptionsApi(params?: {
  q?: string;
  period?: string;
  district?: string;
}): Promise<Inscription[]> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set('q', params.q.trim());
  if (params?.period && params.period !== 'all') qs.set('period', params.period);
  if (params?.district && params.district !== 'all') qs.set('district', params.district);

  const path = params?.q?.trim()
    ? `/inscriptions/search?${qs.toString()}`
    : `/inscriptions${qs.toString() ? `?${qs.toString()}` : ''}`;

  const res = await apiFetch<{ items: BackendInscription[] }>(path);
  return res.items.map((item) => {
    const galleryImages = (item.image_references || []).map((g) => ({
      src: g.src,
      captionEn: g.caption_en,
      captionKn: g.caption_kn,
      isIllustrative: g.is_illustrative,
    }));
    return {
      id: item.id,
      titleEn: item.title_en,
      titleKn: item.title_kn,
      periodEn: item.period_en,
      periodKn: item.period_kn,
      periodBucket: item.period_bucket,
      dynastyEn: item.dynasty_en,
      dynastyKn: item.dynasty_kn,
      locationEn: item.location_en,
      locationKn: item.location_kn,
      district: item.district,
      scriptType: item.script_type,
      imagePath: galleryImages[0]?.src || defaultHalmidiImg,
      galleryImages,
      imageCaptionEn: galleryImages[0]?.captionEn || '',
      imageCaptionKn: galleryImages[0]?.captionKn || '',
      summaryEn: item.description_en,
      summaryKn: item.description_kn,
      historicalBackgroundEn: item.historical_background_en,
      historicalBackgroundKn: item.historical_background_kn,
      verifiedOriginalText: item.original_text || undefined,
      verifiedModernKannada: item.modern_kannada || undefined,
      scholarlyNoteEn: item.source_attribution,
      scholarlyNoteKn: item.source_attribution,
      sources: item.historical_references || [],
      keyTerms: (item.key_terms || []).map((kt) => ({
        ancient: kt.ancient,
        modern: kt.modern,
        meaningEn: kt.meaning_en,
        meaningKn: kt.meaning_kn,
      })),
    };
  });
}

interface BackendGlossaryTerm {
  id: string;
  ancient_word: string;
  modern_kannada: string;
  transliteration: string;
  english_meaning: string;
  explanation_en: string;
  explanation_kn: string;
  historical_usage: 'verb' | 'noun' | 'expression' | 'phonetic';
  example_ancient?: string | null;
  example_modern?: string | null;
}

export async function fetchGlossaryApi(params?: {
  q?: string;
  category?: string;
}): Promise<HistoricalWord[]> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set('q', params.q.trim());
  if (params?.category && params.category !== 'all') qs.set('category', params.category);

  const path = params?.q?.trim()
    ? `/glossary/search?${qs.toString()}`
    : `/glossary${qs.toString() ? `?${qs.toString()}` : ''}`;

  const res = await apiFetch<{ items: BackendGlossaryTerm[] }>(path);
  return res.items.map((t) => ({
    ancient: t.ancient_word,
    modern: t.modern_kannada,
    transliteration: t.transliteration,
    meaningEn: t.explanation_en || t.english_meaning,
    meaningKn: t.explanation_kn,
    category: t.historical_usage,
    exampleAncient: t.example_ancient || undefined,
    exampleModern: t.example_modern || undefined,
  }));
}

export interface BackendHistoryItem {
  id: string;
  title: string;
  image_id?: string | null;
  recognition_job_id?: string | null;
  translation_id?: string | null;
  is_favourite: boolean;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  recognition?: Record<string, unknown> | null;
  translation?: Record<string, unknown> | null;
  image_info?: {
    image_id: string;
    original_filename: string;
    width: number;
    height: number;
    file_size_bytes: number;
  } | null;
}

export async function fetchHistoryApi(): Promise<BackendHistoryItem[]> {
  const res = await apiFetch<{ items: BackendHistoryItem[] }>('/history');
  return res.items;
}

export async function createHistoryApi(payload: {
  title: string;
  image_id?: string | null;
  recognition_job_id?: string | null;
  translation_id?: string | null;
  is_favourite?: boolean;
  notes?: string | null;
}): Promise<BackendHistoryItem> {
  return apiFetch<BackendHistoryItem>('/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function deleteHistoryApi(docId: string): Promise<void> {
  await apiFetch(`/history/${encodeURIComponent(docId)}`, { method: 'DELETE' });
}

export async function clearHistoryApi(): Promise<void> {
  await apiFetch('/history', { method: 'DELETE' });
}

export async function downloadBackendExport(
  format: 'txt-recognized' | 'txt-modern' | 'report' | 'json',
  payload: Record<string, unknown>,
  fallbackFilename: string
): Promise<void> {
  const path =
    format === 'txt-recognized'
      ? '/exports/txt?mode=recognized'
      : format === 'txt-modern'
      ? '/exports/txt?mode=modern'
      : format === 'json'
      ? '/exports/json'
      : '/exports/report';

  let response: Response;
  try {
    response = await fetch(endpoint(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError(BACKEND_UNREACHABLE_MESSAGE, 0, 'backend_unreachable', true);
  }
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fallbackFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface BackendScholarlyReference {
  reference_id: string;
  title_en: string;
  title_kn?: string;
  period?: string;
  source_attribution: string;
  reference_text: string;
  lines?: string[];
}

export async function fetchScholarlyReferencesApi(): Promise<ScholarlyReferenceInfo[]> {
  const res = await apiFetch<{ items: BackendScholarlyReference[] }>('/recognition/references');
  return (res.items || []).map((item) => ({
    referenceId: item.reference_id,
    title: item.title_en,
    titleKn: item.title_kn,
    period: item.period,
    sourceAttribution: item.source_attribution,
    referenceText: item.reference_text,
    lines: item.lines || [],
  }));
}

interface BackendCompareResponse {
  job_id: string;
  original_ocr_text: string;
  corrected_text?: string | null;
  scholarly_reference: {
    reference_id: string;
    title: string;
    source_attribution: string;
    reference_text: string;
    compared_target?: 'original_ocr' | 'corrected';
  };
  comparison: {
    compared_target: 'original_ocr' | 'corrected';
    word_diff: {
      segments: Array<{
        op: 'equal' | 'replace' | 'insert' | 'delete';
        ocr_tokens: string[];
        reference_tokens: string[];
      }>;
      counts: {
        ocr_token_count: number;
        reference_token_count: number;
        matching_tokens: number;
        substituted_spans: number;
        missing_from_ocr: number;
        extra_in_ocr: number;
      };
    };
    char_diff: {
      segments: Array<{
        op: 'equal' | 'replace' | 'insert' | 'delete';
        ocr_text: string;
        reference_text: string;
      }>;
      counts: {
        ocr_char_count: number;
        reference_char_count: number;
        matching_chars: number;
        substituted_chars: number;
        missing_chars_in_ocr: number;
        extra_chars_in_ocr: number;
      };
    };
    line_comparisons: Array<{
      line_number: number;
      ocr_line: string;
      reference_line: string;
      identical: boolean;
      word_diff: Array<{
        op: 'equal' | 'replace' | 'insert' | 'delete';
        ocr_tokens: string[];
        reference_tokens: string[];
      }>;
      char_diff: Array<{
        op: 'equal' | 'replace' | 'insert' | 'delete';
        ocr_text: string;
        reference_text: string;
      }>;
    }>;
    disclaimer: string;
  };
}

export async function compareWithReferenceApi(
  jobId: string,
  payload: {
    referenceId?: string;
    customReferenceText?: string;
    customReferenceTitle?: string;
    compareTarget?: 'original_ocr' | 'corrected';
  }
): Promise<{
  jobId: string;
  originalOcrText: string;
  correctedText?: string | null;
  scholarlyReference: ScholarlyReferenceInfo;
  comparison: TranscriptionComparison;
}> {
  const res = await apiFetch<BackendCompareResponse>(
    `/recognition/${encodeURIComponent(jobId)}/compare`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference_id: payload.referenceId || 'halmidi-shasana',
        custom_reference_text: payload.customReferenceText || null,
        custom_reference_title: payload.customReferenceTitle || null,
        compare_target: payload.compareTarget || 'original_ocr',
      }),
    }
  );

  const cmp = res.comparison;
  return {
    jobId: res.job_id,
    originalOcrText: res.original_ocr_text,
    correctedText: res.corrected_text ?? null,
    scholarlyReference: {
      referenceId: res.scholarly_reference.reference_id,
      title: res.scholarly_reference.title,
      sourceAttribution: res.scholarly_reference.source_attribution,
      referenceText: res.scholarly_reference.reference_text,
      comparedTarget: res.scholarly_reference.compared_target,
    },
    comparison: {
      comparedTarget: cmp.compared_target,
      wordDiff: {
        segments: cmp.word_diff.segments.map((s) => ({
          op: s.op,
          ocrTokens: s.ocr_tokens,
          referenceTokens: s.reference_tokens,
        })),
        counts: {
          ocrTokenCount: cmp.word_diff.counts.ocr_token_count,
          referenceTokenCount: cmp.word_diff.counts.reference_token_count,
          matchingTokens: cmp.word_diff.counts.matching_tokens,
          substitutedSpans: cmp.word_diff.counts.substituted_spans,
          missingFromOcr: cmp.word_diff.counts.missing_from_ocr,
          extraInOcr: cmp.word_diff.counts.extra_in_ocr,
        },
      },
      charDiff: {
        segments: cmp.char_diff.segments.map((s) => ({
          op: s.op,
          ocrText: s.ocr_text,
          referenceText: s.reference_text,
        })),
        counts: {
          ocrCharCount: cmp.char_diff.counts.ocr_char_count,
          referenceCharCount: cmp.char_diff.counts.reference_char_count,
          matchingChars: cmp.char_diff.counts.matching_chars,
          substitutedChars: cmp.char_diff.counts.substituted_chars,
          missingCharsInOcr: cmp.char_diff.counts.missing_chars_in_ocr,
          extraCharsInOcr: cmp.char_diff.counts.extra_chars_in_ocr,
        },
      },
      lineComparisons: (cmp.line_comparisons || []).map((lc) => ({
        lineNumber: lc.line_number,
        ocrLine: lc.ocr_line,
        referenceLine: lc.reference_line,
        identical: lc.identical,
        wordDiff: lc.word_diff.map((s) => ({
          op: s.op,
          ocrTokens: s.ocr_tokens,
          referenceTokens: s.reference_tokens,
        })),
        charDiff: lc.char_diff.map((s) => ({
          op: s.op,
          ocrText: s.ocr_text,
          referenceText: s.reference_text,
        })),
      })),
      disclaimer: cmp.disclaimer,
    },
  };
}

async function downloadHistoryBackup(
  path: '/history/export/json' | '/history/export/zip',
  records: unknown[],
  favouriteIds: string[],
  fallbackFilename: string
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(endpoint(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        records,
        favourite_inscription_ids: favouriteIds,
        include_backend_records: true,
      }),
    });
  } catch {
    throw new ApiError(BACKEND_UNREACHABLE_MESSAGE, 0, 'backend_unreachable', true);
  }
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fallbackFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadHistoryBackupJsonApi(
  records: unknown[],
  favouriteIds: string[],
  fallbackFilename: string
): Promise<void> {
  await downloadHistoryBackup('/history/export/json', records, favouriteIds, fallbackFilename);
}

export async function downloadHistoryBackupZipApi(
  records: unknown[],
  favouriteIds: string[],
  fallbackFilename: string
): Promise<void> {
  await downloadHistoryBackup('/history/export/zip', records, favouriteIds, fallbackFilename);
}

export async function postDocumentChatApi(docId: string, question: string): Promise<{ answer: string; model: string }> {
  return apiFetch<{ answer: string; model: string }>(`/documents/${encodeURIComponent(docId)}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
}

