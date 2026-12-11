import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Cpu,
  Languages,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import type { Language } from '../../types/inscription';
import { HISTORICAL_INSCRIPTIONS } from '../../data/inscriptions';
import { ensureGsapRegistered } from '../../lib/gsapSetup';
import { ScrollStoryBridge } from './ScrollStoryBridge';
import { HorizontalHeritageShowcase } from './HorizontalHeritageShowcase';
import { InteractiveInscriptionViewer } from './InteractiveInscriptionViewer';
import { AncientKannadaJourney } from './AncientKannadaJourney';
import { KarnatakaDistricts } from './KarnatakaDistricts';
import { LivingTraditions } from './LivingTraditions';
import { HeritageGallery } from './HeritageGallery';
import { SpeakSnippetButton, SpeechCadenceToggle } from '../common/SpeakSnippetButton';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  CinematicImageFrame,
  Exhibition3DCard,
  FloatingHeritageMotif,
  GoldenDustField,
  GoldRuleDraw,
  ParallaxLayer,
  ScrollDepthStage,
  SectionStoryConnector,
  HERITAGE_EASE,
} from '../motion/HeritageMotion';

interface HomeSectionsProps {
  language: Language;
  onStartUpload: () => void;
  onExploreHalmidi: () => void;
  onOpenLearning: () => void;
  onOpenLibrary: () => void;
  onSelectInscription: (id: string) => void;
}

const COMPARISON_SPECIMENS = [
  {
    id: 'halmidi',
    labelEn: 'Halmidi Shasana · c. 450 CE',
    labelKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ · ಕ್ರಿ.ಶ. 450',
    ancient: 'ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್\nಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್',
    modern:
      'ಶ್ರೀಮಂತನೂ ತ್ಯಾಗಸಂಪನ್ನನೂ ಆದ ಕದಂಬ ದೊರೆಗೆ ನಮಸ್ಕಾರ.\nಪಲ್ಮಡಿ (ಹಲ್ಮಿಡಿ) ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನವಾಗಿ ನೀಡಿದರು.',
    noteEn:
      'Illustrates the archaic "-um" conjunction and the initial "p" in Palmadi before shifting to Halmidi.',
    noteKn:
      'ಹಳೆಗನ್ನಡದ "-ಉಂ" ಸಮುಚ್ಚಯ ಪ್ರತ್ಯಯ ಮತ್ತು "ಪಲ್ಮಡಿ" ಪದದ ಆದಿ "ಪ" ಕಾರ ಬಳಕೆಯನ್ನು ತೋರಿಸುತ್ತದೆ.',
  },
  {
    id: 'kappe',
    labelEn: 'Kappe Arabhatta · c. 700 CE',
    labelKn: 'ಕಪ್ಪೆ ಅರಭಟ್ಟ · ಕ್ರಿ.ಶ. 700',
    ancient:
      'ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ ಮಾಧುರ್ಯಂ\nಬಾಧಿಪ್ಪ ಕಲಿಗೆ ಕಲಿಯುಗ ವಿಪರೀತನ್\nಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ',
    modern:
      'ಸಜ್ಜನರಿಗೆ ಸಜ್ಜನನಾಗಿಯೂ, ಮೃದು ಸ್ವಭಾವದವರಿಗೆ ಮಾಧುರ್ಯದಿಂದಲೂ ಇರುವವನು;\nದುಷ್ಟರಿಗೆ ಕಲಿಯುಗದ ವಿಪರೀತನಂತೆ ಕಠಿಣನಾದ ಇವನು ಸಾಕ್ಷಾತ್ ಮಾಧವನೇ ಹೊರತು ಬೇರೆಯವನಲ್ಲ.',
    noteEn:
      'Earliest known Kannada Tripadi verse, preserving the archaic letter ಱ (shakata repha).',
    noteKn: 'ಕನ್ನಡದ ಪ್ರಥಮ ತ್ರಿಪದಿ ಶಾಸನ; ಪ್ರಾಚೀನ ಶಕಟರೇಫ (ಱ) ಅಕ್ಷರದ ಬಳಕೆ ಇಲ್ಲಿದೆ.',
  },
];

export function HomeSections({
  language,
  onStartUpload,
  onExploreHalmidi,
  onOpenLearning,
  onOpenLibrary,
  onSelectInscription,
}: HomeSectionsProps) {
  const [activeSpecimenIdx, setActiveSpecimenIdx] = useState(0);
  const halmidi = HISTORICAL_INSCRIPTIONS[0];
  const specimen = COMPARISON_SPECIMENS[activeSpecimenIdx];

  useEffect(() => {
    const { ScrollTrigger } = ensureGsapRegistered();
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="bg-[#F8F3E8] text-[#292821]">
      {/* Immersive Scroll Story Bridge */}
      <ScrollStoryBridge language={language} />

      <SectionStoryConnector glyph="ಕ" tone="gold" />

      {/* Section 2: GSAP ScrollTrigger Pinned Horizontal Heritage Experience */}
      <HorizontalHeritageShowcase
        language={language}
        onExploreHalmidi={onExploreHalmidi}
      />

      <SectionStoryConnector glyph="ೞ" tone="gold" />

      {/* Section 3 & 4: Interactive 3D Inscription Stone Viewer + 4 Connected Studio Routes */}
      <InteractiveInscriptionViewer
        language={language}
        onStartUpload={onStartUpload}
        onExploreHalmidi={onExploreHalmidi}
        onOpenLearning={onOpenLearning}
        onOpenLibrary={onOpenLibrary}
        onSelectInscription={onSelectInscription}
      />

      <SectionStoryConnector glyph="ೞ" tone="gold" />

      {/* Section 5: Ancient Kannada Script Evolution & Historical Timeline */}
      <AncientKannadaJourney language={language} />

      <SectionStoryConnector glyph="✦" tone="gold" />

      {/* Section 5B: Featured Halmidi Shasana Monument Spotlight */}
      <section className="py-20 border-b border-[#C49A45]/30 bg-[#F8F3E8] relative overflow-hidden">
        <ArchitecturalLightRays tone="gold" />
        <GoldenDustField tone="gold" count={8} />
        <FloatingHeritageMotif
          variant="mandala"
          positionClassName="-bottom-16 -right-12 hidden md:block opacity-55"
          parallaxOffset={60}
        />
        <ScrollDepthStage className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10" scaleEdges={[0.98, 1, 0.99]}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border-2 border-[#C49A45]/50 bg-[#292821] h-[340px] sm:h-[380px] shadow-md group">
              <CinematicImageFrame className="w-full h-full" parallaxOffset={26}>
                <img
                  src={halmidi.imagePath}
                  alt={halmidi.titleEn}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
                />
              </CinematicImageFrame>
              <div className="absolute inset-0 bg-gradient-to-t from-[#292821] via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white pointer-events-none">
                <p className="text-xs font-semibold text-[#E8D7B8]">
                  {halmidi.periodEn} · {halmidi.dynastyEn}
                </p>
                <p className="font-kannada text-xl font-bold text-[#F8F3E8] mt-1">
                  {halmidi.titleKn}
                </p>
              </div>
            </div>

            <CinematicReveal
              variant="curtain"
              delay={0.14}
              className="lg:col-span-6 flex flex-col justify-center space-y-4"
            >
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
                {language === 'kn' ? 'ವಿಶೇಷ ಸ್ಮಾರಕ ಶಾಸನ' : 'Featured Monument Inscription'}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821]">
                {halmidi.titleEn}
              </h2>
              <GoldRuleDraw className="h-0.5 w-20 rounded-full bg-[#C49A45]" />
              <p
                className={`text-base text-[#594638] font-medium leading-relaxed ${
                  language === 'kn' ? 'font-kannada-sans' : ''
                }`}
              >
                {language === 'kn' ? halmidi.historicalBackgroundKn : halmidi.historicalBackgroundEn}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onExploreHalmidi}
                  className="heritage-shine inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#F8F3E8]" />
                  <span>{language === 'kn' ? 'ಹಲ್ಮಿಡಿ ದಾಖಲೆ ತೆರೆಯಿರಿ' : 'Open Halmidi Archive'}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onOpenLearning}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#C49A45] bg-[#EFE3CD] hover:bg-[#E8D7B8] text-[#713B36] text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>{language === 'kn' ? 'ಪದಕೋಶ ಕಲಿಯಿರಿ' : 'Study Vocabulary'}</span>
                </motion.button>
              </div>
            </CinematicReveal>
          </div>
        </ScrollDepthStage>
      </section>

      <SectionStoryConnector glyph="ಱ" tone="gold" />

      {/* Dual-Pane Linguistic Bridge (Halegannada vs Modern Kannada) */}
      <section className="py-20 border-b border-[#C49A45]/30 bg-[#EFE3CD]/40 relative overflow-hidden">
        <FloatingHeritageMotif
          variant="glyph"
          glyphText="ಱ"
          positionClassName="top-10 left-8 hidden lg:block"
          parallaxOffset={48}
          reverse
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <CinematicReveal variant="slide-left" className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
                {language === 'kn' ? 'ಭಾಷಾ ತುಲನೆ' : 'Linguistic Bridge'}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821]">
                {language === 'kn'
                  ? 'ಪ್ರಾಚೀನ ಮತ್ತು ಆಧುನಿಕ ಕನ್ನಡ ಹೋಲಿಕೆ'
                  : 'Ancient Script Beside Modern Kannada'}
              </h2>
            </CinematicReveal>

            <CinematicReveal
              variant="slide-right"
              delay={0.08}
              className="flex flex-wrap items-center gap-2.5"
            >
              <SpeechCadenceToggle language={language} />
              <div className="inline-flex items-center gap-1.5 p-1 rounded-xl border border-[#C49A45]/40 bg-[#F8F3E8]">
                {COMPARISON_SPECIMENS.map((item, idx) => {
                  const isSelected = activeSpecimenIdx === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSpecimenIdx(idx)}
                      className={`relative px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        isSelected
                          ? 'text-[#F8F3E8]'
                          : 'text-[#594638] hover:text-[#292821] hover:bg-[#EFE3CD]'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="comparison-specimen-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs -z-0"
                        />
                      )}
                      <span className="relative z-10">
                        {language === 'kn' ? item.labelKn : item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CinematicReveal>
          </div>

          <CinematicReveal
            variant="scale-depth"
            className="rounded-2xl border-2 border-[#C49A45]/50 bg-[#F8F3E8] overflow-hidden shadow-sm"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={specimen.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: HERITAGE_EASE }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-11">
                  <div className="lg:col-span-5 p-6 sm:p-8 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#A95636]">
                        {language === 'kn' ? 'ಪ್ರಾಚೀನ ಕನ್ನಡ' : 'Ancient Inscription'}
                      </span>
                      <SpeakSnippetButton
                        snippetId={`home-cmp-${specimen.id}-ancient`}
                        text={specimen.ancient}
                        language={language}
                        labelEn="Listen Ancient"
                        labelKn="ಪ್ರಾಚೀನ ಕೇಳಿ"
                        tone="terracotta"
                      />
                    </div>
                    <p className="font-kannada text-xl sm:text-2xl text-[#292821] font-semibold whitespace-pre-wrap leading-loose">
                      {specimen.ancient}
                    </p>
                  </div>

                  {/* Vertical Royal Gold Divider */}
                  <div className="lg:col-span-1 flex items-center justify-center py-2 lg:py-6">
                    <GoldRuleDraw
                      orientation="vertical"
                      className="w-full h-px lg:w-px lg:h-full bg-gradient-to-b from-transparent via-[#C49A45] to-transparent"
                    />
                  </div>

                  <div className="lg:col-span-5 p-6 sm:p-8 space-y-3 bg-[#EFE3CD]/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#713B36]">
                        {language === 'kn' ? 'ಆಧುನಿಕ ಕನ್ನಡ' : 'Modern Kannada'}
                      </span>
                      <SpeakSnippetButton
                        snippetId={`home-cmp-${specimen.id}-modern`}
                        text={specimen.modern}
                        language={language}
                        labelEn="Listen Modern"
                        labelKn="ಆಧುನಿಕ ಕೇಳಿ"
                        tone="olive"
                      />
                    </div>
                    <p className="font-kannada text-xl sm:text-2xl text-[#292821] whitespace-pre-wrap leading-loose font-medium">
                      {specimen.modern}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-8 py-4 border-t border-[#C49A45]/30 bg-[#EFE3CD]/75 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#594638] font-medium">
                  <span>{language === 'kn' ? specimen.noteKn : specimen.noteEn}</span>
                  <button
                    type="button"
                    onClick={onStartUpload}
                    className="inline-flex items-center gap-1.5 font-bold text-[#713B36] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{language === 'kn' ? 'ಓದುಗ ಕಾರ್ಯಕ್ಷೇತ್ರ ತೆರೆಯಿರಿ' : 'Open Reader Studio'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </CinematicReveal>
        </div>
      </section>

      <SectionStoryConnector glyph="❖" tone="gold" />

      {/* Section 6: 31 Districts Interactive Map & Complete Regional Explorer */}
      <KarnatakaDistricts language={language} />

      <SectionStoryConnector glyph="✦" tone="emerald" />

      {/* Section 7: Living Traditions of Karnataka (Strict No-Audio Visual & Editorial Gallery) */}
      <LivingTraditions language={language} />

      <SectionStoryConnector glyph="❖" tone="gold" />

      {/* Section 8: Heritage Destinations of Karnataka (Hampi, Belur, Halebidu, Badami, Pattadakal, Talagunda, Mysore Palace, Shravanabelagola) */}
      <HeritageGallery language={language} />

      <SectionStoryConnector glyph="ಕ" tone="gold" />

      {/* Optical Studio Workflow & Documented Stone Inscriptions Archive */}
      <section className="py-20 border-b border-[#C49A45]/30 bg-[#EFE3CD]/35 relative overflow-hidden">
        <FloatingHeritageMotif
          variant="orb"
          positionClassName="top-6 right-12 hidden md:block opacity-50"
          parallaxOffset={52}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative z-10">
          {/* 3-Step Optical Recognition Studio Cards */}
          <div className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <CinematicReveal variant="rise" className="max-w-2xl space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
                  {language === 'kn' ? 'ವಿಶ್ಲೇಷಣಾ ಪ್ರಕ್ರಿಯೆ' : 'Digital Studio Workflow'}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821]">
                  {language === 'kn'
                    ? 'ಶಿಲಾಶಾಸನದಿಂದ ಆಧುನಿಕ ಕನ್ನಡಕ್ಕೆ'
                    : 'Precision Optical Inspection to Modern Kannada'}
                </h2>
                <GoldRuleDraw className="h-0.5 w-20 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
              </CinematicReveal>

              <button
                type="button"
                onClick={onStartUpload}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold shadow-sm transition-colors self-start md:self-auto cursor-pointer"
              >
                <ScanSearch className="w-4 h-4" />
                <span>{language === 'kn' ? 'ಶಾಸನ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ' : 'Launch Inscription Reader'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="heritage-perspective grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  Icon: ScanSearch,
                  titleEn: 'Optical Preparation',
                  titleKn: 'ದೃಶ್ಯ ಸಿದ್ಧತೆ',
                  descEn:
                    'Upload JPG, PNG, or WEBP stone photographs. Zoom, rotate, adjust stone contrast, and crop lines cleanly.',
                  descKn:
                    'ಶಿಲಾಶಾಸನದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಜೂಮ್, ತಿರುಗಿಸುವಿಕೆ ಮತ್ತು ಕತ್ತರಿಸುವಿಕೆಯಿಂದ ಅಕ್ಷರಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
                },
                {
                  step: '02',
                  Icon: Cpu,
                  titleEn: 'Paleographic Recognition',
                  titleKn: 'ಲಿಪಿ ಗುರುತಿಸುವಿಕೆ',
                  descEn:
                    'Modular OCR interface extracts ancient Kannada Unicode while flagging uncertain glyphs and eroded stone edges.',
                  descKn:
                    'ಕನ್ನಡ ಯೂನಿಕೋಡ್ ಪಠ್ಯವನ್ನು ಹೊರತೆಗೆದು ಅನಿಶ್ಚಿತ ಅಕ್ಷರಗಳು ಹಾಗೂ ಹಾನಿಗೊಳಗಾದ ಭಾಗಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸುತ್ತದೆ.',
                },
                {
                  step: '03',
                  Icon: Languages,
                  titleEn: 'Dual-Pane Translation',
                  titleKn: 'ಆಧುನಿಕ ಕನ್ನಡ ಅನುವಾದ',
                  descEn:
                    'Compare original Halegannada beside clear modern Kannada with interactive word-by-word explanations and TXT export.',
                  descKn:
                    'ಮೂಲ ಹಳೆಗನ್ನಡದ ಪಕ್ಕದಲ್ಲೇ ಆಧುನಿಕ ಕನ್ನಡ ಅನುವಾದ, ಪದಶಃ ವಿವರಣೆ ಮತ್ತು TXT ರಫ್ತು ಸೌಲಭ್ಯ.',
                },
              ].map(({ step, Icon, titleEn, titleKn, descEn, descKn }, idx) => (
                <Exhibition3DCard
                  key={step}
                  delay={idx * 0.1}
                  hoverY={-8}
                  hoverScale={1.018}
                  className="heritage-shine p-7 rounded-2xl border border-[#C49A45]/40 bg-[#F8F3E8] space-y-4 hover:border-[#A95636] hover:shadow-[0_18px_34px_-8px_rgba(113,59,54,0.2)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tabular-nums text-[#713B36] bg-[#EFE3CD] px-2.5 py-1 rounded">
                      {step}
                    </span>
                    <Icon className="w-5 h-5 text-[#A95636]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#292821]">
                    {language === 'kn' ? titleKn : titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#594638] font-medium leading-relaxed">
                    {language === 'kn' ? descKn : descEn}
                  </p>
                </Exhibition3DCard>
              ))}
            </div>
          </div>

          {/* Documented Stone Inscriptions Gallery Quick Access */}
          <div className="space-y-8 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <CinematicReveal variant="slide-left" className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
                  {language === 'kn' ? 'ದಾಖಲಿತ ಶಿಲಾಶಾಸನಗಳು' : 'Epigraphic Archive'}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821]">
                  {language === 'kn' ? 'ದಾಖಲಿತ ಶಿಲಾಶಾಸನಗಳು' : 'Documented Stone Inscriptions'}
                </h2>
                <GoldRuleDraw className="h-0.5 w-20 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
              </CinematicReveal>

              <button
                type="button"
                onClick={onOpenLibrary}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#713B36] hover:text-[#A95636] transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{language === 'kn' ? 'ಪೂರ್ಣ ಶಾಸನ ಗ್ರಂಥಾಲಯ ನೋಡಿ' : 'Browse Full Library'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <ScrollDepthStage scaleEdges={[0.98, 1, 0.99]} yEdges={[18, 0, -12]}>
              <div className="heritage-perspective grid grid-cols-1 md:grid-cols-2 gap-6">
                {HISTORICAL_INSCRIPTIONS.map((item, idx) => (
                  <Exhibition3DCard
                    key={item.id}
                    delay={(idx % 2) * 0.1}
                    hoverY={-8}
                    hoverScale={1.015}
                    className="rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_20px_40px_-10px_rgba(113,59,54,0.28)]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectInscription(item.id)}
                      className="heritage-shine group relative w-full text-left rounded-2xl overflow-hidden border border-[#C49A45]/40 bg-[#292821] aspect-[16/10] block cursor-pointer"
                    >
                      <img
                        src={item.imagePath}
                        alt={item.titleEn}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#292821] via-[#292821]/40 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-[#C49A45]">
                            {language === 'kn' ? item.periodKn : item.periodEn} ·{' '}
                            {language === 'kn' ? item.dynastyKn : item.dynastyEn}
                          </p>
                          <h3 className="font-display text-2xl font-bold text-[#F8F3E8] mt-1">
                            {item.titleEn}
                          </h3>
                          <p className="font-kannada text-sm text-[#E8D7B8] font-semibold">
                            {item.titleKn}
                          </p>
                        </div>
                        <span className="p-2.5 rounded-xl border border-[#C49A45]/60 bg-[#F8F3E8] text-[#713B36] group-hover:bg-[#713B36] group-hover:text-[#F8F3E8] transition-colors shrink-0 shadow-sm">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </button>
                  </Exhibition3DCard>
                ))}
              </div>
            </ScrollDepthStage>
          </div>
        </div>
      </section>

      {/* Section 9: Cinematic Final Section */}
      <section className="relative py-28 sm:py-36 bg-[#241B15] text-[#F8F3E8] overflow-hidden">
        {/* Parallax Heritage Temple Backdrop */}
        <ParallaxLayer
          ariaHidden
          offsetY={48}
          scaleRange={[1.08, 1.0]}
          className="absolute inset-0 pointer-events-none"
        >
          <img
            src="/assets/heritage/hampi.jpg"
            alt=""
            className="w-full h-full object-cover opacity-28 brightness-[0.65] sepia-[0.22]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#241B15] via-[#241B15]/68 to-[#1B130E]" />
        </ParallaxLayer>

        <ArchitecturalLightRays tone="gold" />
        <GoldenDustField tone="dark" count={12} />

        {/* Subtle Architectural Orbit Ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20"
        >
          <svg viewBox="0 0 320 320" className="w-[460px] h-[460px] text-[#E5B45B] animate-heritage-orbit" fill="none">
            <circle cx="160" cy="160" r="150" stroke="currentColor" strokeWidth="0.8" strokeDasharray="5 7" />
            <circle cx="160" cy="160" r="118" stroke="currentColor" strokeWidth="0.6" />
          </svg>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <CinematicReveal variant="rise" className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-[#E5B45B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {language === 'kn' ? 'ಕನ್ನಡ ಪರಂಪರೆಯ ಡಿಜಿಟಲ್ ಸಂರಕ್ಷಣೆ' : 'Prachina Kannada Digital Museum'}
              </span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FFF9ED] leading-[1.08]">
              {language === 'kn'
                ? 'ಗತಕಾಲದ ಸಂರಕ್ಷಣೆ. ಭವಿಷ್ಯಕ್ಕೆ ಪ್ರೇರಣೆ.'
                : 'Preserving the Past. Inspiring the Future.'}
            </h2>

            {language === 'en' && (
              <p className="font-kannada text-lg sm:text-xl text-[#E5B45B] font-semibold">
                ಗತಕಾಲದ ಸಂರಕ್ಷಣೆ. ಭವಿಷ್ಯಕ್ಕೆ ಪ್ರೇರಣೆ.
              </p>
            )}

            <div className="flex justify-center pt-1">
              <GoldRuleDraw className="h-0.5 w-28 rounded-full bg-gradient-to-r from-transparent via-[#E5B45B] to-transparent" />
            </div>

            <p className="text-base sm:text-lg text-[#EAE0CE] leading-relaxed max-w-2xl mx-auto font-normal">
              {language === 'kn'
                ? 'ಕರ್ನಾಟಕದ ಪರಂಪರೆಯನ್ನು ಜೀವಂತವಾಗಿಟ್ಟಿರುವ ಪ್ರಾಚೀನ ಶಾಸನಗಳು, ಸಂಸ್ಕೃತಿ ಮತ್ತು ಚರಿತ್ರೆಯನ್ನು ಮುಂದಿನ ಪೀಳಿಗೆಗಾಗಿ ಅನ್ವೇಷಿಸಿ.'
                : "Explore the inscriptions, culture and stories that keep Karnataka's heritage alive."}
            </p>
          </CinematicReveal>

          <CinematicReveal variant="curtain" delay={0.14} className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onStartUpload}
              className="heritage-shine inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-gradient-to-r from-[#C49A45] to-[#E5B45B] hover:from-[#D1A854] hover:to-[#EFC36B] text-[#1D150F] text-sm font-bold shadow-[0_14px_34px_-6px_rgba(229,180,91,0.4)] transition-all cursor-pointer"
            >
              <span>{language === 'kn' ? 'ನಿಮ್ಮ ಪಯಣ ಪ್ರಾರಂಭಿಸಿ' : 'Begin Your Journey'}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenLibrary}
              className="inline-flex items-center gap-2 px-6 py-4 rounded-xl border border-[#E5B45B]/55 bg-[#F8F3E8]/10 hover:bg-[#F8F3E8]/20 text-[#FFF9ED] text-sm font-semibold backdrop-blur-md transition-colors cursor-pointer"
            >
              <LandmarkIconFallback />
              <span>{language === 'kn' ? 'ಶಾಸನ ಗ್ರಂಥಾಲಯ ವೀಕ್ಷಿಸಿ' : 'Browse Archive'}</span>
            </motion.button>
          </CinematicReveal>
        </div>
      </section>
    </div>
  );
}

function LandmarkIconFallback() {
  return <Compass className="w-4 h-4 text-[#E5B45B]" />;
}
