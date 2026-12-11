import { ArrowRight } from 'lucide-react';
import type { Language, NavSection } from '../../types/inscription';

interface SharedMemorySectionProps {
  language: Language;
  onNavigate: (section: NavSection) => void;
  onExploreHalmidi: () => void;
  onOpenDynastyTimeline: () => void;
}

interface MarqueeItem {
  label: string;
  labelKn: string;
  outlined?: boolean;
  onClick: () => void;
}

export function SharedMemorySection({
  language,
  onNavigate,
  onExploreHalmidi,
  onOpenDynastyTimeline,
}: SharedMemorySectionProps) {
  const row1: MarqueeItem[] = [
    { label: 'HALMIDI', labelKn: 'ಹಲ್ಮಿಡಿ', onClick: onExploreHalmidi },
    { label: 'KADAMBA', labelKn: 'ಕದಂಬ', outlined: true, onClick: onOpenDynastyTimeline },
    { label: 'CHALUKYA', labelKn: 'ಚಾಲುಕ್ಯ', onClick: onOpenDynastyTimeline },
    { label: 'HOYSALA', labelKn: 'ಹೊಯ್ಸಳ', outlined: true, onClick: onOpenDynastyTimeline },
    { label: 'VIJAYANAGARA', labelKn: 'ವಿಜಯನಗರ', onClick: () => onNavigate('heritage') },
    { label: 'KANNADA', labelKn: 'ಕನ್ನಡ', outlined: true, onClick: () => onNavigate('learning') },
    { label: 'SHILASHASANA', labelKn: 'ಶಿಲಾಶಾಸನ', onClick: () => onNavigate('inscriptions') },
  ];

  const row2: MarqueeItem[] = [
    { label: 'BADAMI', labelKn: 'ಬಾದಾಮಿ', outlined: true, onClick: () => onNavigate('heritage') },
    { label: 'TALAGUNDA', labelKn: 'ತಾಳಗುಂದ', onClick: () => onNavigate('library') },
    { label: 'SHRAVANABELAGOLA', labelKn: 'ಶ್ರವಣಬೆಳಗೊಳ', outlined: true, onClick: () => onNavigate('heritage') },
    { label: 'KAPPE ARABHATTA', labelKn: 'ಕಪ್ಪೆ ಅರಭಟ್ಟ', onClick: () => onNavigate('library') },
    { label: 'HALEGANNADA', labelKn: 'ಹಳೆಗನ್ನಡ', outlined: true, onClick: () => onNavigate('learning') },
    { label: 'PATTADAKAL', labelKn: 'ಪಟ್ಟದಕಲ್ಲು', onClick: () => onNavigate('heritage') },
  ];

  const row3: MarqueeItem[] = [
    { label: 'BELUR', labelKn: 'ಬೇಲೂರು', onClick: () => onNavigate('heritage') },
    { label: 'HAMPI', labelKn: 'ಹಂಪಿ', outlined: true, onClick: () => onNavigate('heritage') },
    { label: 'MYSURU', labelKn: 'ಮೈಸೂರು', onClick: () => onNavigate('districts') },
    { label: 'KAVIRAJAMARGA', labelKn: 'ಕವಿರಾಜಮಾರ್ಗ', outlined: true, onClick: () => onNavigate('learning') },
    { label: 'YAKSHAGANA', labelKn: 'ಯಕ್ಷಗಾನ', onClick: () => onNavigate('traditions') },
    { label: 'PURVADA HALEGANNADA', labelKn: 'ಪೂರ್ವದ ಹಳೆಗನ್ನಡ', outlined: true, onClick: onExploreHalmidi },
  ];

  return (
    <section
      id="shared-memory"
      className="relative w-full min-h-screen py-24 lg:py-32 flex flex-col justify-between bg-transparent"
    >
      {/* Top Editorial Block Balanced Beside the Floating Kannada Letter ಕ Particle Cloud */}
      <div className="max-w-[1536px] mx-auto w-full px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
          <div className="lg:col-span-7 space-y-6">
            <p className="font-montserrat text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-[#d4a24f]">
              {language === 'kn' ? 'ಕನ್ನಡದ ಅಕ್ಷರ ಪರಂಪರೆ' : 'LIVING MEMORY OF KARNATAKA'}
            </p>

            <h2
              data-amount="1.8"
              className="words-splitted font-oswald font-bold uppercase text-[3.35rem] sm:text-[5.25rem] xl:text-[6.75rem] leading-[0.94] tracking-[0.01em] text-[#f4ece2]"
            >
              {language === 'kn' ? (
                <>
                  <span className="font-kannada block normal-case tracking-normal text-4xl sm:text-6xl xl:text-7xl leading-[1.15]">
                    ನಮ್ಮ
                  </span>
                  <span className="font-kannada block normal-case tracking-normal text-outline text-4xl sm:text-6xl xl:text-7xl leading-[1.15]">
                    ಹಂಚಿದ
                  </span>
                  <span className="font-kannada block normal-case tracking-normal text-4xl sm:text-6xl xl:text-7xl leading-[1.15]">
                    ಸ್ಮೃತಿ
                  </span>
                </>
              ) : (
                <>
                  <span className="block">OUR</span>
                  <span className="block text-outline">SHARED</span>
                  <span className="block">MEMORY</span>
                </>
              )}
            </h2>

            <p
              data-amount="1.4"
              className={`words-splitted font-montserrat font-light text-base sm:text-xl leading-[1.45] text-[#d9ccb9] max-w-[520px] ${
                language === 'kn' ? 'font-kannada-sans' : ''
              }`}
            >
              {language === 'kn'
                ? 'ಪ್ರತಿಯೊಂದು ಶಿಲೆಯೂ ಒಂದು ಸ್ಮೃತಿಯನ್ನು ಉಳಿಸುತ್ತದೆ. ಪ್ರತಿಯೊಂದು ಶಾಸನವೂ ಭಾಷೆಯನ್ನು ಹೊರುತ್ತದೆ. ಪ್ರತಿಯೊಂದು ಪೀಳಿಗೆಯೂ ಪರಂಪರೆಯನ್ನು ಜೀವಂತವಾಗಿಡುತ್ತದೆ.'
                : 'Every stone preserves a memory. Every inscription carries a language. Every generation keeps our heritage alive.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                data-cursor="80"
                onClick={() => onNavigate('heritage')}
                className="group inline-flex items-center gap-3 px-7 py-4 rounded-sm bg-[#d4a24f] hover:bg-[#e1b567] text-[#0c0a07] font-montserrat text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-all cursor-pointer"
              >
                <span className={language === 'kn' ? 'font-kannada-sans' : ''}>
                  {language === 'kn'
                    ? 'ಕನ್ನಡದ ಕಥೆಯನ್ನು ಅರಿಯಿರಿ'
                    : 'DISCOVER THE STORY OF KANNADA'}
                </span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                data-cursor="64"
                onClick={() => onNavigate('learning')}
                className="px-5 py-4 rounded-sm border border-[#f4ece2]/35 hover:border-[#d4a24f] text-[#f4ece2] hover:text-[#d4a24f] font-montserrat text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                {language === 'kn' ? 'ಲಿಪಿ ಮತ್ತು ಭಾಷೆ ಕಲಿಯಿರಿ' : 'Kannada Learning'}
              </button>
            </div>
          </div>

          {/* Right 5 Columns Left Open for Giant Glowing Kannada ಕ Particle Sculpture */}
          <div
            aria-hidden="true"
            className="lg:col-span-5 min-h-[220px] sm:min-h-[280px] lg:min-h-[380px] flex items-end justify-center lg:justify-end pointer-events-none"
          >
            <p className="font-montserrat text-[10px] uppercase tracking-[0.26em] text-[#b9a993]/60">
              {language === 'kn' ? 'ಕ · ಕನ್ನಡ ವರ್ಣಮಾಲೆಯ ಮೂಲಾಕ್ಷರ' : 'KANNADA GLYPH · ಕ'}
            </p>
          </div>
        </div>
      </div>

      {/* Three Alternating-Direction Verified Kannada Heritage Marquees (pure React 4x repeat) */}
      <div className="relative w-full overflow-hidden pt-16 lg:pt-24 space-y-6 lg:space-y-8">
        {[
          { items: row1, duration: '32', reverse: false },
          { items: row2, duration: '36', reverse: true },
          { items: row3, duration: '29', reverse: false },
        ].map((strip, rowIdx) => (
          <div
            key={rowIdx}
            data-duration={strip.duration}
            data-direction={strip.reverse ? 'reverse' : undefined}
            className="litho-strip-marquee litho-strip font-oswald font-semibold uppercase text-[40px] sm:text-[62px] lg:text-[82px] leading-none"
          >
            {[0, 1, 2, 3].map((copyIdx) => (
              <span key={copyIdx} aria-hidden={copyIdx > 0} className="inline-flex items-center">
                {strip.items.map((entry) => (
                  <span
                    key={`${rowIdx}-${copyIdx}-${entry.label}`}
                    className="inline-flex items-center mr-6 sm:mr-10 lg:mr-12"
                  >
                    <button
                      type="button"
                      data-cursor="64"
                      tabIndex={copyIdx > 0 ? -1 : 0}
                      onClick={entry.onClick}
                      className={`transition-colors cursor-pointer ${
                        entry.outlined
                          ? 'text-outline hover:text-[#d4a24f]'
                          : 'text-[#f4ece2] hover:text-[#d4a24f]'
                      }`}
                    >
                      {language === 'kn' ? entry.labelKn : entry.label}
                    </button>
                    <span
                      aria-hidden="true"
                      className="ml-6 sm:ml-10 lg:ml-12 w-2 h-2 rounded-full bg-[#d4a24f]/80 shrink-0"
                    />
                  </span>
                ))}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
