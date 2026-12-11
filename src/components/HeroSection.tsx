import { ArrowRight, Compass, ScrollText } from 'lucide-react';
import type { Language } from '../types/inscription';
import halmidiImage from '../assets/images/inscription_halmidi_1795080555185.jpg';

interface HeroSectionProps {
  language: Language;
  introReady: boolean;
  onExploreHeritage: () => void;
  onDiscoverInscriptions: () => void;
  onExploreHalmidi: () => void;
  onStartUpload: () => void;
}

export function HeroSection({
  language,
  introReady,
  onExploreHeritage,
  onDiscoverInscriptions,
  onExploreHalmidi,
  onStartUpload,
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative w-full min-h-screen flex flex-col justify-between pt-24 sm:pt-28 pb-10 lg:pb-12 px-4 sm:px-6 lg:px-10 bg-transparent"
    >
      <div className="max-w-[1536px] mx-auto w-full my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center py-6 lg:py-8">
        {/* Left Editorial Typography & Actions */}
        <div className="lg:col-span-7 space-y-5 sm:space-y-6">
          <p className="font-montserrat text-[11px] sm:text-xs font-medium uppercase tracking-[0.28em] text-[#d4a24f]">
            {language === 'kn'
              ? 'ಡಿಜಿಟಲ್ ಶಾಸನ ಸಂಗ್ರಹಾಲಯ · ಕರ್ನಾಟಕ'
              : 'DIGITAL EPIGRAPHIC MUSEUM · KARNATAKA'}
          </p>

          <div className="space-y-2.5">
            <h1
              id="main-title"
              style={{ opacity: introReady ? 1 : 0 }}
              className="font-oswald font-bold uppercase tracking-[0.015em] leading-[0.9] text-[#f4ece2] text-[clamp(3.35rem,9.2vw,7.4rem)]"
            >
              {language === 'kn' ? (
                <>
                  <span className="font-kannada block normal-case tracking-normal text-[clamp(2.5rem,6.5vw,5.2rem)] leading-[1.08]">
                    ಪ್ರಾಚೀನ ಕನ್ನಡ
                  </span>
                  <span className="block text-outline text-[clamp(1.65rem,3.4vw,2.75rem)] tracking-[0.08em] mt-2">
                    PRACHINA KANNADA
                  </span>
                </>
              ) : (
                <>
                  <span className="block">PRACHINA</span>
                  <span className="block text-outline">KANNADA</span>
                </>
              )}
            </h1>

            <div className="font-kannada text-lg sm:text-2xl text-[#d9b892] font-semibold tracking-normal leading-relaxed pt-1">
              <p>ಪ್ರಾಚೀನ ಕನ್ನಡ</p>
              <p className="text-[#b9a993] text-base sm:text-xl font-normal">
                ಶಿಲಾಶಾಸನ ಪರಂಪರೆ
              </p>
            </div>
          </div>

          <p className="font-oswald text-xl sm:text-2xl lg:text-[1.75rem] tracking-[0.04em] uppercase text-[#d4a24f]">
            {language === 'kn'
              ? 'ಪ್ರತಿಯೊಂದು ಶಾಸನದಲ್ಲೂ ಒಂದು ಕಥೆಯಿದೆ.'
              : 'Every Inscription Holds a Story.'}
          </p>

          <p
            id="main-description"
            style={{ opacity: introReady ? 1 : 0 }}
            className={`font-montserrat font-light text-base sm:text-xl lg:text-[1.32rem] leading-[1.45] text-[#d9ccb9] max-w-[560px] ${
              language === 'kn' ? 'font-kannada-sans' : ''
            }`}
          >
            {language === 'kn'
              ? 'ಕರ್ನಾಟಕದ ಭಾಷೆ, ಶಿಲಾಶಾಸನಗಳು, ಇತಿಹಾಸ ಮತ್ತು ಜೀವಂತ ಪರಂಪರೆಯನ್ನು ಅನ್ವೇಷಿಸಿ.'
              : 'Explore the language, inscriptions, history and living heritage of Karnataka.'}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              data-cursor="72"
              onClick={onExploreHeritage}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sm bg-[#d4a24f] hover:bg-[#e1b567] text-[#0c0a07] font-montserrat text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-all whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span className={language === 'kn' ? 'font-kannada-sans' : ''}>
                {language === 'kn' ? 'ಪರಂಪರೆ ಅನ್ವೇಷಿಸಿ' : 'EXPLORE THE HERITAGE'}
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              data-cursor="72"
              onClick={onDiscoverInscriptions}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sm border border-[#f4ece2]/40 bg-[#0c0a07]/75 hover:border-[#d4a24f] hover:text-[#d4a24f] text-[#f4ece2] font-montserrat text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] transition-all whitespace-nowrap cursor-pointer"
            >
              <ScrollText className="w-4 h-4 text-[#d4a24f]" />
              <span className={language === 'kn' ? 'font-kannada-sans' : ''}>
                {language === 'kn' ? 'ಶಾಸನಗಳನ್ನು ಅರಿಯಿರಿ' : 'DISCOVER INSCRIPTIONS'}
              </span>
            </button>
          </div>

          {/* Direct link to AI Inscription Reader Studio */}
          <div className="pt-1">
            <button
              type="button"
              data-cursor="56"
              onClick={onStartUpload}
              className="group inline-flex items-center gap-2 font-montserrat text-xs sm:text-sm font-medium text-[#b9a993] hover:text-[#f4ece2] underline decoration-[#d4a24f]/60 underline-offset-4 transition-colors cursor-pointer"
            >
              <span className={language === 'kn' ? 'font-kannada-sans' : ''}>
                {language === 'kn'
                  ? 'ಎಐ ಶಾಸನ ಓದುಗ ಸ್ಟುಡಿಯೋ ತೆರೆಯಿರಿ'
                  : 'Open the AI Inscription Reader Studio'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#d4a24f] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right Side: Gold-Framed Authentic Halmidi Inscription Showcase */}
        <div className="lg:col-span-5 flex lg:justify-end">
          <button
            type="button"
            data-cursor="84"
            onClick={onExploreHalmidi}
            className="group relative w-full max-w-[390px] text-left rounded-sm border border-[#d4a24f]/60 bg-[#0c0a07]/82 p-4 sm:p-5 transition-all duration-500 hover:border-[#d4a24f] hover:shadow-[0_24px_60px_-16px_rgba(212,162,79,0.28)] cursor-pointer overflow-hidden"
          >
            {/* Subtle Museum Light Sheen on Hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-[#d4a24f]/15 to-transparent"
            />

            <div className="flex items-center justify-between text-[10px] font-montserrat font-semibold uppercase tracking-[0.24em] text-[#d4a24f] pb-3 border-b border-[#d4a24f]/25">
              <span>{language === 'kn' ? 'ಶಾಸನ ಸಂಗ್ರಹ' : 'EPIGRAPHIC ARCHIVE'}</span>
              <span>{language === 'kn' ? 'ಕ್ರಿ.ಶ. ೪೫೦' : 'c. 450 CE'}</span>
            </div>

            <div className="relative mt-3.5 aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#d4a24f]/35 bg-[#19140e]">
              <img
                src={halmidiImage}
                alt="Halmidi Shasana sandstone inscription in Kadamba script"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                draggable={false}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0a07]/80 via-transparent to-transparent" />
            </div>

            <div className="pt-4 space-y-2">
              <p className="font-montserrat text-[11px] font-medium uppercase tracking-[0.18em] text-[#b9a993]">
                {language === 'kn' ? 'ಕದಂಬ ವಂಶ · ಹಾಸನ ಜಿಲ್ಲೆ' : 'Kadamba Dynasty · Hassan District'}
              </p>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-oswald text-2xl font-semibold tracking-wide text-[#f4ece2] group-hover:text-[#d4a24f] transition-colors">
                  {language === 'kn' ? 'ಹಲ್ಮಿಡಿ ಶಾಸನ' : 'Halmidi Shasana'}
                </h2>
                <span className="font-kannada text-sm text-[#d9b892]">ಹಲ್ಮಿಡಿ ಶಾಸನ</span>
              </div>
              <p className="font-kannada text-base sm:text-[17px] text-[#f4ece2]/95 leading-relaxed pt-1 border-t border-[#f4ece2]/10">
                “ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್ · ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್”
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <div className="pt-4 flex justify-center">
        <button
          type="button"
          data-cursor="56"
          onClick={onExploreHeritage}
          className="flex flex-col items-center gap-2 text-[#d4a24f] hover:text-[#f4ece2] transition-colors cursor-pointer"
        >
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.28em]">
            {language === 'kn' ? 'ಅನ್ವೇಷಿಸಲು ಸ್ಕ್ರಾಲ್ ಮಾಡಿ' : 'SCROLL TO EXPLORE'}
          </span>
          <span className="w-px h-7 bg-gradient-to-b from-[#d4a24f] to-transparent" />
        </button>
      </div>
    </section>
  );
}
