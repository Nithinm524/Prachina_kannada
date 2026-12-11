import { useEffect, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import type {
  Language,
  NavSection,
  SavedDocument,
  ToastMessage,
} from './types/inscription';
import {
  clearAllHistory,
  deleteHistoryRecord,
  loadHistory,
  loadUserPreferences,
  saveHistoryRecord,
  saveUserPreferences,
} from './services/historyService';
import {
  clearHistoryApi,
  createHistoryApi,
  deleteHistoryApi,
  fetchHistoryApi,
  resolveBackendUrl,
} from './services/apiClient';
import { Navbar } from './components/Navbar';
import { EmbersPrachinaHomePage } from './components/home/EmbersPrachinaHomePage';
import { InteractiveInscriptionViewer } from './components/home/InteractiveInscriptionViewer';
import { AncientKannadaJourney } from './components/home/AncientKannadaJourney';
import { KarnatakaDistricts } from './components/home/KarnatakaDistricts';
import { LivingTraditions } from './components/home/LivingTraditions';
import { HeritageGallery } from './components/home/HeritageGallery';
import { UploadWorkspace } from './components/UploadWorkspace';
import { InscriptionLibrary } from './components/InscriptionLibrary';
import { KannadaLearning } from './components/KannadaLearning';
import { History } from './components/History';
import { DocumentChatWorkspace } from './components/DocumentChatWorkspace';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/layout/ToastContainer';
import { stopKannadaSpeech } from './hooks/useKannadaSpeech';

export default function App() {
  const initialPrefs = loadUserPreferences();
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [favouriteIds, setFavouriteIds] = useState<string[]>(
    initialPrefs.favouriteInscriptionIds
  );
  const [historyRecords, setHistoryRecords] = useState<SavedDocument[]>(() => loadHistory());
  const [loadedRecord, setLoadedRecord] = useState<SavedDocument | null>(null);
  const [chatRecord, setChatRecord] = useState<SavedDocument | null>(null);
  const [selectedLibraryId, setSelectedLibraryId] = useState<string | null>(null);
  const [libraryViewMode, setLibraryViewMode] = useState<'grid' | 'list' | 'timeline'>('grid');
  const [learningTab, setLearningTab] = useState<'vocab' | 'expressions' | 'script'>('vocab');
  const [headerVisible, setHeaderVisible] = useState(true);
  const [introAlreadyPlayed, setIntroAlreadyPlayed] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    let active = true;
    fetchHistoryApi()
      .then((items) => {
        if (!active || items.length === 0) return;
        setHistoryRecords((prev) => {
          const localByDocId = new Map(
            prev.filter((p) => p.backendDocId).map((p) => [p.backendDocId, p])
          );
          const merged: SavedDocument[] = items.map((item) => {
            const existing = localByDocId.get(item.id);
            if (existing) return existing;
            const rec = (item.recognition || {}) as Record<string, unknown>;
            const tr = (item.translation || null) as Record<string, unknown> | null;
            const imageId = item.image_id || undefined;
            const origOcr = String(rec.original_ocr_text || rec.extracted_text || '');
            const corrected = rec.corrected_text != null ? String(rec.corrected_text) : null;
            const rawLineEntries = Array.isArray(rec.line_entries)
              ? (rec.line_entries as Array<Record<string, unknown>>).map((le, idx) => ({
                  lineNumber: Number(le.line_number || idx + 1),
                  text: String(le.text || ''),
                  uncertainCharacters: Array.isArray(le.uncertain_characters)
                    ? (le.uncertain_characters as string[])
                    : [],
                  damaged: Boolean(le.damaged),
                  notes: String(le.notes || ''),
                }))
              : [];
            const rawRef = rec.scholarly_reference as Record<string, unknown> | null | undefined;
            const mappedRef = rawRef
              ? {
                  referenceId: String(rawRef.reference_id || ''),
                  title: String(rawRef.title || ''),
                  sourceAttribution: String(rawRef.source_attribution || ''),
                  referenceText: String(rawRef.reference_text || ''),
                  comparedTarget:
                    rawRef.compared_target === 'corrected' ? ('corrected' as const) : ('original_ocr' as const),
                }
              : null;

            return {
              id: item.id,
              backendDocId: item.id,
              backendImageId: imageId,
              recognitionJobId: item.recognition_job_id || undefined,
              translationId: item.translation_id || undefined,
              timestamp: item.updated_at || item.created_at,
              fileName: item.image_info?.original_filename || item.title,
              fileSizeBytes: item.image_info?.file_size_bytes,
              imageDimensions: item.image_info
                ? { width: item.image_info.width, height: item.image_info.height }
                : undefined,
              imagePreviewDataUrl: imageId
                ? resolveBackendUrl(`/api/v1/images/${imageId}/variants/original`)
                : '',
              originalOcrText: origOcr,
              recognition: {
                jobId: item.recognition_job_id || undefined,
                imageId,
                status: (rec.status as SavedDocument['recognition']['status']) || 'completed',
                providerName: String(rec.provider_name || ''),
                modelName: rec.model_name ? String(rec.model_name) : null,
                isExperimental: Boolean(rec.is_experimental),
                isInscriptionDetected: Boolean(rec.is_inscription_detected),
                imageSourceType:
                  (rec.image_source_type as SavedDocument['recognition']['imageSourceType']) || 'unknown',
                imageSourceWarnings: Array.isArray(rec.image_source_warnings)
                  ? (rec.image_source_warnings as string[])
                  : [],
                originalOcrText: origOcr,
                recognizedText: corrected ?? origOcr,
                correctedText: corrected,
                recognizedLines: Array.isArray(rec.recognized_lines)
                  ? (rec.recognized_lines as string[])
                  : [],
                lineEntries: rawLineEntries,
                scholarlyReference: mappedRef,
                scriptPeriodEstimate: String(rec.script_period_estimate || 'Undetermined'),
                confidenceNote: 'Loaded from backend archive.',
                uncertainSegments: (rec.uncertain_segments as SavedDocument['recognition']['uncertainSegments']) || [],
                damagedPortions: (rec.damaged_portions as string[]) || [],
                epigraphicNotes: String(rec.epigraphic_notes || ''),
              },
              editedText: corrected ?? (item.notes ? String(item.notes) : origOcr),
              scholarlyReference: mappedRef,
              translation: tr
                ? {
                    translationId: String(tr.translation_id || ''),
                    modernKannada: String(tr.modern_kannada || ''),
                    literalTranslation: String(tr.literal_translation || ''),
                    explanationKannada: String(tr.interpretive_explanation || ''),
                    englishSummary: String(tr.english_translation || ''),
                    sentenceExplanations: [],
                    wordByWord: [],
                    uncertainInterpretations: (tr.uncertainty_notes as string[]) || [],
                    providerName: String(tr.provider_name || ''),
                    isExperimentalAi: Boolean(tr.is_experimental_ai),
                  }
                : null,
              isSavedTranslation: true,
              isFavourite: item.is_favourite,
            };
          });
          const syncedIds = new Set(merged.map((m) => m.backendDocId));
          const localOnly = prev.filter((p) => !p.backendDocId || !syncedIds.has(p.backendDocId));
          return [...merged, ...localOnly].slice(0, 25);
        });
      })
      .catch(() => {
        // Offline / backend not running: keep local history seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveUserPreferences({
      language,
      theme: 'dark',
      favouriteInscriptionIds: favouriteIds,
    });
  }, [language, favouriteIds]);

  const notify = (text: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const handleNavigate = (section: NavSection) => {
    stopKannadaSpeech();
    if (section !== 'workspace') {
      setChatRecord(null);
    }
    if (section !== 'library') {
      setLibraryViewMode('grid');
    }
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreHalmidi = () => {
    setSelectedLibraryId('halmidi-shasana');
    setLibraryViewMode('grid');
    handleNavigate('library');
  };

  const handleOpenDynastyTimeline = () => {
    setSelectedLibraryId(null);
    setLibraryViewMode('timeline');
    setActiveSection('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLearning = (tab?: 'vocab' | 'expressions' | 'script') => {
    setLearningTab(tab || 'vocab');
    handleNavigate('learning');
  };

  const handleSelectInscription = (id: string) => {
    setSelectedLibraryId(id);
    setLibraryViewMode('grid');
    handleNavigate('library');
  };

  const handleToggleFavourite = (id: string) => {
    setFavouriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      notify(exists ? 'Removed from favourites.' : 'Added to favourites.', 'info');
      return next;
    });
  };

  const handleSaveHistory = (record: SavedDocument) => {
    setHistoryRecords(saveHistoryRecord(record));
    createHistoryApi({
      title: record.fileName,
      image_id: record.backendImageId || record.recognition.imageId || null,
      recognition_job_id: record.recognitionJobId || record.recognition.jobId || null,
      translation_id: record.translationId || record.translation?.translationId || null,
      is_favourite: Boolean(record.isFavourite),
      notes: record.editedText || null,
    })
      .then((created) => {
        const synced = { ...record, backendDocId: created.id };
        setHistoryRecords(saveHistoryRecord(synced));
      })
      .catch(() => {});
  };

  const handleOpenRecord = (record: SavedDocument) => {
    setLoadedRecord(record);
    handleNavigate('read');
  };

  const handleDeleteRecord = (id: string) => {
    const target = historyRecords.find((r) => r.id === id);
    setHistoryRecords(deleteHistoryRecord(id));
    if (target?.backendDocId) {
      deleteHistoryApi(target.backendDocId).catch(() => {});
    }
    notify('Deleted item from history.', 'info');
  };

  const handleClearHistory = () => {
    setHistoryRecords(clearAllHistory());
    clearHistoryApi().catch(() => {});
    notify('Cleared workspace history.', 'info');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col antialiased">
        {activeSection !== 'home' && (
          <Navbar
            activeSection={activeSection}
            onNavigate={handleNavigate}
            language={language}
            onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'kn' : 'en'))}
            headerVisible={true}
          />
        )}

        <main className={`flex-1 ${activeSection !== 'home' ? 'pt-16 bg-[#F8F3E8] text-[#292821]' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {activeSection === 'home' && (
                <EmbersPrachinaHomePage
                  language={language}
                  onNavigate={handleNavigate}
                  onExploreHalmidi={handleExploreHalmidi}
                  onOpenLearning={handleOpenLearning}
                  onOpenDynastyTimeline={handleOpenDynastyTimeline}
                  onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'kn' : 'en'))}
                />
              )}

              {activeSection === 'inscriptions' && (
                <div className="bg-[#F8F3E8] text-[#292821]">
                  <InteractiveInscriptionViewer
                    language={language}
                    onStartUpload={() => handleNavigate('read')}
                    onExploreHalmidi={handleExploreHalmidi}
                    onOpenLearning={() => handleOpenLearning('vocab')}
                    onOpenLibrary={() => handleNavigate('library')}
                    onSelectInscription={handleSelectInscription}
                  />
                  <InscriptionLibrary
                    language={language}
                    initialSelectedId={selectedLibraryId}
                    initialViewMode={libraryViewMode}
                    onClearInitialSelected={() => setSelectedLibraryId(null)}
                    favouriteIds={favouriteIds}
                    onToggleFavourite={handleToggleFavourite}
                  />
                </div>
              )}

              {activeSection === 'districts' && (
                <div className="bg-[#F8F3E8] text-[#292821]">
                  <KarnatakaDistricts language={language} />
                </div>
              )}

              {activeSection === 'traditions' && (
                <div className="bg-[#F8F3E8] text-[#292821]">
                  <LivingTraditions language={language} />
                </div>
              )}

              {activeSection === 'heritage' && (
                <div className="bg-[#F8F3E8] text-[#292821]">
                  <AncientKannadaJourney language={language} />
                  <HeritageGallery language={language} />
                </div>
              )}

              {activeSection === 'read' && (
                <UploadWorkspace
                  language={language}
                  onSaveToHistory={handleSaveHistory}
                  loadedRecord={loadedRecord}
                  onClearLoadedRecord={() => setLoadedRecord(null)}
                  onNotify={notify}
                />
              )}

              {activeSection === 'library' && (
                <InscriptionLibrary
                  language={language}
                  initialSelectedId={selectedLibraryId}
                  initialViewMode={libraryViewMode}
                  onClearInitialSelected={() => setSelectedLibraryId(null)}
                  favouriteIds={favouriteIds}
                  onToggleFavourite={handleToggleFavourite}
                />
              )}

              {activeSection === 'learning' && (
                <KannadaLearning language={language} initialTab={learningTab} />
              )}

              {activeSection === 'workspace' &&
                (chatRecord ? (
                  <DocumentChatWorkspace
                    document={chatRecord}
                    language={language}
                    onBack={() => setChatRecord(null)}
                    onNotify={notify}
                  />
                ) : (
                  <History
                    records={historyRecords}
                    favouriteIds={favouriteIds}
                    language={language}
                    onOpenRecord={handleOpenRecord}
                    onOpenChat={(rec) => setChatRecord(rec)}
                    onDeleteRecord={handleDeleteRecord}
                    onClearAll={handleClearHistory}
                    onOpenLibraryInscription={handleSelectInscription}
                    onToggleFavourite={handleToggleFavourite}
                    onNotify={notify}
                  />
                ))}

              {activeSection === 'about' && (
                <AboutSection
                  language={language}
                  onStartUpload={() => handleNavigate('read')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {activeSection !== 'home' && (
          <Footer language={language} onNavigate={handleNavigate} />
        )}

        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </div>
    </MotionConfig>
  );
}
