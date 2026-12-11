import { motion } from 'motion/react';
import type { Language } from '../types/inscription';
import { getCopy } from '../data/translations';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  Exhibition3DCard,
  FloatingHeritageMotif,
  GoldRuleDraw,
  GoldenDustField,
  ScrollDepthStage,
} from './motion/HeritageMotion';

interface AboutSectionProps {
  language: Language;
  onStartUpload: () => void;
}

export function AboutSection({ language, onStartUpload }: AboutSectionProps) {
  const copy = getCopy(language);

  return (
    <section className="heritage-atmosphere min-h-screen bg-[#F8F3E8] text-[#292821] relative overflow-hidden">
      <ArchitecturalLightRays tone="gold" />
      <GoldenDustField tone="gold" count={9} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="top-10 -right-12 hidden md:block opacity-65"
        parallaxOffset={66}
      />
      <FloatingHeritageMotif
        variant="glyph"
        glyphText="ಶಾಸನ"
        positionClassName="bottom-16 left-8 hidden lg:block"
        parallaxOffset={48}
        reverse
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10 relative z-10">
        <CinematicReveal variant="curtain" className="border-b border-[#C49A45]/30 pb-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
            {language === 'kn' ? 'ದೃಷ್ಟಿಕೋನ' : 'Curatorial Mission'}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#292821]">
            {copy.about.title}
          </h2>
          <GoldRuleDraw className="h-0.5 w-24 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
          <p
            className={`text-base text-[#594638] font-medium ${
              language === 'kn' ? 'font-kannada-sans' : ''
            }`}
          >
            {copy.about.subtitle}
          </p>
        </CinematicReveal>

        <ScrollDepthStage className="space-y-8 text-sm sm:text-base text-[#594638] leading-relaxed">
          <CinematicReveal variant="rise" delay={0.08}>
            <p className="max-w-3xl text-base sm:text-lg leading-relaxed text-[#292821]">
              <strong className="text-[#713B36]">Prachina Kannada (ಪ್ರಾಚೀನ ಕನ್ನಡ)</strong> bridges museum-grade epigraphic
              archival presentation with modern paleographic research workflows—helping scholars,
              students, and heritage readers examine Karnataka’s ancient inscriptions from 5th-century
              Kadamba grants like the Halmidi Shasana to Chalukya and Hoysala records.
            </p>
          </CinematicReveal>

          <div className="heritage-perspective grid grid-cols-1 md:grid-cols-2 gap-6">
            <Exhibition3DCard
              delay={0.08}
              className="heritage-shine p-6 rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 space-y-2.5 shadow-sm hover:shadow-[0_16px_32px_-8px_rgba(113,59,54,0.2)] transition-shadow"
            >
              <h3 className="font-display text-xl font-bold text-[#713B36]">
                Scholarly Integrity
              </h3>
              <p className="text-sm leading-relaxed text-[#594638]">
                Weathered stone often leaves eroded or fractured characters. Our recognition and
                translation interfaces explicitly surface uncertain glyphs and unreadable segments
                rather than inventing missing history.
              </p>
            </Exhibition3DCard>

            <Exhibition3DCard
              delay={0.14}
              className="heritage-shine p-6 rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/85 space-y-2.5 shadow-sm hover:shadow-[0_16px_32px_-8px_rgba(73,107,80,0.2)] transition-shadow"
            >
              <h3 className="font-display text-xl font-bold text-[#496B50]">
                Modular Service Architecture
              </h3>
              <p className="text-sm leading-relaxed text-[#594638]">
                Optical recognition (<code className="text-xs font-semibold text-[#713B36]">IOcrService</code>) and historical
                modern-Kannada translation (<code className="text-xs font-semibold text-[#713B36]">ITranslationService</code>)
                are cleanly decoupled so specialized models can be connected seamlessly.
              </p>
            </Exhibition3DCard>
          </div>

          <CinematicReveal variant="rise" delay={0.16}>
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.985 }}
              onClick={onStartUpload}
              className="heritage-shine px-6 py-3 rounded-xl bg-gradient-to-r from-[#A95636] to-[#713B36] hover:from-[#944A2D] hover:to-[#5E2F2B] text-[#F8F3E8] text-sm font-bold shadow-sm transition-all"
            >
              {copy.hero.uploadCta}
            </motion.button>
          </CinematicReveal>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
