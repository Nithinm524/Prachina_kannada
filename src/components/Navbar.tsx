import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpenCheck,
  ChevronDown,
  FolderKanban,
  Landmark,
  Menu,
  ScanSearch,
  X,
} from 'lucide-react';
import type { Language, NavSection } from '../types/inscription';
import { getCopy } from '../data/translations';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  language: Language;
  onToggleLanguage: () => void;
  headerVisible?: boolean;
}

export function Navbar({
  activeSection,
  onNavigate,
  language,
  onToggleLanguage,
  headerVisible = true,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const studioMenuRef = useRef<HTMLDivElement>(null);

  const copy = getCopy(language);

  useEffect(() => {
    if (!studioOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (studioMenuRef.current && !studioMenuRef.current.contains(e.target as Node)) {
        setStudioOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [studioOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const primaryLinks: Array<{
    id: NavSection;
    labelEn: string;
    labelKn: string;
  }> = [
    { id: 'home', labelEn: 'Home', labelKn: copy.nav.home },
    { id: 'inscriptions', labelEn: 'Inscriptions', labelKn: 'ಶಾಸನಗಳು' },
    { id: 'districts', labelEn: 'Districts', labelKn: 'ಜಿಲ್ಲೆಗಳು' },
    { id: 'traditions', labelEn: 'Traditions', labelKn: 'ಪರಂಪರೆ ಕಲೆ' },
    { id: 'heritage', labelEn: 'Heritage', labelKn: 'ತಾಣಗಳು' },
    { id: 'about', labelEn: 'About', labelKn: copy.nav.about },
  ];

  const studioRoutes: Array<{ id: NavSection; label: string; Icon: typeof ScanSearch }> = [
    { id: 'read', label: copy.nav.read, Icon: ScanSearch },
    { id: 'library', label: copy.nav.library, Icon: Landmark },
    { id: 'learning', label: copy.nav.learning, Icon: BookOpenCheck },
    { id: 'workspace', label: copy.nav.workspace, Icon: FolderKanban },
  ];

  const isStudioRouteActive =
    activeSection === 'read' ||
    activeSection === 'library' ||
    activeSection === 'learning' ||
    activeSection === 'workspace';

  return (
    <header
      id="main-header"
      style={{
        opacity: headerVisible ? 1 : 0,
        transform: headerVisible ? 'translate3d(0,0,0)' : 'translate3d(0,-36px,0)',
      }}
      className="fixed top-0 inset-x-0 z-40 bg-[#0c0a07]/92 border-b border-[#d4a24f]/25 text-[#f4ece2] transition-all duration-700 ease-out"
    >
      <div className="max-w-[1536px] mx-auto px-3 min-[360px]:px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: PRACHINA KANNADA / DIGITAL EPIGRAPHIC MUSEUM */}
        <button
          type="button"
          data-cursor="72"
          onClick={() => {
            setMobileOpen(false);
            onNavigate('home');
          }}
          className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a24f] rounded-sm min-w-0 cursor-pointer"
        >
          <span className="block font-oswald text-[13px] min-[360px]:text-base sm:text-lg font-bold tracking-[0.08em] min-[360px]:tracking-[0.16em] uppercase text-[#f4ece2] group-hover:text-[#d4a24f] transition-colors whitespace-nowrap">
            {language === 'kn' ? (
              <span className="font-kannada tracking-normal text-xl">ಪ್ರಾಚೀನ ಕನ್ನಡ</span>
            ) : (
              'PRACHINA KANNADA'
            )}
          </span>
          <span className="hidden sm:block font-montserrat text-[9px] font-medium uppercase tracking-[0.26em] text-[#b9a993] group-hover:text-[#f4ece2] transition-colors whitespace-nowrap">
            {language === 'kn' ? 'ಡಿಜಿಟಲ್ ಶಾಸನ ಸಂಗ್ರಹಾಲಯ' : 'DIGITAL EPIGRAPHIC MUSEUM'}
          </span>
        </button>

        {/* Center Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-8 text-[13px] font-montserrat font-normal tracking-[0.06em]"
        >
          {primaryLinks.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-cursor="54"
                onClick={() => onNavigate(item.id)}
                className={`group relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a24f] rounded-sm cursor-pointer ${
                  isActive
                    ? 'text-[#d4a24f] font-semibold'
                    : 'text-[#b9a993] hover:text-[#f4ece2]'
                }`}
              >
                <span className={language === 'kn' ? 'font-kannada-sans' : ''}>
                  {language === 'kn' ? item.labelKn : item.labelEn}
                </span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 right-0 bottom-0.5 h-[1.5px] bg-[#d4a24f] transition-transform duration-300 ease-out origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Studio Dropdown, Language Switcher, Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div ref={studioMenuRef} className="relative hidden md:block">
            <button
              type="button"
              data-cursor="60"
              onClick={() => setStudioOpen((prev) => !prev)}
              aria-expanded={studioOpen}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm text-xs font-montserrat font-semibold uppercase tracking-[0.12em] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isStudioRouteActive
                  ? 'border-[#d4a24f] bg-[#d4a24f] text-[#0c0a07]'
                  : 'border-[#d4a24f]/45 bg-[#120f0b] text-[#f4ece2] hover:border-[#d4a24f] hover:text-[#d4a24f]'
              }`}
            >
              <ScanSearch className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ಸ್ಟುಡಿಯೋ' : 'Studio'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  studioOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {studioOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-sm border border-[#d4a24f]/40 bg-[#0c0a07] text-[#f4ece2] shadow-2xl p-1.5 space-y-0.5 z-50">
                {studioRoutes.map(({ id, label, Icon }) => {
                  const active = activeSection === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-cursor="48"
                      onClick={() => {
                        setStudioOpen(false);
                        onNavigate(id);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#d4a24f] text-[#0c0a07] font-semibold'
                          : 'text-[#d9ccb9] hover:bg-[#1e1812] hover:text-[#f4ece2]'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#0c0a07]' : 'text-[#d4a24f]'}`} />
                      <span className={language === 'kn' ? 'font-kannada-sans' : ''}>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            data-cursor="54"
            onClick={onToggleLanguage}
            aria-label={language === 'en' ? 'Switch to Kannada' : 'Switch to English'}
            className="min-h-11 px-2 sm:px-3 py-2 rounded-sm border border-[#f4ece2]/25 hover:border-[#d4a24f] text-xs font-semibold text-[#f4ece2] hover:text-[#d4a24f] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {language === 'en' ? 'ಕನ್ನಡ' : 'English'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="lg:hidden min-h-11 min-w-11 p-2 rounded-sm border border-[#d4a24f]/40 text-[#f4ece2] hover:border-[#d4a24f] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Full-Screen Touch-Friendly Mobile Drawer */}
      {mobileOpen && createPortal(
        <div id="mobile-navigation" aria-label="Mobile navigation" className="lg:hidden fixed inset-x-0 top-16 bottom-0 bg-[#0c0a07]/96 border-t border-[#d4a24f]/25 px-4 sm:px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-y-auto z-50 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d4a24f] pb-2 border-b border-[#d4a24f]/20">
                {language === 'kn' ? 'ಸಂಗ್ರಹಾಲಯ ವಿಭಾಗಗಳು' : 'Museum Navigation'}
              </p>
              {primaryLinks.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate(item.id);
                    }}
                    className={`w-full text-left py-3 text-xl font-oswald tracking-wide uppercase transition-all border-b border-[#f4ece2]/10 flex items-center justify-between cursor-pointer ${
                      active ? 'text-[#d4a24f]' : 'text-[#f4ece2] hover:pl-2 hover:text-[#d4a24f]'
                    }`}
                  >
                    <span className={language === 'kn' ? 'font-kannada tracking-normal' : ''}>
                      {language === 'kn' ? item.labelKn : item.labelEn}
                    </span>
                    {active && <span className="text-xs font-montserrat tracking-widest">ACTIVE</span>}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d4a24f] pb-2 border-b border-[#d4a24f]/20">
                {language === 'kn' ? 'ಶಾಸನ ಸ್ಟುಡಿಯೋ' : 'Epigraphy Studio'}
              </p>
              {studioRoutes.map(({ id, label, Icon }) => {
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate(id);
                    }}
                    className={`w-full flex items-center gap-3 py-3 text-sm font-medium border-b border-[#f4ece2]/10 cursor-pointer ${
                      active ? 'text-[#d4a24f]' : 'text-[#d9ccb9] hover:text-[#f4ece2]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#d4a24f]" />
                    <span className={language === 'kn' ? 'font-kannada-sans' : ''}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="mt-8 py-3 w-full text-center text-xs uppercase tracking-[0.22em] text-[#b9a993] underline underline-offset-4 cursor-pointer"
          >
            {language === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close'}
          </button>
        </div>,
        document.body
      )}
    </header>
  );
}
