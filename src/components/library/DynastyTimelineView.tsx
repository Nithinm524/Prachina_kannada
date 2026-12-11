import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Columns4,
  Landmark,
  MapPin,
  ScrollText,
} from 'lucide-react';
import type { Inscription, Language } from '../../types/inscription';
import {
  DYNASTY_TIMELINE_ENTRIES,
  type DynastyChronologyEntry,
} from '../../data/dynastyTimeline';
import { useSmoothHorizontalScroll } from '../../hooks/useSmoothHorizontalScroll';
import { SpeakSnippetButton, SpeechCadenceToggle } from '../common/SpeakSnippetButton';
import {
  CinematicReveal,
  Exhibition3DCard,
  GoldRuleDraw,
  MUSEUM_SPRING,
  ScrollDepthStage,
} from '../motion/HeritageMotion';

type ComparisonFacet = 'all' | 'script' | 'epigraphy' | 'legacy';

interface DynastyTimelineViewProps {
  language: Language;
  inscriptions: Inscription[];
  onSelectInscription: (id: string) => void;
}

export function DynastyTimelineView({
  language,
  inscriptions,
  onSelectInscription,
}: DynastyTimelineViewProps) {
  const [focusedDynastyId, setFocusedDynastyId] = useState<
    DynastyChronologyEntry['id'] | null
  >(null);
  const [facet, setFacet] = useState<ComparisonFacet>('all');

  const {
    scrollRef,
    activeIndex,
    scrollProgress,
    canScrollLeft,
    canScrollRight,
    isDragging,
    didDragRef,
    scrollByDirection,
    scrollToIndex,
    trackProps,
  } = useSmoothHorizontalScroll({
    itemCount: DYNASTY_TIMELINE_ENTRIES.length,
    stepSize: 340,
  });

  const inscriptionMap = useMemo(() => {
    const map = new Map<string, Inscription>();
    inscriptions.forEach((item) => map.set(item.id, item));
    return map;
  }, [inscriptions]);

  const handleSelectNode = (idx: number, id: DynastyChronologyEntry['id']) => {
    setFocusedDynastyId((prev) => (prev === id ? null : id));
    scrollToIndex(idx);
  };

  return (
    <div className="space-y-8">
      {/* Top Chronological Controls & Axis */}
      <CinematicReveal
        variant="rise"
        className="rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 p-5 sm:p-6 space-y-6 shadow-sm"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#A95636]">
              <Columns4 className="w-3.5 h-3.5" />
              <span>
                {language === 'kn'
                  ? 'ಕಾಲಾನುಕ್ರಮ ರಾಜವಂಶ ತುಲನೆ · ಕ್ರಿ.ಶ. 345 – 1343'
                  : 'Chronological Dynasty Comparison · c. 345 – 1343 CE'}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#292821]">
              {language === 'kn'
                ? 'ಕದಂಬ, ಚಾಲುಕ್ಯ, ರಾಷ್ಟ್ರಕೂಟ ಮತ್ತು ಹೊಯ್ಸಳ ಶಾಸನ ಪರಂಪರೆ'
                : 'Kadamba, Chalukya, Rashtrakuta & Hoysala Side-by-Side'}
            </h3>
            <p className="text-xs sm:text-sm text-[#594638] font-medium max-w-3xl">
              {language === 'kn'
                ? 'ಒಂದೇ ದೃಷ್ಟಿಯಲ್ಲಿ ನಾಲ್ಕು ಮಹಾನ್ ರಾಜವಂಶಗಳ ಲಿಪಿ, ಭಾಷಾ ವಿಕಾಸ, ಧ್ವನಿ ಉಚ್ಚಾರಣೆ ಮತ್ತು ಶಿಲಾಶಾಸನ ದಾಖಲೆಗಳನ್ನು ಕಾಲಾನುಕ್ರಮವಾಗಿ ಹೋಲಿಸಿ.'
                : 'Compare script evolution, phonetic shifts, spoken ancient-to-modern Kannada audio, and stone epigraphs across a millennium of Karnataka history.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <SpeechCadenceToggle language={language} />

            {/* Mobile/Tablet Horizontal Arrows */}
            <div className="flex xl:hidden items-center gap-1.5">
              <button
                type="button"
                disabled={!canScrollLeft}
                onClick={() => scrollByDirection('left')}
                aria-label="Scroll timeline left"
                className={`p-2 rounded-lg border border-[#C49A45]/50 transition-colors ${
                  canScrollLeft
                    ? 'bg-[#F8F3E8] text-[#713B36] hover:bg-[#713B36] hover:text-[#F8F3E8] cursor-pointer'
                    : 'bg-[#F8F3E8]/50 text-[#713B36]/40 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={!canScrollRight}
                onClick={() => scrollByDirection('right')}
                aria-label="Scroll timeline right"
                className={`p-2 rounded-lg border border-[#C49A45]/50 transition-colors ${
                  canScrollRight
                    ? 'bg-[#F8F3E8] text-[#713B36] hover:bg-[#713B36] hover:text-[#F8F3E8] cursor-pointer'
                    : 'bg-[#F8F3E8]/50 text-[#713B36]/40 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Continuous Chronological Ruler (4 Dynasty Milestones) */}
        <div className="relative pt-2">
          <div aria-hidden="true" className="hidden md:block absolute top-6 left-[8%] right-[8%]">
            <GoldRuleDraw className="w-full h-px bg-[#C49A45]/60" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10">
            {DYNASTY_TIMELINE_ENTRIES.map((dyn, idx) => {
              const isFocused = focusedDynastyId === dyn.id;
              const isHighlighted = isFocused || (!focusedDynastyId && activeIndex === idx);
              return (
                <button
                  key={dyn.id}
                  type="button"
                  onClick={() => handleSelectNode(idx, dyn.id)}
                  className={`group text-left p-3.5 rounded-xl border transition-all ${
                    isFocused
                      ? 'bg-[#713B36] border-[#713B36] text-[#F8F3E8] shadow-md'
                      : isHighlighted
                      ? 'bg-[#F8F3E8] border-[#A95636] text-[#292821] shadow-xs'
                      : 'bg-[#F8F3E8]/80 border-[#C49A45]/40 text-[#292821] hover:border-[#A95636]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold tabular-nums tracking-wider ${
                        isFocused ? 'text-[#E8D7B8]' : 'text-[#A95636]'
                      }`}
                    >
                      {dyn.order} · {language === 'kn' ? dyn.eraLabelKn : dyn.eraLabelEn}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full transition-transform group-hover:scale-125 ${
                        isFocused ? 'bg-[#C49A45]' : 'bg-[#713B36]/60'
                      }`}
                    />
                  </div>
                  <p className="font-display text-base font-bold mt-1 leading-tight">
                    {language === 'kn' ? dyn.nameKn : dyn.nameEn}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 truncate ${
                      isFocused ? 'text-[#F8F3E8]/85' : 'text-[#594638]'
                    }`}
                  >
                    {language === 'kn' ? dyn.capitalKn.split('·')[0] : dyn.capitalEn.split('·')[0]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Facet Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C49A45]/30">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', labelEn: 'All Dimensions', labelKn: 'ಸಂಪೂರ್ಣ ತುಲನೆ' },
                { id: 'script', labelEn: 'Script & Phonetics', labelKn: 'ಲಿಪಿ ಮತ್ತು ಭಾಷೆ' },
                { id: 'epigraphy', labelEn: 'Audio & Verses', labelKn: 'ಶಾಸನ ಪಠ್ಯ ಮತ್ತು ಧ್ವನಿ' },
                { id: 'legacy', labelEn: 'Architecture & Records', labelKn: 'ವಾಸ್ತುಶಿಲ್ಪ ಮತ್ತು ದಾಖಲೆ' },
              ] as const
            ).map((tab) => {
              const active = facet === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFacet(tab.id)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#F8F3E8]'
                      : 'bg-[#F8F3E8] text-[#594638] border border-[#C49A45]/40 hover:text-[#292821]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="timeline-facet-pill"
                      transition={MUSEUM_SPRING}
                      className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {language === 'kn' ? tab.labelKn : tab.labelEn}
                  </span>
                </button>
              );
            })}
          </div>

          {focusedDynastyId && (
            <button
              type="button"
              onClick={() => setFocusedDynastyId(null)}
              className="text-xs font-bold text-[#713B36] hover:underline whitespace-nowrap shrink-0"
            >
              {language === 'kn' ? 'ಎಲ್ಲಾ ರಾಜವಂಶಗಳನ್ನು ಸಮಾನವಾಗಿ ತೋರಿಸಿ' : 'Clear Spotlight'}
            </button>
          )}
        </div>
      </CinematicReveal>

      {/* Side-by-Side 4-Column Chronological Matrix (Scrollable on <xl, 4 columns side-by-side on xl+) */}
      <ScrollDepthStage className="heritage-perspective space-y-3">
        <div
          ref={scrollRef}
          {...trackProps}
          className={`flex xl:grid xl:grid-cols-4 gap-5 overflow-x-auto xl:overflow-visible pb-4 xl:pb-0 pt-2 px-1 heritage-horizontal-track no-scrollbar ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab xl:cursor-default'
          }`}
        >
          {DYNASTY_TIMELINE_ENTRIES.map((dyn, idx) => {
            const isFocused = focusedDynastyId === dyn.id;
            const isDimmed = focusedDynastyId !== null && !isFocused;
            const linkedRecords = dyn.linkedInscriptionIds
              .map((id) => inscriptionMap.get(id))
              .filter((rec): rec is Inscription => Boolean(rec));

            return (
              <Exhibition3DCard
                key={dyn.id}
                initialAnimateOnMount
                delay={idx * 0.08}
                tiltMax={3}
                hoverY={-7}
                onClick={() => {
                  if (didDragRef.current) return;
                }}
                className={`min-w-[310px] sm:min-w-[350px] xl:min-w-0 rounded-2xl border flex flex-col overflow-hidden bg-[#F8F3E8] transition-colors ${
                  isFocused
                    ? 'border-[#713B36] ring-2 ring-[#C49A45]/60 shadow-lg'
                    : isDimmed
                    ? 'border-[#C49A45]/30 opacity-65 hover:opacity-100'
                    : 'border-[#C49A45]/45 shadow-sm hover:border-[#A95636] hover:shadow-[0_18px_36px_-8px_rgba(113,59,54,0.22)]'
                }`}
              >
              {/* Dynasty Monument Visual Header */}
              <div className="relative h-44 bg-[#292821] overflow-hidden group shrink-0">
                <img
                  src={dyn.image}
                  alt={language === 'kn' ? dyn.imageAltKn : dyn.imageAltEn}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#292821] via-[#292821]/45 to-transparent" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded bg-[#F8F3E8]/95 text-[#713B36] text-[11px] font-bold tabular-nums border border-[#C49A45]/45">
                    {language === 'kn' ? dyn.eraLabelKn : dyn.eraLabelEn}
                  </span>
                  <span className="text-[11px] font-bold tabular-nums text-[#E8D7B8]">
                    {dyn.order} / 04
                  </span>
                </div>
                <div className="absolute bottom-3 inset-x-4 text-[#F8F3E8]">
                  <h4 className="font-display text-xl font-bold leading-tight">
                    {language === 'kn' ? dyn.nameKn : dyn.nameEn}
                  </h4>
                  {language === 'en' && (
                    <p className="font-kannada text-xs text-[#E8D7B8] font-semibold mt-0.5">
                      {dyn.nameKn}
                    </p>
                  )}
                </div>
              </div>

              {/* Column Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-5">
                  {/* Capital & Rulers */}
                  <div className="space-y-1.5 text-xs">
                    <p className="flex items-start gap-1.5 font-semibold text-[#713B36]">
                      <MapPin className="w-3.5 h-3.5 text-[#A95636] shrink-0 mt-0.5" />
                      <span>{language === 'kn' ? dyn.capitalKn : dyn.capitalEn}</span>
                    </p>
                    <p className="text-[#594638] leading-relaxed">
                      <span className="font-bold text-[#292821]">
                        {language === 'kn' ? 'ಪ್ರಮುಖ ದೊರೆಗಳು: ' : 'Rulers: '}
                      </span>
                      {language === 'kn' ? dyn.notableRulersKn : dyn.notableRulersEn}
                    </p>
                  </div>

                  {/* Script & Linguistic Evolution Band */}
                  {(facet === 'all' || facet === 'script') && (
                    <div className="pt-4 border-t border-[#C49A45]/25 space-y-2.5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A95636]">
                          {language === 'kn' ? 'ಭಾಷೆ ಮತ್ತು ಲಿಪಿ' : 'Script & Language Stage'}
                        </p>
                        <p className="text-xs font-bold text-[#292821] mt-1">
                          {language === 'kn' ? dyn.languagePhaseKn : dyn.languagePhaseEn}
                        </p>
                        <p className="text-[11px] text-[#594638] mt-0.5">
                          {language === 'kn' ? dyn.scriptStyleKn : dyn.scriptStyleEn}
                        </p>
                      </div>

                      <ul className="space-y-1.5 text-xs text-[#594638]">
                        {(language === 'kn' ? dyn.hallmarksKn : dyn.hallmarksEn).map((trait) => (
                          <li key={trait} className="flex items-start gap-2 leading-relaxed">
                            <span className="text-[#C49A45] font-bold mt-0.5">•</span>
                            <span>{trait}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Spoken Ancient & Modern Kannada Snippet Band */}
                  {(facet === 'all' || facet === 'epigraphy') && (
                    <div className="pt-4 border-t border-[#C49A45]/25 space-y-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A95636]">
                        {language === 'kn' ? dyn.snippetLabelKn : dyn.snippetLabelEn}
                      </p>

                      {/* Ancient Snippet + Audio */}
                      <div className="p-3 rounded-xl border border-[#C49A45]/40 bg-[#EFE3CD]/75 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#713B36]">
                            {language === 'kn' ? 'ಪ್ರಾಚೀನ ಪಠ್ಯ' : 'Ancient Kannada'}
                          </span>
                          <SpeakSnippetButton
                            snippetId={`dynasty-${dyn.id}-ancient`}
                            text={dyn.ancientSnippet}
                            language={language}
                            variant="icon"
                            tone="terracotta"
                          />
                        </div>
                        <p className="font-kannada text-sm font-semibold text-[#292821] leading-relaxed">
                          {dyn.ancientSnippet}
                        </p>
                      </div>

                      {/* Modern Snippet + Audio */}
                      <div className="p-3 rounded-xl border border-[#496B50]/30 bg-[#F8F3E8] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#496B50]">
                            {language === 'kn' ? 'ಆಧುನಿಕ ಕನ್ನಡ' : 'Modern Kannada'}
                          </span>
                          <SpeakSnippetButton
                            snippetId={`dynasty-${dyn.id}-modern`}
                            text={dyn.modernSnippet}
                            language={language}
                            variant="icon"
                            tone="olive"
                          />
                        </div>
                        <p className="font-kannada text-xs sm:text-sm text-[#594638] leading-relaxed">
                          {dyn.modernSnippet}
                        </p>
                      </div>

                      <p className="text-[11px] text-[#713B36] font-medium leading-relaxed">
                        {language === 'kn' ? dyn.phoneticNoteKn : dyn.phoneticNoteEn}
                      </p>
                    </div>
                  )}

                  {/* Legacy & Landmarks Band */}
                  {(facet === 'all' || facet === 'legacy') && (
                    <div className="pt-4 border-t border-[#C49A45]/25 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A95636]">
                          <ScrollText className="w-3.5 h-3.5" />
                          <span>
                            {language === 'kn' ? 'ಪ್ರಮುಖ ಶಾಸನಗಳು' : 'Key Stone Epigraphs'}
                          </span>
                        </p>
                        {(language === 'kn'
                          ? dyn.epigraphicMilestonesKn
                          : dyn.epigraphicMilestonesEn
                        ).map((milestone) => (
                          <p key={milestone} className="text-[#594638] leading-relaxed">
                            {milestone}
                          </p>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#713B36]">
                          <Landmark className="w-3.5 h-3.5" />
                          <span>
                            {language === 'kn' ? 'ವಾಸ್ತುಶಿಲ್ಪ ಪರಂಪರೆ' : 'Architectural Legacy'}
                          </span>
                        </p>
                        <p className="text-[#594638] leading-relaxed">
                          {language === 'kn' ? dyn.architecturalLegacyKn : dyn.architecturalLegacyEn}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer: Direct Links to Full Library Inscription Records */}
                <div className="pt-4 border-t border-[#C49A45]/30 space-y-2">
                  <GoldRuleDraw className="h-px w-12 bg-[#C49A45]/70" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#713B36]">
                    {language === 'kn' ? 'ದಾಖಲಿತ ಶಾಸನ ತೆರೆಯಿರಿ' : 'Inspect Archive Record'}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {linkedRecords.length > 0 ? (
                      linkedRecords.map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => onSelectInscription(rec.id)}
                          className="w-full inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#C49A45]/45 bg-[#EFE3CD]/75 hover:bg-[#713B36] hover:text-[#F8F3E8] text-xs font-bold text-[#713B36] transition-colors text-left"
                        >
                          <span className="truncate">
                            {language === 'kn' ? rec.titleKn : rec.titleEn}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      ))
                    ) : (
                      <p className="text-xs text-[#594638]">
                        {language === 'kn'
                          ? 'ಈ ವಂಶದ ದಾಖಲೆಗಳು ಗ್ರಂಥಾಲಯದಲ್ಲಿವೆ.'
                          : 'Records available in library catalog.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Exhibition3DCard>
          );
        })}
        </div>

        {/* Tablet/Mobile Horizontal Scroll Progress Indicator */}
        <div className="xl:hidden flex justify-center">
          <div className="w-40 h-1 rounded-full bg-[#C49A45]/25 overflow-hidden">
            <div
              style={{ width: `${Math.max(20, scrollProgress * 100)}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#C49A45] to-[#713B36] transition-[width] duration-150 ease-out"
            />
          </div>
        </div>
      </ScrollDepthStage>
    </div>
  );
}
