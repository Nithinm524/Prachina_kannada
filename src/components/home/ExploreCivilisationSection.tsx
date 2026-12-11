import type { Language, NavSection } from '../../types/inscription';

interface ExploreCivilisationSectionProps {
  language: Language;
  onNavigate: (section: NavSection) => void;
  onExploreHalmidi: () => void;
  onOpenLearning: (tab?: 'vocab' | 'expressions' | 'script') => void;
  onOpenDynastyTimeline: () => void;
}

interface CivilisationColumn {
  headingEn: string;
  headingKn: string;
  items: Array<{
    labelEn: string;
    labelKn: string;
    onClick: () => void;
  }>;
}

export function ExploreCivilisationSection({
  language,
  onNavigate,
  onExploreHalmidi,
  onOpenLearning,
  onOpenDynastyTimeline,
}: ExploreCivilisationSectionProps) {
  const columns: CivilisationColumn[] = [
    {
      headingEn: 'INSCRIPTIONS',
      headingKn: 'ಶಿಲಾಶಾಸನಗಳು',
      items: [
        {
          labelEn: 'Halmidi Shasana',
          labelKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ',
          onClick: onExploreHalmidi,
        },
        {
          labelEn: 'Ancient Kannada inscriptions',
          labelKn: 'ಪ್ರಾಚೀನ ಕನ್ನಡ ಶಾಸನಗಳು',
          onClick: () => onNavigate('inscriptions'),
        },
        {
          labelEn: 'Epigraphic records',
          labelKn: 'ಶಾಸನ ದಾಖಲೆಗಳು',
          onClick: () => onNavigate('library'),
        },
      ],
    },
    {
      headingEn: 'LANGUAGE',
      headingKn: 'ಕನ್ನಡ ಭಾಷೆ',
      items: [
        {
          labelEn: 'Evolution of Kannada script',
          labelKn: 'ಕನ್ನಡ ಲಿಪಿಯ ವಿಕಾಸ',
          onClick: () => onOpenLearning('script'),
        },
        {
          labelEn: 'Ancient Kannada literature',
          labelKn: 'ಪ್ರಾಚೀನ ಕನ್ನಡ ಸಾಹಿತ್ಯ',
          onClick: () => onOpenLearning('vocab'),
        },
        {
          labelEn: 'Kannada writing systems',
          labelKn: 'ಕನ್ನಡ ಬರವಣಿಗೆ ವ್ಯವಸ್ಥೆ',
          onClick: () => onNavigate('read'),
        },
      ],
    },
    {
      headingEn: 'LAND & PEOPLE',
      headingKn: 'ನಾಡು ಮತ್ತು ಜನ',
      items: [
        {
          labelEn: 'Karnataka districts',
          labelKn: 'ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆಗಳು',
          onClick: () => onNavigate('districts'),
        },
        {
          labelEn: 'Historical dynasties',
          labelKn: 'ಐತಿಹಾಸಿಕ ರಾಜವಂಶಗಳು',
          onClick: onOpenDynastyTimeline,
        },
        {
          labelEn: 'Important heritage locations',
          labelKn: 'ಪ್ರಮುಖ ಪರಂಪರೆ ತಾಣಗಳು',
          onClick: () => onNavigate('heritage'),
        },
      ],
    },
    {
      headingEn: 'LIVING CULTURE',
      headingKn: 'ಜೀವಂತ ಸಂಸ್ಕೃತಿ',
      items: [
        {
          labelEn: 'Folk traditions',
          labelKn: 'ಜಾನಪದ ಪರಂಪರೆಗಳು',
          onClick: () => onNavigate('traditions'),
        },
        {
          labelEn: 'Festivals',
          labelKn: 'ಹಬ್ಬಗಳು ಮತ್ತು ಉತ್ಸವಗಳು',
          onClick: () => onNavigate('traditions'),
        },
        {
          labelEn: 'Art and architecture',
          labelKn: 'ಕಲೆ ಮತ್ತು ವಾಸ್ತುಶಿಲ್ಪ',
          onClick: () => onNavigate('heritage'),
        },
        {
          labelEn: 'Cultural practices',
          labelKn: 'ಸಾಂಸ್ಕೃತಿಕ ಆಚರಣೆಗಳು',
          onClick: () => onNavigate('traditions'),
        },
      ],
    },
  ];

  return (
    <section
      id="explore-civilisation"
      className="relative w-full min-h-screen py-20 lg:py-28 flex flex-col justify-between bg-transparent"
    >
      {/* Large Alternating Outline / Solid Animated Marquee (pure React 4x repeat) */}
      <div className="w-full overflow-hidden relative">
        <div
          data-duration="30"
          className="litho-strip-marquee litho-strip font-oswald font-semibold uppercase text-[60px] sm:text-[96px] xl:text-[138px] leading-[1.05]"
        >
          {[0, 1, 2, 3].map((copyIdx) => (
            <span key={copyIdx} aria-hidden={copyIdx > 0} className="inline-flex items-center">
              <span className="text-outline mr-8 sm:mr-12 xl:mr-20">
                {language === 'kn' ? 'ನಮ್ಮ ಪರಂಪರೆ' : 'OUR HERITAGE'}
              </span>
              <span className="text-[#f4ece2] mr-8 sm:mr-12 xl:mr-20">
                {language === 'kn' ? 'ನಮ್ಮ ಪರಂಪರೆ' : 'OUR HERITAGE'}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Central Atmospheric Stage for the Morphing Karnataka Temple Particle Sculpture */}
      <div
        aria-hidden="true"
        className="h-[24vh] sm:h-[30vh] lg:h-[36vh] pointer-events-none flex items-end justify-center pb-4"
      >
        <p className="font-montserrat text-[10px] uppercase tracking-[0.28em] text-[#b9a993]/70">
          {language === 'kn'
            ? 'ಕದಂಬ · ಚಾಲುಕ್ಯ · ಹೊಯ್ಸಳ ವಾಸ್ತು ವಿನ್ಯಾಸ'
            : 'ANCIENT KARNATAKA VESARA ARCHITECTURE'}
        </p>
      </div>

      {/* 4 Editorial Content Columns with White Wipe Hover Inversion */}
      <div className="max-w-[1536px] mx-auto w-full px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {columns.map((col) => (
            <div key={col.headingEn} className="space-y-4">
              <h3
                data-amount="0.8"
                className="words-splitted font-oswald text-[2rem] font-semibold uppercase tracking-[0.02em] leading-[1.15] text-[#f4ece2] border-b border-[#f4ece2]/55 pb-3.5"
              >
                {language === 'kn' ? col.headingKn : col.headingEn}
              </h3>
              <ul className="space-y-1">
                {col.items.map((item) => (
                  <li key={item.labelEn} className="litho-wipe-item litho-stagger-li">
                    <button
                      type="button"
                      data-cursor="56"
                      onClick={item.onClick}
                      className={`litho-wipe-label w-full text-left py-1.5 font-montserrat text-[1.02rem] font-normal text-[#b9a993] transition-colors cursor-pointer ${
                        language === 'kn' ? 'font-kannada-sans' : ''
                      }`}
                    >
                      {language === 'kn' ? item.labelKn : item.labelEn}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
