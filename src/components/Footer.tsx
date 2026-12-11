import type { Language, NavSection } from '../types/inscription';
import { getCopy } from '../data/translations';

interface FooterProps {
  language: Language;
  onNavigate: (section: NavSection) => void;
}

export function Footer({ language, onNavigate }: FooterProps) {
  const copy = getCopy(language);

  return (
    <footer className="relative z-10 border-t border-[#d4a24f]/25 bg-[#0c0a07] text-[#f4ece2]">
      {/* Kavirajamarga Epigraphic Quote Ribbon */}
      <div className="border-b border-[#d4a24f]/15 bg-[#120f0b]/90 py-6 px-4 sm:px-6 text-center space-y-1.5">
        <p className="font-kannada text-base sm:text-xl font-semibold text-[#d9b892]">
          “ಕಾವೇರಿಯಿಂದಮಾ ಗೋದಾವರಿವರಮಿರ್ಪ ನಾಡದಾ ಕನ್ನಡದೊಳ್”
        </p>
        <p className="font-montserrat text-[11px] uppercase tracking-[0.18em] text-[#b9a993]">
          {language === 'kn'
            ? 'ಕವಿರಾಜಮಾರ್ಗ (ಕ್ರಿ.ಶ. ೮೫೦) · ಅಮೋಘವರ್ಷ ನೃಪತುಂಗ'
            : 'Kavirajamarga (c. 850 CE) · Era of Amoghavarsha Nrupatunga'}
        </p>
      </div>

      {/* Main Footer Bar */}
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-1.5 max-w-md">
          <p className="font-oswald text-lg font-bold tracking-[0.16em] uppercase text-[#f4ece2]">
            PRACHINA KANNADA ·{' '}
            <span className="font-kannada text-[#d4a24f] normal-case tracking-normal">
              ಪ್ರಾಚೀನ ಕನ್ನಡ
            </span>
          </p>
          <p
            className={`font-montserrat text-xs text-[#b9a993] leading-relaxed ${
              language === 'kn' ? 'font-kannada-sans' : ''
            }`}
          >
            {copy.footer.tagline}
          </p>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-3">
          <nav
            aria-label="Footer museum links"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 font-montserrat text-xs font-semibold uppercase tracking-[0.12em] text-[#d4a24f]"
          >
            {(
              [
                ['home', copy.nav.home],
                ['inscriptions', language === 'kn' ? 'ಶಾಸನಗಳು' : 'Inscriptions'],
                ['districts', language === 'kn' ? 'ಜಿಲ್ಲೆಗಳು' : 'Districts'],
                ['traditions', language === 'kn' ? 'ಪರಂಪರೆ ಕಲೆ' : 'Traditions'],
                ['heritage', language === 'kn' ? 'ತಾಣಗಳು' : 'Heritage'],
                ['about', copy.nav.about],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                data-cursor="50"
                onClick={() => onNavigate(id)}
                className="hover:text-[#f4ece2] transition-colors whitespace-nowrap cursor-pointer"
              >
                {label}
              </button>
            ))}
          </nav>

          <nav
            aria-label="Footer studio tools"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 font-montserrat text-xs font-normal text-[#b9a993]"
          >
            {(['read', 'library', 'learning', 'workspace'] as const).map((id) => (
              <button
                key={id}
                type="button"
                data-cursor="48"
                onClick={() => onNavigate(id)}
                className="hover:text-[#f4ece2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copy.nav[id]}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
