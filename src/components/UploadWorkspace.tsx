import { useEffect, useState, useRef, type DragEvent, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  SavedDocument,
  Language,
  RecognitionResult,
  ScholarlyReferenceInfo,
  TranslationResult,
} from '../types/inscription';
import { getCopy } from '../data/translations';
import {
  ApiError,
  BACKEND_UNREACHABLE_MESSAGE,
  deleteUploadedImage,
  fetchBackendHealth,
  saveCorrectionAndTranslate,
} from '../services/apiClient';
import { recognizeInscription } from '../services/ocrService';
import { translateToModernKannada } from '../services/translationService';
import { ImagePreview } from './ImagePreview';
import { RecognitionResults } from './RecognitionResults';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  FloatingHeritageMotif,
  GoldRuleDraw,
  GoldenDustField,
  MUSEUM_SPRING,
} from './motion/HeritageMotion';

interface UploadWorkspaceProps {
  language: Language;
  onSaveToHistory: (record: SavedDocument) => void;
  loadedRecord: SavedDocument | null;
  onClearLoadedRecord: () => void;
  onNotify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 15 * 1024 * 1024;

function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function rotateDataUrlIfNeeded(
  dataUrl: string,
  rotation: number
): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
    if (!match) {
      reject(new Error('Invalid image data format.'));
      return;
    }
    const mimeType = match[1];
    const rawBase64 = match[2];

    if (rotation % 360 === 0) {
      resolve({ base64: rawBase64, mimeType });
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const rad = (rotation * Math.PI) / 180;
      const swap = rotation % 180 !== 0;
      canvas.width = swap ? img.naturalHeight : img.naturalWidth;
      canvas.height = swap ? img.naturalWidth : img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ base64: rawBase64, mimeType });
        return;
      }
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      const outUrl = canvas.toDataURL('image/jpeg', 0.92);
      const outMatch = outUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
      resolve({
        base64: outMatch ? outMatch[2] : rawBase64,
        mimeType: outMatch ? outMatch[1] : mimeType,
      });
    };
    img.onerror = () => resolve({ base64: rawBase64, mimeType });
    img.src = dataUrl;
  });
}

export function UploadWorkspace({
  language,
  onSaveToHistory,
  loadedRecord,
  onClearLoadedRecord,
  onNotify,
}: UploadWorkspaceProps) {
  const copy = getCopy(language);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const selectedFileRef = useRef<File | null>(null);

  const [imageDataUrl, setImageDataUrl] = useState<string>(
    loadedRecord?.imagePreviewDataUrl || ''
  );
  const [fileName, setFileName] = useState<string>(loadedRecord?.fileName || '');
  const [fileSizeBytes, setFileSizeBytes] = useState<number | undefined>(
    loadedRecord?.fileSizeBytes
  );
  const [imageDimensions, setImageDimensions] = useState<
    { width: number; height: number } | undefined
  >(loadedRecord?.imageDimensions);
  const [rotation, setRotation] = useState<number>(0);
  const [periodHint, setPeriodHint] = useState<string>(loadedRecord?.periodHint || '');
  const [ocrProvider, setOcrProvider] = useState<'gemini_experimental' | 'custom'>('gemini_experimental');
  const [translationMode, setTranslationMode] = useState<'balanced' | 'literal' | 'simple'>('balanced');
  const [isDragging, setIsDragging] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [isSavingCorrection, setIsSavingCorrection] = useState(false);
  const [isRetranslating, setIsRetranslating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [backendReachable, setBackendReachable] = useState<'checking' | 'online' | 'offline'>('checking');

  const [backendImageId, setBackendImageId] = useState<string | undefined>(
    loadedRecord?.backendImageId
  );
  const [recognition, setRecognition] = useState<RecognitionResult | null>(
    loadedRecord?.recognition || null
  );
  const [editedText, setEditedText] = useState<string>(
    loadedRecord?.editedText || loadedRecord?.recognition.recognizedText || ''
  );
  const [scholarlyReference, setScholarlyReference] = useState<ScholarlyReferenceInfo | null>(
    loadedRecord?.scholarlyReference ?? loadedRecord?.recognition.scholarlyReference ?? null
  );
  const [translation, setTranslation] = useState<TranslationResult | null>(
    loadedRecord?.translation || null
  );

  const checkHealth = async () => {
    setBackendReachable('checking');
    try {
      const health = await fetchBackendHealth();
      setBackendReachable('online');
      if (health.custom_ocr_model_configured && health.ocr_provider === 'custom') {
        setOcrProvider('custom');
      } else {
        setOcrProvider('gemini_experimental');
      }
      setErrorMessage((prev) => (prev === BACKEND_UNREACHABLE_MESSAGE ? null : prev));
    } catch (err) {
      setBackendReachable('offline');
      if (err instanceof ApiError && err.isUnreachable) {
        setErrorMessage(BACKEND_UNREACHABLE_MESSAGE);
      }
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  const lastLoadedIdRef = useRef<string | null>(loadedRecord?.id || null);
  useEffect(() => {
    if (loadedRecord && loadedRecord.id !== lastLoadedIdRef.current) {
      lastLoadedIdRef.current = loadedRecord.id;
      selectedFileRef.current = null;
      setImageDataUrl(loadedRecord.imagePreviewDataUrl || '');
      setFileName(loadedRecord.fileName);
      setFileSizeBytes(loadedRecord.fileSizeBytes);
      setImageDimensions(loadedRecord.imageDimensions);
      setRotation(0);
      setPeriodHint(loadedRecord.periodHint || '');
      setBackendImageId(loadedRecord.backendImageId);
      setRecognition(loadedRecord.recognition);
      setEditedText(loadedRecord.editedText);
      setScholarlyReference(
        loadedRecord.scholarlyReference ?? loadedRecord.recognition.scholarlyReference ?? null
      );
      setTranslation(loadedRecord.translation);
      setErrorMessage(null);
    }
  }, [loadedRecord]);

  const handleFile = (file: File) => {
    setErrorMessage(null);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorMessage('Please upload a valid JPG, JPEG, PNG, or WEBP image.');
      onNotify('Unsupported file format. Use JPG, PNG, or WEBP.', 'error');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMessage('Image size exceeds the 15 MB limit. Please choose a smaller file.');
      onNotify('File exceeds 15 MB limit.', 'error');
      return;
    }

    selectedFileRef.current = file;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.src = resultUrl;

        setImageDataUrl(resultUrl);
        setFileName(file.name);
        setFileSizeBytes(file.size);
        setRotation(0);
        setBackendImageId(undefined);
        setRecognition(null);
        setEditedText('');
        setScholarlyReference(null);
        setTranslation(null);
        onClearLoadedRecord();
        onNotify(`Loaded ${file.name}`, 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemoveImage = () => {
    if (backendImageId && !recognition) {
      deleteUploadedImage(backendImageId).catch(() => {});
    }
    selectedFileRef.current = null;
    setImageDataUrl('');
    setFileName('');
    setFileSizeBytes(undefined);
    setImageDimensions(undefined);
    setRotation(0);
    setBackendImageId(undefined);
    setRecognition(null);
    setEditedText('');
    setScholarlyReference(null);
    setTranslation(null);
    setErrorMessage(null);
    onClearLoadedRecord();
    onNotify('Studio workspace cleared.', 'info');
  };

  const handleProcessInscription = async () => {
    if (!imageDataUrl) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setTranslation(null);
    setStageIndex(0);

    try {
      const { base64, mimeType } = await rotateDataUrlIfNeeded(imageDataUrl, rotation);
      setStageIndex(1);

      const ocrResult = await recognizeInscription({
        imageBase64: base64,
        mimeType,
        fileName,
        periodHint: periodHint || undefined,
        ocrProvider,
        rotationDegrees: rotation,
        existingImageId: backendImageId,
        file: rotation % 360 === 0 ? selectedFileRef.current || undefined : undefined,
      });

      setBackendReachable('online');
      setStageIndex(2);
      setBackendImageId(ocrResult.imageId);
      setRecognition(ocrResult);
      setEditedText(ocrResult.originalOcrText ?? ocrResult.recognizedText);
      setScholarlyReference(ocrResult.scholarlyReference ?? null);

      if (ocrResult.status === 'failed') {
        const failMsg =
          ocrResult.errorMessage ||
          'Experimental Gemini Vision recognition failed. Review details below.';
        setErrorMessage(failMsg);
        onNotify(failMsg, 'error');
        return;
      }

      if (ocrResult.status === 'model_not_configured') {
        onSaveToHistory({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          backendImageId: ocrResult.imageId,
          recognitionJobId: ocrResult.jobId,
          timestamp: new Date().toISOString(),
          fileName: fileName || 'inscription.jpg',
          fileSizeBytes,
          imageDimensions,
          imagePreviewDataUrl: imageDataUrl,
          periodHint: periodHint || undefined,
          originalOcrText: '',
          recognition: ocrResult,
          editedText: '',
          scholarlyReference: null,
          translation: null,
        });
        const statusMsg =
          'Image uploaded and preprocessed with OpenCV. Select Experimental Gemini Vision or enter Kannada text below to translate.';
        onNotify(statusMsg, 'info');
        return;
      }

      const rawOcr = ocrResult.originalOcrText ?? ocrResult.recognizedText;
      onSaveToHistory({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        backendImageId: ocrResult.imageId,
        recognitionJobId: ocrResult.jobId,
        timestamp: new Date().toISOString(),
        fileName: fileName || 'inscription.jpg',
        fileSizeBytes,
        imageDimensions,
        imagePreviewDataUrl: imageDataUrl,
        periodHint: periodHint || undefined,
        originalOcrText: rawOcr,
        recognition: ocrResult,
        editedText: rawOcr,
        scholarlyReference: ocrResult.scholarlyReference ?? null,
        translation: null,
      });

      const statusMsg = rawOcr.trim()
        ? 'Experimental Gemini Vision transcription completed. Original OCR and editable correction are kept separate below.'
        : 'Image processed cleanly. No clear Kannada inscription characters were detected.';
      onNotify(statusMsg, rawOcr.trim() ? 'success' : 'info');
    } catch (err: unknown) {
      if (err instanceof ApiError && err.isUnreachable) {
        setBackendReachable('offline');
      }
      const msg =
        err instanceof Error
          ? err.message
          : BACKEND_UNREACHABLE_MESSAGE;
      setErrorMessage(msg);
      onNotify(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveCorrection = async () => {
    if (!recognition?.jobId || !editedText.trim()) return;
    setIsSavingCorrection(true);
    setErrorMessage(null);
    try {
      const res = await saveCorrectionAndTranslate(recognition.jobId, {
        correctedText: editedText,
        retranslate: false,
      });
      setBackendReachable('online');
      setRecognition(res.job);
      setEditedText(res.job.correctedText ?? res.job.recognizedText);
      onSaveToHistory({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        backendImageId: res.job.imageId,
        recognitionJobId: res.job.jobId,
        translationId: translation?.translationId,
        timestamp: new Date().toISOString(),
        fileName: fileName || 'inscription.jpg',
        fileSizeBytes,
        imageDimensions,
        imagePreviewDataUrl: imageDataUrl,
        periodHint: periodHint || undefined,
        originalOcrText: res.job.originalOcrText ?? recognition.originalOcrText,
        recognition: res.job,
        editedText: res.job.correctedText ?? editedText,
        scholarlyReference: scholarlyReference ?? res.job.scholarlyReference ?? null,
        translation,
      });
      onNotify('Manual correction saved.', 'success');
    } catch (err: unknown) {
      if (err instanceof ApiError && err.isUnreachable) {
        setBackendReachable('offline');
      }
      const msg = err instanceof Error ? err.message : BACKEND_UNREACHABLE_MESSAGE;
      setErrorMessage(msg);
      onNotify(msg, 'error');
    } finally {
      setIsSavingCorrection(false);
    }
  };

  const handleRetranslate = async () => {
    if (!editedText.trim()) return;
    setIsRetranslating(true);
    setErrorMessage(null);
    try {
      let updatedRecognition = recognition;
      let updatedTranslation: TranslationResult;
      if (recognition?.jobId) {
        const res = await saveCorrectionAndTranslate(recognition.jobId, {
          correctedText: editedText,
          retranslate: true,
          historicalContext: recognition.scriptPeriodEstimate,
          targetLanguage: 'both',
          translationMode,
        });
        updatedRecognition = res.job;
        setRecognition(res.job);
        if (!res.translation) {
          throw new Error('Translation response was not returned.');
        }
        updatedTranslation = res.translation;
      } else {
        updatedTranslation = await translateToModernKannada({
          ancientText: editedText,
          contextNotes: recognition?.scriptPeriodEstimate,
          translationMode,
          targetLanguage: 'both',
        });
      }

      setBackendReachable('online');
      setTranslation(updatedTranslation);
      if (updatedRecognition) {
        onSaveToHistory({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          backendImageId: updatedRecognition.imageId,
          recognitionJobId: updatedRecognition.jobId,
          translationId: updatedTranslation.translationId,
          timestamp: new Date().toISOString(),
          fileName: fileName || 'inscription.jpg',
          fileSizeBytes,
          imageDimensions,
          imagePreviewDataUrl: imageDataUrl,
          periodHint: periodHint || undefined,
          originalOcrText:
            updatedRecognition.originalOcrText ?? recognition?.originalOcrText,
          recognition: updatedRecognition,
          editedText,
          scholarlyReference:
            scholarlyReference ?? updatedRecognition.scholarlyReference ?? null,
          translation: updatedTranslation,
        });
      }
      onNotify('Modern Kannada translation ready.', 'success');
    } catch (err: unknown) {
      if (err instanceof ApiError && err.isUnreachable) {
        setBackendReachable('offline');
      }
      const msg = err instanceof Error ? err.message : BACKEND_UNREACHABLE_MESSAGE;
      setErrorMessage(msg);
      onNotify(msg, 'error');
    } finally {
      setIsRetranslating(false);
    }
  };

  const handleReferenceCompared = (nextRef: ScholarlyReferenceInfo) => {
    setScholarlyReference(nextRef);
    setRecognition((prev) => (prev ? { ...prev, scholarlyReference: nextRef } : prev));
    if (recognition) {
      onSaveToHistory({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        backendImageId: recognition.imageId,
        recognitionJobId: recognition.jobId,
        translationId: translation?.translationId,
        timestamp: new Date().toISOString(),
        fileName: fileName || 'inscription.jpg',
        fileSizeBytes,
        imageDimensions,
        imagePreviewDataUrl: imageDataUrl,
        periodHint: periodHint || undefined,
        originalOcrText: recognition.originalOcrText ?? recognition.recognizedText,
        recognition: { ...recognition, scholarlyReference: nextRef },
        editedText,
        scholarlyReference: nextRef,
        translation,
      });
    }
    onNotify('Scholarly reference attached for review without altering OCR text.', 'info');
  };

  return (
    <section className="heritage-atmosphere min-h-[calc(100vh-140px)] bg-[#F8F3E8] text-[#292821] relative overflow-hidden">
      <ArchitecturalLightRays tone="gold" />
      <GoldenDustField tone="gold" count={8} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="top-12 -right-12 hidden lg:block opacity-55"
        parallaxOffset={54}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 relative z-10">
        {/* Studio Header */}
        <CinematicReveal
          variant="curtain"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C49A45]/30 pb-6"
        >
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
              {language === 'kn' ? 'ಶಾಸನ ಸಂಶೋಧನಾ ಸ್ಟುಡಿಯೋ' : 'Epigraphic Research Studio'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821]">
              {copy.workspace.title}
            </h2>
            <GoldRuleDraw className="h-0.5 w-20 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
            <p
              className={`text-sm sm:text-base text-[#594638] font-medium leading-relaxed ${
                language === 'kn' ? 'font-kannada-sans' : ''
              }`}
            >
              {copy.workspace.subtitle}
            </p>
          </div>

          {(imageDataUrl || recognition) && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleRemoveImage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-xs font-bold text-[#713B36] hover:border-[#A95636] hover:text-[#A95636] transition-colors self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.workspace.resetBtn}</span>
            </motion.button>
          )}
        </CinematicReveal>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleInputChange}
          className="hidden"
        />

        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="flex items-start justify-between gap-3 p-4 rounded-xl border border-[#A95636]/55 bg-[#A95636]/10 text-sm text-[#713B36]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#A95636]" />
              <p className="font-medium">{errorMessage}</p>
            </div>
            {backendReachable === 'offline' && (
              <button
                type="button"
                onClick={() => void checkHealth()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-[#A95636]/50 text-xs font-bold hover:bg-[#A95636]/15 shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            )}
          </motion.div>
        )}

        {/* Drag & Drop Chamber OR Asymmetric Studio Split */}
        {!imageDataUrl ? (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: isDragging ? 1.015 : 1,
            }}
            transition={MUSEUM_SPRING}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative rounded-2xl border-2 border-dashed p-12 sm:p-20 text-center transition-colors heritage-grid-pattern ${
              isDragging
                ? 'border-[#713B36] bg-[#E8D7B8] shadow-xl'
                : 'border-[#C49A45]/60 bg-[#EFE3CD]/75 hover:border-[#A95636]'
            }`}
          >
            <motion.div
              animate={isDragging ? { y: -4, scale: 1.08 } : { y: 0, scale: 1 }}
              transition={MUSEUM_SPRING}
              className="mx-auto w-14 h-14 rounded-xl border border-[#C49A45]/50 bg-[#713B36] flex items-center justify-center text-[#F8F3E8] mb-5 shadow-md"
            >
              <ImagePlus className="w-6 h-6" />
            </motion.div>
            <h3 className="font-display text-2xl font-bold text-[#292821]">
              {copy.workspace.dropTitle}
            </h3>
            <p className="mt-2 text-sm text-[#594638] font-medium">
              {copy.workspace.dropSub}
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => fileInputRef.current?.click()}
              className="heritage-shine mt-7 inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#A95636] to-[#713B36] hover:from-[#944A2D] hover:to-[#5E2F2B] text-[#F8F3E8] text-sm font-bold shadow-md transition-all border border-[#C49A45]/40"
            >
              <Upload className="w-4 h-4" />
              <span>{copy.workspace.browseBtn}</span>
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 cols: Large Optical Viewport */}
            <CinematicReveal variant="slide-left" className="lg:col-span-7">
              <ImagePreview
                imageUrl={imageDataUrl}
                fileName={fileName}
                language={language}
                rotation={rotation}
                onRotateChange={setRotation}
                onApplyCrop={(croppedUrl) => {
                  selectedFileRef.current = null;
                  setBackendImageId(undefined);
                  setImageDataUrl(croppedUrl);
                  onNotify('Applied image crop.', 'info');
                }}
              />
            </CinematicReveal>

            {/* Right 5 cols: Asymmetric Studio Control Console */}
            <CinematicReveal
              variant="slide-right"
              delay={0.08}
              className="lg:col-span-5 rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/90 p-6 space-y-5 shadow-sm"
            >
              <div className="pb-4 border-b border-[#C49A45]/30 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A95636]">
                  Specimen Metadata
                </p>
                <p className="text-sm font-bold text-[#292821] truncate">
                  {fileName}
                </p>
                <p className="text-xs tabular-nums font-semibold text-[#496B50]">
                  {imageDimensions
                    ? `${imageDimensions.width} × ${imageDimensions.height} px`
                    : 'Image loaded'}
                  {fileSizeBytes ? ` · ${formatFileSize(fileSizeBytes)}` : ''}
                  {rotation ? ` · ${rotation}°` : ''}
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="ocr-provider-select"
                  className="block text-xs font-bold uppercase tracking-wider text-[#713B36]"
                >
                  {language === 'kn' ? 'OCR ಗುರುತಿಸುವಿಕೆ ವಿಧಾನ' : 'OCR Recognition Provider'}
                </label>
                <select
                  id="ocr-provider-select"
                  value={ocrProvider}
                  onChange={(e) =>
                    setOcrProvider(e.target.value as 'gemini_experimental' | 'custom')
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] focus:outline-none focus:ring-2 focus:ring-[#C49A45]"
                >
                  <option value="gemini_experimental">
                    Experimental Gemini Vision Recognition
                  </option>
                  <option value="custom">
                    Custom Ancient Kannada OCR (Weights)
                  </option>
                </select>
                <p className="text-[11px] text-[#594638] leading-snug">
                  {ocrProvider === 'gemini_experimental'
                    ? language === 'kn'
                      ? 'ದೃಶ್ಯ AI ಆಧಾರಿತ ಪ್ರಾಯೋಗಿಕ ಲಿಪಿ ಓದುವಿಕೆ (ಪೂರ್ಣ ಪರಿಶೀಲನೆ ಅಗತ್ಯ).'
                      : 'Experimental vision reading while specialized epigraphic weights are in training.'
                    : language === 'kn'
                    ? 'ಕಸ್ಟಮ್ ತರಬೇತಿ ಪಡೆದ ಶಾಸನ OCR ಮಾದರಿ ತೂಕಗಳನ್ನು ಬಳಸುತ್ತದೆ.'
                    : 'Uses configured custom Ancient Kannada OCR weights when installed.'}
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="period-hint-select"
                  className="block text-xs font-bold uppercase tracking-wider text-[#713B36]"
                >
                  {copy.workspace.periodLabel}
                </label>
                <select
                  id="period-hint-select"
                  value={periodHint}
                  onChange={(e) => setPeriodHint(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] focus:outline-none focus:ring-2 focus:ring-[#C49A45]"
                >
                  {copy.workspace.periodOptions.map((opt, idx) => (
                    <option key={opt} value={idx === 0 ? '' : opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="translation-mode-select"
                  className="block text-xs font-bold uppercase tracking-wider text-[#713B36]"
                >
                  {language === 'kn' ? 'ಅನುವಾದ ಶೈಲಿ' : 'Translation Mode'}
                </label>
                <select
                  id="translation-mode-select"
                  value={translationMode}
                  onChange={(e) =>
                    setTranslationMode(e.target.value as 'balanced' | 'literal' | 'simple')
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] focus:outline-none focus:ring-2 focus:ring-[#C49A45]"
                >
                  <option value="balanced">Balanced (Scholarly + Readable)</option>
                  <option value="simple">Simple Modern Kannada</option>
                  <option value="literal">Literal Epigraphic Rendering</option>
                </select>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleProcessInscription}
                disabled={isProcessing}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#A95636] to-[#713B36] hover:from-[#944A2D] hover:to-[#5E2F2B] disabled:opacity-60 text-[#F8F3E8] text-sm font-bold shadow-md transition-all border border-[#C49A45]/40"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{copy.workspace.processing}</span>
                  </>
                ) : (
                  <>
                    <ScanSearch className="w-4 h-4" />
                    <span>{copy.workspace.processBtn}</span>
                  </>
                )}
              </motion.button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-bold text-[#292821] hover:border-[#713B36] transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{copy.workspace.replaceBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={isProcessing}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-bold text-[#A95636] hover:border-[#A95636] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{copy.workspace.removeBtn}</span>
                </button>
              </div>

              {/* Optical Analysis Progress Stages */}
              <AnimatePresence>
                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28 }}
                    className="overflow-hidden pt-4 border-t border-[#C49A45]/30 space-y-2.5"
                  >
                    {copy.workspace.stages.map((stage, idx) => {
                      const done = idx < stageIndex;
                      const active = idx === stageIndex;
                      return (
                        <motion.div
                          key={stage}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`flex items-center gap-2.5 text-xs ${
                            active
                              ? 'text-[#713B36] font-bold'
                              : done
                              ? 'text-[#496B50] line-through'
                              : 'text-[#594638]/55'
                          }`}
                        >
                          <motion.span
                            animate={active ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                            transition={
                              active
                                ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                                : undefined
                            }
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              active
                                ? 'bg-[#A95636]'
                                : done
                                ? 'bg-[#496B50]'
                                : 'bg-[#C49A45]/40'
                            }`}
                          />
                          <span className={language === 'kn' ? 'font-kannada-sans' : ''}>
                            {stage}
                          </span>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </CinematicReveal>
          </div>
        )}

        {recognition && (
          <CinematicReveal variant="rise" delay={0.06}>
            <RecognitionResults
              recognition={recognition}
              editedText={editedText}
              onEditedTextChange={setEditedText}
              onSaveCorrection={handleSaveCorrection}
              isSavingCorrection={isSavingCorrection}
              onRetranslate={handleRetranslate}
              isTranslating={isRetranslating}
              hasTranslation={Boolean(translation)}
              translation={translation}
              fileName={fileName}
              onReferenceCompared={handleReferenceCompared}
              language={language}
              onNotify={onNotify}
            />
          </CinematicReveal>
        )}
      </div>
    </section>
  );
}
