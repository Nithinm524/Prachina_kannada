import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  Language,
  RecognitionResult,
  TranslationResult,
  WordMeaning,
} from '../types/inscription';
import { getCopy } from '../data/translations';
import { downloadBackendExport } from '../services/apiClient';
import { buildCombinedReport, downloadTextFile } from '../services/exportService';
import { SpeakSnippetButton, SpeechCadenceToggle } from './common/SpeakSnippetButton';
import { WordExplanation } from './WordExplanation';

interface TranslationWorkspaceProps {
  fileName: string;
  originalText: string;
  recognition: RecognitionResult;
  translation: TranslationResult;
  language: Language;
  onSaveTranslation?: () => void;
  onResetText?: () => void;
  onNotify?: (text: string, type?: 'success' | 'info' | 'error') => void;
}

function highlightTerm(text: string, term: string | undefined, tone: 'gold' | 'mint'): ReactNode {
  if (!term || !term.trim()) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'g'));
  return parts.map((part, idx) =>
    part === term ? (
      <mark
        key={idx}
        className={`rounded px-1 py-0.5 transition-colors ${
          tone === 'gold'
            ? 'bg-[#C49A45]/30 text-[#292821] ring-1 ring-[#C49A45]/70'
            : 'bg-[#496B50]/20 text-[#292821] ring-1 ring-[#496B50]/60'
        }`}
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function TranslationWorkspace({
  fileName,
  originalText,
  recognition,
  translation,
  language,
  onSaveTranslation,
  onResetText,
  onNotify,
}: TranslationWorkspaceProps) {
  const copy = getCopy(language);
  const [copied, setCopied] = useState(false);
  const [showEnglish, setShowEnglish] = useState(true);
  const [activeWord, setActiveWord] = useState<WordMeaning | null>(null);

  const baseName = fileName.replace(/\.[^/.]+$/, '') || 'inscription';

  const exportPayload = {
    title: baseName,
    original_text: originalText,
    modern_kannada: translation.modernKannada,
    explanation_kannada: translation.explanationKannada,
    english_summary: translation.englishSummary,
    script_period_estimate: recognition.scriptPeriodEstimate,
    confidence_note: recognition.confidenceNote,
    epigraphic_notes: recognition.epigraphicNotes,
    damaged_portions: recognition.damagedPortions,
    uncertain_segments: recognition.uncertainSegments,
    word_by_word: translation.wordByWord,
    sentence_explanations: translation.sentenceExplanations,
    uncertainty_notes: translation.uncertainInterpretations,
  };

  const handleCopyAll = async () => {
    const combined = `${copy.results.sectionA}\n${originalText}\n\n${copy.results.sectionB}\n${translation.modernKannada}\n\n${copy.results.sectionC}\n${translation.explanationKannada}`;
    try {
      await navigator.clipboard.writeText(combined);
      setCopied(true);
      onNotify?.('Copied translation to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Unable to access clipboard.', 'error');
    }
  };

  const handleDownloadRecognized = async () => {
    const fname = `${baseName}-ancient-kannada.txt`;
    try {
      await downloadBackendExport('txt-recognized', exportPayload, fname);
    } catch {
      downloadTextFile(fname, originalText);
    }
    onNotify?.('Downloaded recognized text (.txt).', 'success');
  };

  const handleDownloadModern = async () => {
    const fname = `${baseName}-modern-kannada.txt`;
    try {
      await downloadBackendExport('txt-modern', exportPayload, fname);
    } catch {
      downloadTextFile(fname, translation.modernKannada);
    }
    onNotify?.('Downloaded modern Kannada translation (.txt).', 'success');
  };

  const handleDownloadReport = async () => {
    const fname = `${baseName}-full-report.txt`;
    try {
      await downloadBackendExport('report', exportPayload, fname);
    } catch {
      const report = buildCombinedReport(fileName, originalText, recognition, translation);
      downloadTextFile(fname, report);
    }
    onNotify?.('Downloaded combined report (.txt).', 'success');
  };

  const handleDownloadJson = async () => {
    const fname = `${baseName}-epigraphy.json`;
    try {
      await downloadBackendExport('json', exportPayload, fname);
      onNotify?.('Downloaded structured JSON export.', 'success');
    } catch {
      downloadTextFile(fname, JSON.stringify(exportPayload, null, 2));
      onNotify?.('Downloaded structured JSON export.', 'success');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-6 space-y-6 shadow-sm"
    >
      {/* Header & Export Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C49A45]/30 pb-4">
        <div className="space-y-1">
          <h3 className="font-display text-2xl font-bold text-[#292821]">
            {copy.results.translationTitle}
          </h3>
          {translation.isExperimentalAi && (
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#A95636]">
              <Sparkles className="w-3 h-3" />
              <span>
                {translation.disclaimer ||
                  (language === 'kn'
                    ? 'ಪ್ರಾಯೋಗಿಕ AI ವಿದ್ವತ್ಪೂರ್ಣ ವ್ಯಾಖ್ಯಾನ — ಶಾಸನ ಮೂಲಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.'
                    : 'Experimental AI scholarly interpretation — verify against published epigraphic editions.')}
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SpeechCadenceToggle language={language} />

          {onSaveTranslation && (
            <button
              type="button"
              onClick={onSaveTranslation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-bold text-[#713B36] hover:border-[#A95636] transition-colors whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{copy.results.saveTranslation}</span>
            </button>
          )}

          {onResetText && (
            <button
              type="button"
              onClick={onResetText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-semibold text-[#594638] hover:border-[#A95636] hover:text-[#A95636] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.results.resetTranslation}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-semibold text-[#292821] hover:border-[#496B50] transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#496B50]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? copy.results.copied : copy.results.copyAll}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadRecognized}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-semibold text-[#292821] hover:border-[#713B36] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{copy.results.downloadRecognized}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadModern}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-semibold text-[#292821] hover:border-[#713B36] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{copy.results.downloadModern}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-xs font-semibold text-[#292821] hover:border-[#496B50] transition-colors whitespace-nowrap shrink-0"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#C49A45] hover:bg-[#B28937] text-[#292821] text-xs font-bold transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{copy.results.downloadReport}</span>
          </button>
        </div>
      </div>

      {/* Dual-Pane Ancient vs Modern with Gold Divider */}
      <div className="rounded-xl border border-[#C49A45]/45 bg-[#F8F3E8] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-11">
          <div className="lg:col-span-5 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold tracking-wider uppercase text-[#A95636]">
                {copy.results.sectionA}
              </h4>
              <SpeakSnippetButton
                snippetId={`tw-${baseName}-ancient`}
                text={originalText}
                language={language}
                labelEn="Listen Ancient"
                labelKn="ಪ್ರಾಚೀನ ಕೇಳಿ"
                tone="terracotta"
              />
            </div>
            <p className="font-kannada text-lg sm:text-xl text-[#292821] whitespace-pre-wrap leading-loose font-medium">
              {highlightTerm(originalText, activeWord?.ancient, 'gold')}
            </p>
          </div>

          <div className="lg:col-span-1 flex items-center justify-center py-2 lg:py-6">
            <div className="w-full h-px lg:w-px lg:h-full bg-gradient-to-b from-transparent via-[#C49A45] to-transparent" />
          </div>

          <div className="lg:col-span-5 p-6 space-y-3 bg-[#EFE3CD]/55">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold tracking-wider uppercase text-[#496B50]">
                {copy.results.sectionB}
              </h4>
              <SpeakSnippetButton
                snippetId={`tw-${baseName}-modern`}
                text={translation.modernKannada}
                language={language}
                labelEn="Listen Modern"
                labelKn="ಆಧುನಿಕ ಕೇಳಿ"
                tone="olive"
              />
            </div>
            <p className="font-kannada text-lg sm:text-xl text-[#292821] whitespace-pre-wrap leading-loose">
              {highlightTerm(translation.modernKannada, activeWord?.modernKannada, 'mint')}
            </p>
            {translation.literalTranslation &&
              translation.literalTranslation !== translation.modernKannada && (
                <div className="pt-3 border-t border-[#C49A45]/25 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#A95636]">
                      {language === 'kn' ? 'ಅಕ್ಷರಶಃ ರೂಪ (Literal)' : 'Literal Rendering'}
                    </p>
                    <SpeakSnippetButton
                      snippetId={`tw-${baseName}-literal`}
                      text={translation.literalTranslation}
                      language={language}
                      variant="icon"
                      tone="terracotta"
                    />
                  </div>
                  <p className="font-kannada text-sm text-[#594638]">
                    {translation.literalTranslation}
                  </p>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Explanation + Optional English View */}
      <div className="p-5 rounded-xl bg-[#F8F3E8] border border-[#C49A45]/35 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h4 className="text-xs font-bold tracking-wider uppercase text-[#713B36]">
              {copy.results.sectionC}
            </h4>
            <SpeakSnippetButton
              snippetId={`tw-${baseName}-explanation`}
              text={translation.explanationKannada}
              language={language}
              variant="icon"
              tone="terracotta"
            />
          </div>
          {translation.englishSummary && (
            <button
              type="button"
              onClick={() => setShowEnglish((prev) => !prev)}
              className="text-xs font-bold text-[#496B50] hover:underline"
            >
              {showEnglish ? copy.results.hideEnglish : copy.results.showEnglish}
            </button>
          )}
        </div>

        <p className="font-kannada text-base text-[#292821] whitespace-pre-wrap leading-loose">
          {translation.explanationKannada}
        </p>

        {showEnglish && translation.englishSummary && (
          <div className="pt-4 border-t border-[#C49A45]/25">
            <p className="text-xs font-bold text-[#713B36] mb-1">
              {copy.results.englishSummary}
            </p>
            <p className="text-sm text-[#594638] leading-relaxed">
              {translation.englishSummary}
            </p>
          </div>
        )}
      </div>

      {/* Sentence-Level Explanations */}
      {translation.sentenceExplanations && translation.sentenceExplanations.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-display text-lg font-bold text-[#292821]">
            {copy.results.sentenceBreakdown}
          </h4>
          <div className="space-y-3">
            {translation.sentenceExplanations.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-[#C49A45]/35 bg-[#F8F3E8] space-y-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-kannada font-bold text-base text-[#713B36]">
                    {item.ancientLine}
                  </p>
                  <SpeakSnippetButton
                    snippetId={`tw-${baseName}-sent-anc-${idx}`}
                    text={item.ancientLine}
                    language={language}
                    variant="icon"
                    tone="terracotta"
                  />
                </div>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-kannada text-sm font-semibold text-[#496B50]">
                    → {item.modernKannada}
                  </p>
                  <SpeakSnippetButton
                    snippetId={`tw-${baseName}-sent-mod-${idx}`}
                    text={item.modernKannada}
                    language={language}
                    variant="icon"
                    tone="olive"
                  />
                </div>
                <p className="text-xs text-[#594638] leading-relaxed">
                  {language === 'kn' ? item.explanationKannada : item.explanationEnglish}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {translation.uncertainInterpretations.length > 0 && (
        <div className="p-4 rounded-xl border border-[#A95636]/45 bg-[#A95636]/10 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[#A95636] mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#713B36]">
              {copy.results.uncertainInterpretations}
            </p>
            <ul className="text-sm text-[#292821] list-disc list-inside space-y-1">
              {translation.uncertainInterpretations.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <WordExplanation
        words={translation.wordByWord}
        language={language}
        activeWord={activeWord}
        onHoverWord={setActiveWord}
      />
    </motion.div>
  );
}
