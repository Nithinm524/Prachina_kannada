import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Archive, ArrowUpRight, Clock, FileJson, Heart, Loader2, MessageSquare, Trash2 } from 'lucide-react';
import type { SavedDocument, Language } from '../types/inscription';
import { HISTORICAL_INSCRIPTIONS } from '../data/inscriptions';
import { getCopy } from '../data/translations';
import { exportHistoryAsJson, exportHistoryAsZip } from '../utils/backupExport';
import { ConfirmDialog } from './layout/ConfirmDialog';
import {
  CinematicReveal,
  Exhibition3DCard,
  FloatingHeritageMotif,
  GoldRuleDraw,
  GoldenDustField,
  HERITAGE_EASE,
  ScrollDepthStage,
} from './motion/HeritageMotion';

interface HistoryProps {
  records: SavedDocument[];
  favouriteIds: string[];
  language: Language;
  onOpenRecord: (record: SavedDocument) => void;
  onOpenChat: (record: SavedDocument) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onOpenLibraryInscription: (id: string) => void;
  onToggleFavourite: (id: string) => void;
  onNotify?: (text: string, type?: 'success' | 'info' | 'error') => void;
}


export function History({
  records,
  favouriteIds,
  language,
  onOpenRecord,
  onOpenChat,
  onDeleteRecord,
  onClearAll,
  onOpenLibraryInscription,
  onToggleFavourite,
  onNotify,
}: HistoryProps) {
  const copy = getCopy(language);
  const [activeTab, setActiveTab] = useState<'recent' | 'favourites'>('recent');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exportingKind, setExportingKind] = useState<'json' | 'zip' | null>(null);

  const favouriteInscriptions = HISTORICAL_INSCRIPTIONS.filter((ins) =>
    favouriteIds.includes(ins.id)
  );

  const canExportBackup = records.length > 0 || favouriteIds.length > 0;

  const handleExportJson = async () => {
    setExportingKind('json');
    try {
      await exportHistoryAsJson(records, favouriteIds);
      onNotify?.(
        language === 'kn'
          ? 'ಸ್ಥಳೀಯ JSON ಬ್ಯಾಕಪ್ ಡೌನ್‌ಲೋಡ್ ಪ್ರಾರಂಭವಾಗಿದೆ.'
          : 'History exported as local JSON backup.',
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to export JSON backup.';
      onNotify?.(msg, 'error');
    } finally {
      setExportingKind(null);
    }
  };

  const handleExportZip = async () => {
    setExportingKind('zip');
    try {
      await exportHistoryAsZip(records, favouriteIds);
      onNotify?.(
        language === 'kn'
          ? 'ಸ್ಥಳೀಯ ZIP ಬ್ಯಾಕಪ್ ಆರ್ಕೈವ್ ಡೌನ್‌ಲೋಡ್ ಪ್ರಾರಂಭವಾಗಿದೆ.'
          : 'History exported as local ZIP archive.',
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to export ZIP backup.';
      onNotify?.(msg, 'error');
    } finally {
      setExportingKind(null);
    }
  };

  return (
    <section className="heritage-atmosphere min-h-screen bg-[#F8F3E8] text-[#292821] relative overflow-hidden">
      <GoldenDustField tone="gold" count={7} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="top-10 -right-12 hidden md:block opacity-55"
        parallaxOffset={52}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#C49A45]/30 pb-6">
          <CinematicReveal variant="slide-left" className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
              {language === 'kn' ? 'ಸಂಶೋಧನಾ ದಾಖಲೆಗಳು' : 'Personal Archive'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821] mt-1">
              {copy.history.title}
            </h2>
            <GoldRuleDraw className="h-0.5 w-20 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
            <p className="mt-2 text-sm text-[#594638] font-medium">
              {copy.history.subtitle}
            </p>
          </CinematicReveal>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => void handleExportJson()}
              disabled={!canExportBackup || exportingKind !== null}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-xs font-bold text-[#713B36] hover:bg-[#E8D7B8] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              {exportingKind === 'json' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileJson className="w-3.5 h-3.5 text-[#A95636]" />
              )}
              <span>{exportingKind === 'json' ? copy.history.exporting : copy.history.exportJson}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportZip()}
              disabled={!canExportBackup || exportingKind !== null}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#496B50]/45 bg-[#496B50]/12 text-xs font-bold text-[#496B50] hover:bg-[#496B50]/20 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              {exportingKind === 'zip' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Archive className="w-3.5 h-3.5" />
              )}
              <span>{exportingKind === 'zip' ? copy.history.exporting : copy.history.exportZip}</span>
            </button>

            {activeTab === 'recent' && records.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="text-xs font-bold text-[#A95636] hover:underline transition-colors ml-1 whitespace-nowrap shrink-0"
              >
                {copy.history.clearAll}
              </button>
            )}
          </div>
        </div>

        {/* Tabs with Shared Spring Pill */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#C49A45]/40 bg-[#EFE3CD]">
          <button
            type="button"
            onClick={() => setActiveTab('recent')}
            className={`relative inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'recent'
                ? 'text-[#F8F3E8]'
                : 'text-[#594638] hover:text-[#292821]'
            }`}
          >
            {activeTab === 'recent' && (
              <motion.span
                layoutId="history-tab-pill"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs -z-0"
              />
            )}
            <Clock className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">
              {copy.history.recentTab} ({records.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('favourites')}
            className={`relative inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'favourites'
                ? 'text-[#F8F3E8]'
                : 'text-[#594638] hover:text-[#292821]'
            }`}
          >
            {activeTab === 'favourites' && (
              <motion.span
                layoutId="history-tab-pill"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs -z-0"
              />
            )}
            <Heart className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">
              {copy.history.favouritesTab} ({favouriteInscriptions.length})
            </span>
          </button>
        </div>

        <AnimatePresence mode="wait">
        {activeTab === 'recent' && (
          <motion.div
            key="recent"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: HERITAGE_EASE }}
          >
            {records.length === 0 ? (
              <p className="text-sm text-[#594638] py-8">
                {copy.history.empty}
              </p>
            ) : (
              <ScrollDepthStage className="heritage-perspective grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {records.map((item, idx) => {
                  const origText = (
                    item.originalOcrText ??
                    item.recognition.originalOcrText ??
                    item.recognition.recognizedText ??
                    ''
                  ).trim();
                  const corrText = (item.editedText || '').trim();
                  const refInfo = item.scholarlyReference ?? item.recognition.scholarlyReference;
                  const layerLabels: string[] = [];
                  if (origText) layerLabels.push(language === 'kn' ? 'ಮೂಲ OCR' : 'Original OCR');
                  if (corrText && corrText !== origText) {
                    layerLabels.push(language === 'kn' ? 'ತಿದ್ದುಪಡಿ' : 'Corrected');
                  }
                  if (refInfo?.referenceText) {
                    layerLabels.push(language === 'kn' ? 'ಆಧಾರ ಪಠ್ಯ' : 'Reference');
                  }

                  return (
                    <Exhibition3DCard
                      key={item.id}
                      delay={(idx % 3) * 0.06}
                      hoverY={-6}
                      className="heritage-shine rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md hover:border-[#A95636] transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        {item.imagePreviewDataUrl ? (
                          <img
                            src={item.imagePreviewDataUrl}
                            alt={item.fileName}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-lg object-cover border border-[#C49A45]/50 shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-[#E8D7B8] border border-[#C49A45]/40 shrink-0" />
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-[#292821] truncate">
                            {item.fileName}
                          </p>
                          <p className="text-xs text-[#A95636] font-semibold mt-0.5">
                            {item.isSavedTranslation ? 'Saved Translation · ' : 'Processed · '}
                            {new Date(item.timestamp).toLocaleDateString()}
                          </p>
                          {layerLabels.length > 0 && (
                            <p className="text-[11px] font-bold text-[#496B50] mt-1">
                              {layerLabels.join(' · ')}
                            </p>
                          )}
                          <p className="font-kannada text-xs text-[#594638] line-clamp-2 mt-1.5">
                            {item.editedText || item.recognition.recognizedText}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#C49A45]/25">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenRecord(item)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#713B36] hover:underline"
                          >
                            <span>{copy.history.openBtn}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenChat(item)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#496B50] hover:underline"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{language === 'kn' ? 'ಚಾಟ್ Q&A' : 'AI Q&A'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteRecord(item.id)}
                          aria-label={`Delete ${item.fileName}`}
                          className="p-1.5 text-[#594638]/70 hover:text-[#A95636] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </Exhibition3DCard>
                  );
                })}
              </ScrollDepthStage>
            )}
          </motion.div>
        )}

        {activeTab === 'favourites' && (
          <motion.div
            key="favourites"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: HERITAGE_EASE }}
          >
            {favouriteInscriptions.length === 0 ? (
              <p className="text-sm text-[#594638] py-8">
                {copy.history.noFavourites}
              </p>
            ) : (
              <ScrollDepthStage className="heritage-perspective grid grid-cols-1 md:grid-cols-2 gap-6">
                {favouriteInscriptions.map((ins, idx) => (
                  <Exhibition3DCard
                    key={ins.id}
                    delay={(idx % 2) * 0.06}
                    hoverY={-6}
                    className="heritage-shine rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-6 flex items-start justify-between gap-4 shadow-sm hover:shadow-md hover:border-[#A95636] transition-colors"
                  >
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-[#A95636]">
                        {ins.periodEn} · {ins.dynastyEn}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-[#292821]">
                        {ins.titleEn}
                      </h3>
                      <p className="font-kannada text-sm font-semibold text-[#713B36]">
                        {ins.titleKn}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenLibraryInscription(ins.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#496B50] hover:underline pt-2"
                      >
                        <span>{copy.library.viewDetails}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavourite(ins.id)}
                      aria-label="Remove from favourites"
                      className="p-2 rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#C49A45]"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </Exhibition3DCard>
                ))}
              </ScrollDepthStage>
            )}
          </motion.div>
        )}
        </AnimatePresence>

        <ConfirmDialog
          open={confirmOpen}
          title="Clear Local History?"
          description="This will remove all saved recognition records and translations stored in this browser."
          confirmLabel="Clear All"
          cancelLabel="Cancel"
          onConfirm={() => {
            onClearAll();
            setConfirmOpen(false);
          }}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </section>
  );
}
