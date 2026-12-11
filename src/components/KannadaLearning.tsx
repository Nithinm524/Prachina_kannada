import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import type { HistoricalWord, Language } from '../types/inscription';
import {
  ANCIENT_VOCABULARY,
  EPIGRAPHIC_EXPRESSIONS,
  LEARNING_QUIZ,
  SCRIPT_EVOLUTION,
} from '../data/learningData';
import { getCopy } from '../data/translations';
import { fetchGlossaryApi } from '../services/apiClient';
import { SpeakSnippetButton, SpeechCadenceToggle } from './common/SpeakSnippetButton';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  Exhibition3DCard,
  FloatingHeritageMotif,
  GoldRuleDraw,
  GoldenDustField,
  HERITAGE_EASE,
  BIDIRECTIONAL_VIEWPORT,
} from './motion/HeritageMotion';

type LearningTab = 'vocab' | 'expressions' | 'script' | 'flashcards' | 'quiz';

interface KannadaLearningProps {
  language: Language;
  initialTab?: LearningTab;
}

export function KannadaLearning({ language, initialTab }: KannadaLearningProps) {
  const copy = getCopy(language);
  const [activeTab, setActiveTab] = useState<LearningTab>(initialTab || 'vocab');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [vocabQuery, setVocabQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [vocabList, setVocabList] = useState<HistoricalWord[]>(ANCIENT_VOCABULARY);

  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const items = await fetchGlossaryApi({
          q: vocabQuery,
          category: categoryFilter,
        });
        if (active && items.length > 0) {
          setVocabList(items);
        } else if (active && !vocabQuery && categoryFilter === 'all') {
          setVocabList(ANCIENT_VOCABULARY);
        } else if (active) {
          setVocabList(items);
        }
      } catch {
        if (active) {
          const q = vocabQuery.trim().toLowerCase();
          setVocabList(
            ANCIENT_VOCABULARY.filter((item) => {
              const matchesSearch =
                !q ||
                item.ancient.includes(q) ||
                item.modern.includes(q) ||
                item.transliteration.toLowerCase().includes(q) ||
                item.meaningEn.toLowerCase().includes(q);
              const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
              return matchesSearch && matchesCat;
            })
          );
        }
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [vocabQuery, categoryFilter]);

  const filteredVocab = vocabList;
  const flashcardSource = ANCIENT_VOCABULARY;
  const currentCard = flashcardSource[cardIndex] || ANCIENT_VOCABULARY[0];
  const currentQuestion = LEARNING_QUIZ[quizIndex];

  const handleAnswerSelect = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < LEARNING_QUIZ.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  };

  const handleResetQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
  };

  const quizProgressPct = ((quizIndex + (quizFinished ? 1 : 0)) / LEARNING_QUIZ.length) * 100;
  const cardProgressPct = ((cardIndex + 1) / ANCIENT_VOCABULARY.length) * 100;

  return (
    <section className="heritage-atmosphere min-h-screen bg-[#F8F3E8] text-[#292821] relative overflow-hidden">
      <ArchitecturalLightRays tone="gold" />
      <GoldenDustField tone="gold" count={8} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="top-12 -right-12 hidden md:block opacity-60"
        parallaxOffset={62}
      />
      <FloatingHeritageMotif
        variant="glyph"
        glyphText="ಅ"
        positionClassName="bottom-16 left-8 hidden lg:block"
        parallaxOffset={44}
        reverse
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 relative z-10">
        <CinematicReveal variant="curtain" className="max-w-3xl space-y-2 border-b border-[#C49A45]/30 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
            {language === 'kn' ? 'ಭಾಷಾ ಅಧ್ಯಯನ' : 'Epigraphic Academy'}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821]">
            {copy.learning.title}
          </h2>
          <GoldRuleDraw className="h-0.5 w-20 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
          <p
            className={`text-sm sm:text-base text-[#594638] font-medium leading-relaxed ${
              language === 'kn' ? 'font-kannada-sans' : ''
            }`}
          >
            {copy.learning.subtitle}
          </p>
        </CinematicReveal>

        {/* Segmented Heritage Tabs with Shared Spring Pill */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl border border-[#C49A45]/40 bg-[#EFE3CD] w-fit shadow-xs">
          {(
            [
              { id: 'vocab', label: copy.learning.vocabTab },
              { id: 'expressions', label: copy.learning.expressionsTab },
              { id: 'script', label: copy.learning.scriptTab },
              { id: 'flashcards', label: copy.learning.flashcardsTab },
              { id: 'quiz', label: copy.learning.quizTab },
            ] as const
          ).map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isTabActive
                    ? 'text-[#F8F3E8]'
                    : 'text-[#594638] hover:text-[#292821] hover:bg-[#E8D7B8]'
                }`}
              >
                {isTabActive && (
                  <motion.span
                    layoutId="learning-tab-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs -z-0"
                  />
                )}
                <span className={`relative z-10 ${language === 'kn' ? 'font-kannada-sans' : ''}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
        {/* Tab 1: Vocabulary */}
        {activeTab === 'vocab' && (
          <motion.div
            key="vocab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: HERITAGE_EASE }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-[#A95636] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={vocabQuery}
                  onChange={(e) => setVocabQuery(e.target.value)}
                  placeholder={copy.learning.searchVocab}
                  className="heritage-input-focus w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] placeholder-[#594638]/60 shadow-xs"
                />
              </div>

              <select
                aria-label="Filter vocabulary category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] shadow-xs"
              >
                <option value="all">All Categories</option>
                <option value="phonetic">Phonetic Shifts (ಪ → ಹ)</option>
                <option value="verb">Historical Verbs</option>
                <option value="noun">Nouns &amp; Titles</option>
              </select>

              <SpeechCadenceToggle language={language} className="ml-auto" />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#C49A45]/45 shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#E8D7B8] border-b border-[#C49A45]/35 text-xs font-bold text-[#713B36]">
                    <th className="py-3.5 px-4">{copy.learning.ancientCol}</th>
                    <th className="py-3.5 px-4">{copy.learning.modernCol}</th>
                    <th className="py-3.5 px-4">{copy.learning.meaningCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C49A45]/25 text-sm">
                  {filteredVocab.map((item) => (
                    <tr
                      key={item.ancient}
                      className="bg-[#F8F3E8] hover:bg-[#EFE3CD]/75 transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-kannada text-base font-bold text-[#713B36]">
                            {item.ancient}
                          </span>
                          <SpeakSnippetButton
                            snippetId={`learn-vocab-anc-${item.ancient}`}
                            text={item.ancient}
                            language={language}
                            variant="icon"
                            tone="terracotta"
                          />
                        </div>
                        <span className="block text-xs text-[#594638]">
                          {item.transliteration}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-kannada text-base font-semibold text-[#496B50] align-top whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{item.modern}</span>
                          <SpeakSnippetButton
                            snippetId={`learn-vocab-mod-${item.ancient}`}
                            text={item.modern}
                            language={language}
                            variant="icon"
                            tone="olive"
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#594638] align-top leading-relaxed space-y-1">
                        <p className={`text-[#292821] ${language === 'kn' ? 'font-kannada-sans' : ''}`}>
                          {language === 'kn' ? item.meaningKn : item.meaningEn}
                        </p>
                        {item.exampleAncient && (
                          <p className="text-xs text-[#A95636] font-kannada font-medium">
                            “{item.exampleAncient}” → {item.exampleModern}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Tab 2: Common Epigraphic Expressions */}
        {activeTab === 'expressions' && (
          <motion.div
            key="expressions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: HERITAGE_EASE }}
            className="heritage-perspective grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {EPIGRAPHIC_EXPRESSIONS.map((expr, idx) => (
              <Exhibition3DCard
                key={expr.phrase}
                delay={(idx % 2) * 0.08}
                className="heritage-shine p-6 rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 space-y-2.5 shadow-sm hover:shadow-[0_16px_32px_-8px_rgba(113,59,54,0.2)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-kannada text-2xl font-bold text-[#713B36]">
                    {expr.phrase}
                  </p>
                  <SpeakSnippetButton
                    snippetId={`learn-expr-${idx}`}
                    text={`${expr.phrase}. ${expr.modernEquivalent}`}
                    language={language}
                    variant="icon"
                    tone="terracotta"
                  />
                </div>
                <p className="text-xs font-semibold text-[#496B50]">
                  {expr.transliteration} ·{' '}
                  <span className="font-kannada text-[#292821]">
                    {expr.modernEquivalent}
                  </span>
                </p>
                <p
                  className={`pt-2 text-sm text-[#594638] leading-relaxed ${
                    language === 'kn' ? 'font-kannada-sans' : ''
                  }`}
                >
                  {language === 'kn' ? expr.explanationKn : expr.explanationEn}
                </p>
              </Exhibition3DCard>
            ))}
          </motion.div>
        )}

        {/* Tab 3: Script Evolution */}
        {activeTab === 'script' && (
          <motion.div
            key="script"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: HERITAGE_EASE }}
            className="heritage-perspective space-y-4"
          >
            {SCRIPT_EVOLUTION.map((stage, idx) => (
              <motion.div
                key={stage.period}
                initial={{ opacity: 0, x: -28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={BIDIRECTIONAL_VIEWPORT}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: HERITAGE_EASE }}
                whileHover={{ x: 6, y: -3 }}
                className="heritage-shine heritage-3d-card p-6 rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/80 flex flex-col sm:flex-row sm:items-baseline gap-4 shadow-sm hover:border-[#A95636] hover:shadow-md"
              >
                <span className="text-xs font-bold tabular-nums text-[#A95636] sm:w-64 shrink-0">
                  0{idx + 1}. {stage.period}
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#713B36]">
                    {language === 'kn' ? stage.nameKn : stage.nameEn}
                  </h3>
                  <p
                    className={`text-sm text-[#594638] leading-relaxed ${
                      language === 'kn' ? 'font-kannada-sans' : ''
                    }`}
                  >
                    {language === 'kn' ? stage.characteristicsKn : stage.characteristicsEn}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Tab 4: Animated Flashcards */}
        {activeTab === 'flashcards' && (
          <motion.div
            key="flashcards"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: HERITAGE_EASE }}
            className="heritage-perspective max-w-xl mx-auto space-y-5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#594638]">
                <span className="tabular-nums font-semibold">
                  Card {cardIndex + 1} of {ANCIENT_VOCABULARY.length}
                </span>
                <span>Click card to flip</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#E8D7B8] overflow-hidden">
                <motion.div
                  animate={{ width: `${cardProgressPct}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-[#713B36]"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.button
                key={`${cardIndex}-${flipped ? 'back' : 'front'}`}
                type="button"
                initial={{ opacity: 0, rotateY: flipped ? -28 : 28, scale: 0.95 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: flipped ? 28 : -28, scale: 0.95 }}
                transition={{ duration: 0.34, ease: HERITAGE_EASE }}
                whileHover={{ y: -4, scale: 1.01 }}
                style={{ transformPerspective: 1200 }}
                onClick={() => setFlipped((f) => !f)}
                className="heritage-shine w-full min-h-[260px] p-8 rounded-2xl border-2 border-[#C49A45]/60 bg-[#EFE3CD] text-center flex flex-col items-center justify-center gap-3 hover:border-[#A95636] shadow-md transition-colors"
              >
                {!flipped ? (
                  <>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
                      Ancient Kannada
                    </span>
                    <span className="font-kannada text-4xl sm:text-5xl font-bold text-[#292821]">
                      {currentCard.ancient}
                    </span>
                    <span className="text-sm font-semibold text-[#713B36]">
                      {currentCard.transliteration}
                    </span>
                    <SpeakSnippetButton
                      snippetId={`learn-flash-anc-${cardIndex}`}
                      text={currentCard.ancient}
                      language={language}
                      labelEn="Listen Ancient"
                      labelKn="ಪ್ರಾಚೀನ ಕೇಳಿ"
                      tone="terracotta"
                    />
                  </>
                ) : (
                  <>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#496B50]">
                      Modern Kannada
                    </span>
                    <span className="font-kannada text-3xl sm:text-4xl font-bold text-[#713B36]">
                      {currentCard.modern}
                    </span>
                    <SpeakSnippetButton
                      snippetId={`learn-flash-mod-${cardIndex}`}
                      text={currentCard.modern}
                      language={language}
                      labelEn="Listen Modern"
                      labelKn="ಆಧುನಿಕ ಕೇಳಿ"
                      tone="olive"
                    />
                    <p className="text-sm text-[#594638] max-w-md leading-relaxed font-medium">
                      {language === 'kn' ? currentCard.meaningKn : currentCard.meaningEn}
                    </p>
                  </>
                )}
              </motion.button>
            </AnimatePresence>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i - 1 + ANCIENT_VOCABULARY.length) % ANCIENT_VOCABULARY.length);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#292821] text-xs font-bold hover:border-[#713B36]"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="px-5 py-2.5 rounded-lg bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold shadow-xs"
              >
                {flipped ? 'Show Ancient' : 'Reveal Modern'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i + 1) % ANCIENT_VOCABULARY.length);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#292821] text-xs font-bold hover:border-[#713B36]"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Tab 5: Interactive Quiz */}
        {activeTab === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: HERITAGE_EASE }}
            className="max-w-2xl mx-auto rounded-2xl border-2 border-[#C49A45]/50 bg-[#EFE3CD]/90 p-6 sm:p-8 space-y-6 shadow-sm"
          >
            <div className="h-1.5 rounded-full bg-[#E8D7B8] overflow-hidden">
              <motion.div
                animate={{ width: `${quizProgressPct}%` }}
                transition={{ duration: 0.35 }}
                className="h-full bg-[#C49A45]"
              />
            </div>

            {quizFinished ? (
              <div className="text-center space-y-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
                  Quiz Complete
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#713B36] tabular-nums">
                  Score: {score} / {LEARNING_QUIZ.length}
                </h3>
                <p className="text-sm text-[#594638] font-medium">
                  {score === LEARNING_QUIZ.length
                    ? 'Excellent mastery of ancient Kannada epigraphic terms.'
                    : 'Review the vocabulary and flashcards to sharpen your Halegannada skills.'}
                </p>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-sm font-bold shadow-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retake Quiz
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-[#594638] tabular-nums font-medium">
                  <span>
                    Question {quizIndex + 1} of {LEARNING_QUIZ.length}
                  </span>
                  <span className="text-[#713B36] font-bold">
                    Score: {score}
                  </span>
                </div>

                <h3
                  className={`font-display text-xl sm:text-2xl font-bold text-[#292821] leading-snug ${
                    language === 'kn' ? 'font-kannada' : ''
                  }`}
                >
                  {language === 'kn' ? currentQuestion.questionKn : currentQuestion.questionEn}
                </h3>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let style =
                      'border-[#C49A45]/45 bg-[#F8F3E8] text-[#292821] hover:border-[#A95636]';

                    if (selectedOption !== null) {
                      if (isCorrect) {
                        style =
                          'border-[#496B50] bg-[#496B50]/15 text-[#292821]';
                      } else if (isSelected) {
                        style =
                          'border-[#A95636] bg-[#A95636]/15 text-[#713B36]';
                      }
                    }

                    return (
                      <motion.button
                        key={opt}
                        type="button"
                        whileTap={{ scale: 0.99 }}
                        disabled={selectedOption !== null}
                        onClick={() => handleAnswerSelect(idx)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 transition-colors ${style}`}
                      >
                        <span className="font-kannada">{opt}</span>
                        {selectedOption !== null && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#496B50] shrink-0" />
                        )}
                        {selectedOption !== null && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-[#A95636] shrink-0" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="pt-4 border-t border-[#C49A45]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <p className="text-xs sm:text-sm text-[#594638] leading-relaxed">
                      {language === 'kn'
                        ? currentQuestion.explanationKn
                        : currentQuestion.explanationEn}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-4 py-2 rounded-lg bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold whitespace-nowrap shrink-0 shadow-xs"
                    >
                      {quizIndex + 1 < LEARNING_QUIZ.length ? 'Next Question →' : 'See Results'}
                    </button>
                  </motion.div>
                )}
              </>
            )}
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
}
