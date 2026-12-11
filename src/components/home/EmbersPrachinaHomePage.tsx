import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpenCheck,
  ChevronRight,
  FolderKanban,
  Landmark,
  Languages,
  Menu,
  Play,
  ScanSearch,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import * as THREE from 'three';
import type { Language, NavSection } from '../../types/inscription';
import halmidiStoneImg from '../../assets/images/hero_halmidi_stone_1795080555286.jpg';
import halmidiPlateImg from '../../assets/images/hero_cinematic_stele_1796216270363.jpg';
import inscriptionImg from '../../assets/images/inscription_halmidi_1795080555185.jpg';

interface EmbersPrachinaHomePageProps {
  language: Language;
  onNavigate: (section: NavSection) => void;
  onExploreHalmidi: () => void;
  onOpenLearning: (tab?: 'vocab' | 'expressions' | 'script') => void;
  onOpenDynastyTimeline: () => void;
  onToggleLanguage: () => void;
}

const ROCK_MOUNDS_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_071757_11ac0e5d-35f5-4e49-bdab-2cee6a7a2ae3.png&w=1344&q=85';

const TEMPLE_COURTYARD_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061140_af2262a5-c52c-472a-be3c-ccfbdf621c3a.png&w=1344&q=85';

const HERITAGE_COURTYARD_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061107_c3030a30-c49e-4b74-be3f-c8a0750c193b.png&w=1344&q=85';

export function EmbersPrachinaHomePage({
  language,
  onNavigate,
  onExploreHalmidi,
  onOpenLearning,
  onOpenDynastyTimeline,
  onToggleLanguage,
}: EmbersPrachinaHomePageProps) {
  const [state, setState] = useState<1 | 2>(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [introStarted, setIntroStarted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState(true);

  const particleMountRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const transitionLockRef = useRef(false);

  // Switch between State 1 and State 2 with lock
  const changeState = useCallback(
    (targetState: 1 | 2) => {
      if (transitionLockRef.current || state === targetState) return;
      transitionLockRef.current = true;
      setIsTransitioning(true);
      setState(targetState);

      window.setTimeout(() => {
        transitionLockRef.current = false;
        setIsTransitioning(false);
      }, 1650);
    },
    [state]
  );

  // Wheel event listener for fixed full-viewport two-state navigation
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      // Don't intercept if inside open modal or drawer
      if (videoModalOpen || mobileMenuOpen) return;
      if (Math.abs(e.deltaY) < 14) return;
      e.preventDefault();

      if (e.deltaY > 0 && state === 1) {
        changeState(2);
      } else if (e.deltaY < 0 && state === 2) {
        changeState(1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [state, changeState, videoModalOpen, mobileMenuOpen]);

  // Touch swipe listener for mobile
  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (videoModalOpen || mobileMenuOpen) return;
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (videoModalOpen || mobileMenuOpen || touchStartY.current === null) return;
      const currentY = e.touches[0].clientY;
      const diffY = touchStartY.current - currentY;

      if (Math.abs(diffY) > 40) {
        e.preventDefault();
        if (diffY > 0 && state === 1) {
          changeState(2);
        } else if (diffY < 0 && state === 2) {
          changeState(1);
        }
        touchStartY.current = null;
      }
    };

    const onTouchEnd = () => {
      touchStartY.current = null;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [state, changeState, videoModalOpen, mobileMenuOpen]);

  // Keyboard navigation (Arrow keys, PageUp/Down, Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (videoModalOpen) {
        if (e.key === 'Escape') setVideoModalOpen(false);
        return;
      }
      if (mobileMenuOpen) {
        if (e.key === 'Escape') setMobileMenuOpen(false);
        return;
      }

      if (['ArrowDown', 'PageDown', ' '].includes(e.key) && state === 1) {
        e.preventDefault();
        changeState(2);
      } else if (['ArrowUp', 'PageUp'].includes(e.key) && state === 2) {
        e.preventDefault();
        changeState(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state, changeState, videoModalOpen, mobileMenuOpen]);

  // Trigger intro sequence on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIntroStarted(true);
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  // Three.js Glowing Golden Dust & Copper Particle Field
  useEffect(() => {
    const container = particleMountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const isSmallScreen = window.innerWidth < 768;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dpr = Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 18);

    // 1,800 Floating glowing particles in deep 3D space
    const count = isSmallScreen ? 300 : 1800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    // Copper, Gold, and Amber palette
    const palette = [
      [217 / 255, 184 / 255, 146 / 255], // Sand #d9b892
      [197 / 255, 121 / 255, 75 / 255],  // Copper #C5794B
      [212 / 255, 162 / 255, 79 / 255],  // Gold #d4a24f
      [237 / 255, 227 / 255, 218 / 255], // Warm ivory #EDE3DA
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;

      const pal = palette[i % palette.length];
      colors[i * 3] = pal[0];
      colors[i * 3 + 1] = pal[1];
      colors[i * 3 + 2] = pal[2];

      scales[i] = Math.random() * 2.8 + 0.6;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Disc Texture
    const discCanvas = document.createElement('canvas');
    discCanvas.width = 64;
    discCanvas.height = 64;
    const ctx = discCanvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1.0)');
    grad.addColorStop(0.3, 'rgba(212,162,79,0.8)');
    grad.addColorStop(0.7, 'rgba(197,121,75,0.25)');
    grad.addColorStop(1, 'rgba(197,121,75,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const particleTex = new THREE.CanvasTexture(discCanvas);

    const material = new THREE.PointsMaterial({
      size: 0.38,
      map: particleTex,
      transparent: true,
      opacity: 0.85,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    let lastRenderTime = lastTime;

    const animate = (now: number) => {
      if (isSmallScreen && now - lastRenderTime < 1000 / 30) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      const dt = (now - lastTime) * 0.001;
      lastTime = now;
      lastRenderTime = now;
      const t = now * 0.0006;

      // Gentle orbital floating
      particles.rotation.y = t * 0.12 + mouseX * 0.15;
      particles.rotation.x = Math.sin(t * 0.18) * 0.08 + mouseY * 0.12;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouseX * 1.5, dt * 2.5);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, mouseY * 1.2, dt * 2.5);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
        lastRenderTime = lastTime;
        rafId = requestAnimationFrame(animate);
      }
    };
    motionPreference.addEventListener('change', onMotionPreferenceChange);
    if (!motionPreference.matches) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(rafId);
      motionPreference.removeEventListener('change', onMotionPreferenceChange);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      particleTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Letters for the oversized background word "PRACHINA"
  const prachinaLetters = ['P', 'R', 'A', 'C', 'H', 'I', 'N', 'A'];

  // Editorial captions for State 1
  const captions = [
    {
      num: '01',
      line1En: 'Ancient inscriptions.',
      line2En: 'Stories preserved.',
      line1Kn: 'ಶಿಲಾಶಾಸನ ಪರಂಪರೆ.',
      line2Kn: 'ಕಾಲದ ಸಾಕ್ಷಿ.',
    },
    {
      num: '02',
      line1En: 'Language through centuries.',
      line2En: 'Knowledge through generations.',
      line1Kn: 'ಶತಮಾನಗಳ ಭಾಷೆ.',
      line2Kn: 'ಪೀಳಿಗೆಗಳ ಜ್ಞಾನ.',
    },
    {
      num: '03',
      line1En: 'Discover Karnataka.',
      line2En: 'Explore its heritage.',
      line1Kn: 'ಕರ್ನಾಟಕ ಅನ್ವೇಷಿಸಿ.',
      line2Kn: 'ಇತಿಹಾಸವನ್ನು ತಿಳಿಯಿರಿ.',
    },
    {
      num: '04',
      line1En: 'Every inscription.',
      line2En: 'A voice from history.',
      line1Kn: 'ಪ್ರತಿಯೊಂದು ಶಾಸನ.',
      line2Kn: 'ಚರಿತ್ರೆಯ ಧ್ವನಿ.',
    },
  ];

  // Ancient Kannada glyphs column on left
  const glyphIcons = ['✦', '◆', '✚', '◉', '✳', '❖', '▲'];

  return (
    <div
      id="embers-stage"
      className="fixed inset-0 overflow-hidden bg-[#121110] text-[#EDE3DA] select-none font-onest z-20"
      style={{ touchAction: 'none' }}
    >
      {/* Layer 1: Hero Background Plate (Straight-on Courtyard) */}
      <div
        className={`absolute inset-0 transition-all duration-[1700ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${
          state === 1
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-110 pointer-events-none'
        }`}
      >
        <img
          src={halmidiPlateImg || HERITAGE_COURTYARD_URL}
          alt="Karnataka ancient temple courtyard straight-on view"
          className="w-full h-full object-cover object-center filter brightness-[0.72] contrast-[1.08]"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      {/* Layer 2: Section 2 Background Plate (Three-Quarter Angled View) */}
      <div
        className={`absolute inset-0 transition-all duration-[1700ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${
          state === 2
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <img
          src={TEMPLE_COURTYARD_URL}
          alt="Karnataka ancient stone courtyard three-quarter view"
          className="w-full h-full object-cover object-center filter brightness-[0.68] contrast-[1.12]"
          decoding="async"
        />
      </div>

      {/* Layer 3: Atmospheric Golden Dust & Glowing Copper Particle Field */}
      <div
        ref={particleMountRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* Layer 4: Cinematic Ambient Shade Gradients */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-b from-[#121110]/85 via-[#121110]/20 to-[#121110]/75"
      />

      {/* Layer 5: Foreground Composition (Giant PRACHINA + Stone Formations) */}
      <div
        className={`absolute inset-x-0 bottom-0 h-[65vh] sm:h-[72vh] lg:h-[82vh] overflow-hidden pointer-events-none z-15 transition-all duration-1000 ease-[cubic-bezier(0.32,0,0.67,0)] ${
          state === 1 ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Giant Editorial Word "PRACHINA" Behind the Mounds */}
        <div
          className="absolute inset-x-0 bottom-[16%] flex justify-center items-end overflow-hidden pointer-events-none z-1"
          style={{
            fontFamily: "'Archivo', 'Oswald', sans-serif",
            letterSpacing: '-0.04em',
          }}
        >
          <div className="flex items-baseline font-bold uppercase leading-none text-[#EDE3DA]/80 drop-shadow-[0_12px_32px_rgba(0,0,0,0.85)] text-[clamp(2.8rem,14vw,16rem)]">
            {prachinaLetters.map((letter, idx) => (
              <span
                key={idx}
                className={`inline-block transition-all duration-[750ms] ease-[cubic-bezier(0.33,1,0.68,1)] ${
                  introStarted && state === 1
                    ? 'opacity-85 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-24 scale-95'
                }`}
                style={{
                  transitionDelay: state === 1 ? `${idx * 65 + 400}ms` : `${idx * 40}ms`,
                }}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>

        {/* Realistic Central Halmidi Inscription Stone */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 bottom-[12%] sm:bottom-[15%] w-[260px] sm:w-[340px] lg:w-[420px] aspect-[3/4] z-2 transition-all duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] ${
            introStarted && state === 1
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-28 scale-90'
          }`}
        >
          <div className="relative w-full h-full flex flex-col items-center justify-end">
            {/* Halo behind the stone */}
            <div className="absolute inset-0 bg-radial from-[#C5794B]/28 via-[#5D3827]/15 to-transparent blur-2xl -z-1" />

            {/* Inscription Stone Frame */}
            <div className="relative rounded-t-full border border-[#C5794B]/40 bg-[#1F1815]/90 p-2 sm:p-3 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.92)] overflow-hidden">
              <img
                src={halmidiStoneImg || inscriptionImg}
                alt="Kadamba Dynasty Halmidi Shasana Inscription Stone"
                className="w-full h-auto max-h-[460px] object-cover rounded-t-full filter brightness-95 contrast-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1F1815] via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Stepped Pedestal Base */}
            <div className="w-[110%] h-4 bg-[#1F1815] border-t border-[#C5794B]/40 rounded-sm shadow-md" />
            <div className="w-[124%] h-5 bg-[#121110] border-t border-[#5D3827]/50 rounded-sm shadow-lg" />
          </div>
        </div>

        {/* Left Stone Mound Formation */}
        <div
          className={`absolute left-0 bottom-0 w-full h-full z-3 transition-transform duration-[1200ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${
            introStarted && state === 1 ? 'translate-x-0' : '-translate-x-[55%]'
          }`}
          style={{
            clipPath: 'inset(0 50% 0 0)',
          }}
        >
          <img
            src={ROCK_MOUNDS_URL}
            alt="Foreground rock formation left"
            className="w-full h-full object-fill object-bottom filter brightness-90 contrast-115"
          />
        </div>

        {/* Right Stone Mound Formation */}
        <div
          className={`absolute left-0 bottom-0 w-full h-full z-3 transition-transform duration-[1200ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${
            introStarted && state === 1 ? 'translate-x-0' : 'translate-x-[55%]'
          }`}
          style={{
            clipPath: 'inset(0 0 0 50%)',
          }}
        >
          <img
            src={ROCK_MOUNDS_URL}
            alt="Foreground rock formation right"
            className="w-full h-full object-fill object-bottom filter brightness-90 contrast-115"
          />
        </div>
      </div>

      {/* Layer 6: Fixed Premium Header & Navigation */}
      <header className="absolute top-0 inset-x-0 h-20 sm:h-22 z-40 flex items-center justify-between px-6 sm:px-10 lg:px-12 pointer-events-auto">
        {/* Left: Prachina Kannada Emblem + Title */}
        <button
          type="button"
          onClick={() => changeState(1)}
          className="flex items-center gap-3.5 group cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5794B]"
        >
          {/* Ancient Kannada Epigraphic Seal SVG Emblem */}
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#C5794B]/60 bg-[#1F1815]/90 flex items-center justify-center p-2 shadow-inner group-hover:border-[#C5794B] transition-colors">
            <svg
              viewBox="0 0 48 48"
              className="w-full h-full text-[#EDE3DA] group-hover:text-[#C5794B] transition-colors"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="24" cy="24" r="21" strokeDasharray="2 3" strokeWidth="1.2" />
              <circle cx="24" cy="24" r="16" />
              <path d="M24 14v20M16 24h16" />
              <path d="M19 19l10 10M29 19l-10 10" strokeWidth="1.2" opacity="0.6" />
            </svg>
          </div>
          <div>
            <span
              className="block font-archivo text-base sm:text-lg font-bold tracking-[0.16em] uppercase text-[#EDE3DA] group-hover:text-[#C5794B] transition-colors"
            >
              PRACHINA KANNADA
            </span>
            <span className="hidden sm:block text-[9px] font-medium uppercase tracking-[0.26em] text-[#EDE3DA]/65">
              {language === 'kn' ? 'ಡಿಜಿಟಲ್ ಶಾಸನ ಸಂಗ್ರಹಾಲಯ' : 'DIGITAL EPIGRAPHIC MUSEUM'}
            </span>
          </div>
        </button>

        {/* Centre Navigation Links (Desktop) */}
        <nav
          aria-label="Main Navigation"
          className="hidden md:flex items-center gap-8 lg:gap-11 text-xs lg:text-[13px] font-semibold uppercase tracking-[0.18em]"
        >
          <button
            type="button"
            onClick={() => changeState(state === 1 ? 2 : 1)}
            className={`transition-colors py-2 cursor-pointer ${
              state === 2 ? 'text-[#C5794B]' : 'text-[#EDE3DA]/80 hover:text-[#EDE3DA]'
            }`}
          >
            {language === 'kn' ? 'ಅನ್ವೇಷಿಸಿ' : 'Discover'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('inscriptions')}
            className="text-[#EDE3DA]/80 hover:text-[#EDE3DA] transition-colors py-2 cursor-pointer"
          >
            {language === 'kn' ? 'ಶಾಸನಗಳು' : 'Inscriptions'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('heritage')}
            className="text-[#EDE3DA]/80 hover:text-[#EDE3DA] transition-colors py-2 cursor-pointer"
          >
            {language === 'kn' ? 'ಪರಂಪರೆ' : 'Heritage'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('districts')}
            className="text-[#EDE3DA]/80 hover:text-[#EDE3DA] transition-colors py-2 cursor-pointer"
          >
            {language === 'kn' ? 'ಜಿಲ್ಲೆಗಳು' : 'Districts'}
          </button>
          <button
            type="button"
            onClick={() => onOpenLearning('vocab')}
            className="text-[#EDE3DA]/80 hover:text-[#EDE3DA] transition-colors py-2 cursor-pointer"
          >
            {language === 'kn' ? 'ಕಲಿಯಿರಿ' : 'Learn'}
          </button>
        </nav>

        {/* Right: Language Selector & Menu Drawer Trigger */}
        <div className="flex items-center gap-3.5">
          {/* AI Epigraphy Studio Quick Action */}
          <button
            type="button"
            onClick={() => onNavigate('read')}
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border border-[#C5794B]/50 bg-[#1F1815]/80 hover:bg-[#C5794B] hover:text-[#121110] text-[#EDE3DA] text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer"
          >
            <ScanSearch className="w-3.5 h-3.5" />
            <span>{language === 'kn' ? 'ಸ್ಟುಡಿಯೋ' : 'Studio'}</span>
          </button>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#EDE3DA]/25 hover:border-[#C5794B] text-xs font-semibold text-[#EDE3DA] hover:text-[#C5794B] transition-colors cursor-pointer"
            aria-label="Toggle language"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{language === 'kn' ? 'EN' : 'ಕನ್ನಡ'}</span>
          </button>

          {/* Menu Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2.5 rounded-sm border border-[#C5794B]/40 hover:border-[#C5794B] text-[#EDE3DA] transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Layer 7: Subtle Ancient Kannada Glyph Column (Desktop Left) */}
      <div
        aria-hidden="true"
        className={`hidden lg:flex flex-col gap-4 absolute left-8 top-32 z-30 transition-all duration-700 ease-out ${
          introStarted && state === 1 ? 'opacity-70 translate-x-0' : 'opacity-0 -translate-x-6'
        }`}
      >
        {glyphIcons.map((glyph, i) => (
          <span
            key={i}
            className="text-sm font-bold text-[#C5794B]/80 hover:text-[#EDE3DA] transition-colors cursor-default"
          >
            {glyph}
          </span>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* STATE 1: HERO STATE (THE ANCIENT INSCRIPTION)                             */}
      {/* ========================================================================= */}
      <div
        className={`absolute inset-0 z-30 flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-24 sm:pt-28 pb-8 transition-all duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] ${
          state === 1
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none -translate-y-8'
        }`}
      >
        {/* Top Hero Heading & Body Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Title with Vertical Mask Slide */}
          <div className="lg:col-span-8 overflow-hidden">
            <h1
              className={`font-archivo font-normal uppercase tracking-tight leading-[1.08] text-[#EDE3DA] text-[clamp(2.1rem,4.8vw,4.6rem)] transition-transform duration-[1100ms] ease-[cubic-bezier(0.33,1,0.68,1)] ${
                introStarted && state === 1 ? 'translate-y-0' : '-translate-y-full'
              }`}
            >
              {language === 'kn' ? (
                <>
                  <span className="block font-kannada normal-case text-[clamp(2.2rem,4.6vw,4.4rem)] text-[#C5794B] pb-1">
                    ಪ್ರಾಚೀನ ಕನ್ನಡದ ಧ್ವನಿಯನ್ನು ಉಳಿಸುತ್ತಿದ್ದೇವೆ.
                  </span>
                  <span className="block text-sm sm:text-base font-archivo uppercase tracking-[0.24em] text-[#EDE3DA]/70 pt-1">
                    PRESERVING THE VOICE OF ANCIENT KANNADA.
                  </span>
                </>
              ) : (
                <>
                  PRESERVING THE VOICE <br />
                  <span className="text-[#C5794B]">OF ANCIENT KANNADA.</span>
                </>
              )}
            </h1>
          </div>

          {/* Right Supporting Text & Preview Card */}
          <div className="lg:col-span-4 lg:text-right flex flex-col lg:items-end gap-4">
            <div className="overflow-hidden max-w-sm">
              <p
                className={`text-xs sm:text-sm text-[#EDE3DA]/85 leading-relaxed transition-transform duration-[1000ms] ease-[cubic-bezier(0.33,1,0.68,1)] delay-100 ${
                  introStarted && state === 1 ? 'translate-y-0' : 'translate-y-full'
                }`}
              >
                {language === 'kn'
                  ? 'ಕರ್ನಾಟಕದ ಸಾಂಸ್ಕೃತಿಕ ಅಸ್ಮಿತೆಯನ್ನು ರೂಪಿಸಿದ ಶಾಸನಗಳು, ಭಾಷೆ, ಪರಂಪರೆ ಮತ್ತು ಇತಿಹಾಸವನ್ನು ಅನ್ವೇಷಿಸಿ.'
                  : "Explore the inscriptions, language, traditions and history that shaped Karnataka's cultural identity."}
              </p>
            </div>

            {/* Cinematic Film Preview Card */}
            <button
              type="button"
              onClick={() => setVideoModalOpen(true)}
              className={`group flex items-center gap-3 p-1.5 pr-4 rounded-sm border border-[#EDE3DA]/20 bg-[#1F1815]/85 hover:border-[#C5794B] transition-all cursor-pointer shadow-lg ${
                introStarted && state === 1 ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="w-10 h-10 rounded-sm bg-[#5D3827] flex items-center justify-center text-[#EDE3DA] group-hover:bg-[#C5794B] group-hover:text-[#121110] transition-colors">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
              <div className="text-left">
                <span className="block text-[10px] uppercase font-bold tracking-[0.16em] text-[#C5794B]">
                  {language === 'kn' ? 'ಪರಂಪರೆ ವಿಡಿಯೋ' : 'HERITAGE FILM'}
                </span>
                <span className="block text-xs font-medium text-[#EDE3DA]">
                  {language === 'kn' ? 'ವೀಕ್ಷಿಸಲು ಕ್ಲಿಕ್ ಮಾಡಿ' : 'Watch Karnataka Reel'}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Bottom 4 Editorial Captions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 pt-4 border-t border-[#EDE3DA]/10 z-20">
          {captions.map((cap, i) => (
            <div key={cap.num} className="overflow-hidden">
              <div
                className={`flex items-baseline gap-3 transition-transform duration-[850ms] ease-[cubic-bezier(0.33,1,0.68,1)] ${
                  introStarted && state === 1 ? 'translate-y-0' : 'translate-y-full'
                }`}
                style={{ transitionDelay: `${i * 90 + 300}ms` }}
              >
                <span
                  className="font-archivo text-xl sm:text-2xl font-light text-[#C5794B]"
                >
                  {cap.num}
                </span>
                <div className="border-l border-[#EDE3DA]/30 pl-2.5 text-[11px] sm:text-xs text-[#EDE3DA]/80 leading-snug">
                  <p className="font-semibold text-[#EDE3DA]">
                    {language === 'kn' ? cap.line1Kn : cap.line1En}
                  </p>
                  <p className="text-[#EDE3DA]/65">
                    {language === 'kn' ? cap.line2Kn : cap.line2En}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* STATE 2: SECOND STATE (DISCOVER THE LEGACY OF KARNATAKA)                   */}
      {/* ========================================================================= */}
      <div
        className={`absolute inset-0 z-30 flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-24 sm:pt-28 pb-10 transition-all duration-[1300ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${
          state === 2
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none translate-y-16'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
          {/* Left Side: Editorial Typography & Arrow */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C5794B]">
              {language === 'kn' ? 'ಐತಿಹಾಸಿಕ ಕರ್ನಾಟಕ' : 'HISTORICAL KARNATAKA'}
            </p>

            <h2
              className="font-archivo font-bold uppercase tracking-tight text-[#EDE3DA] text-[clamp(2.4rem,4.5vw,4.5rem)] leading-[0.98]"
            >
              {language === 'kn' ? (
                <>
                  <span className="block font-kannada normal-case text-[clamp(2.6rem,4.8vw,4.8rem)]">
                    ಕರ್ನಾಟಕದ
                  </span>
                  <span className="block font-kannada normal-case text-[#C5794B] text-[clamp(2.6rem,4.8vw,4.8rem)]">
                    ಭವ್ಯ ಪರಂಪರೆ
                  </span>
                  <span className="block font-kannada normal-case text-[clamp(2.6rem,4.8vw,4.8rem)]">
                    ಅನ್ವೇಷಿಸಿ.
                  </span>
                </>
              ) : (
                <>
                  DISCOVER THE <br />
                  <span className="text-[#C5794B]">LEGACY OF</span> <br />
                  KARNATAKA.
                </>
              )}
            </h2>

            <p className="text-sm sm:text-base text-[#EDE3DA]/85 leading-relaxed max-w-md">
              {language === 'kn'
                ? 'ಶತಮಾನಗಳ ಕನ್ನಡ ಇತಿಹಾಸದ ಮೂಲಕ ಪಯಣಿಸಿ. ಪ್ರಾಚೀನ ಶಾಸನಗಳು, ವಾಸ್ತುಶಿಲ್ಪದ ಅದ್ಭುತಗಳು, ಸಾಹಿತ್ಯಿಕ ಪರಂಪರೆ ಮತ್ತು ಇಂದಿಗೂ ಕರ್ನಾಟಕವನ್ನು ರೂಪಿಸುತ್ತಿರುವ ಜೀವಂತ ಸಂಸ್ಕೃತಿಯನ್ನು ಆಸ್ವಾದಿಸಿ.'
                : 'Journey through centuries of Kannada history. Explore ancient inscriptions, architectural wonders, literary traditions and the cultural heritage that continues to shape Karnataka.'}
            </p>

            {/* Elegant Up-Right Arrow Button */}
            <div className="pt-2 flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('heritage')}
                className="w-12 h-12 rounded-full border border-[#C5794B] bg-[#1F1815]/90 hover:bg-[#C5794B] hover:text-[#121110] text-[#EDE3DA] flex items-center justify-center transition-all cursor-pointer shadow-lg group"
                aria-label="Explore heritage"
              >
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('heritage')}
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EDE3DA] hover:text-[#C5794B] transition-colors cursor-pointer"
              >
                {language === 'kn' ? 'ಪೂರ್ಣ ಪರಂಪರೆ ತಾಣಗಳು' : 'Explore All Heritage Sites'}
              </button>
            </div>
          </div>

          {/* Right Side: Three Large Cinematic Image Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5">
            {/* Card 1: ANCIENT INSCRIPTIONS */}
            <button
              type="button"
              onClick={() => onNavigate('inscriptions')}
              className={`group relative aspect-[3/4] rounded-sm border border-[#EDE3DA]/15 bg-[#1F1815] overflow-hidden text-left cursor-pointer transition-all duration-700 hover:border-[#C5794B] hover:shadow-[0_20px_40px_rgba(0,0,0,0.85)] ${
                state === 2 ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
              }`}
              style={{ transitionDelay: '100ms' }}
            >
              <img
                src="/assets/heritage/talagunda.jpg"
                alt="Ancient Kannada Inscriptions at Talagunda"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121110] via-[#121110]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 space-y-1">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5794B]">
                  01 · {language === 'kn' ? 'ಶಾಸನಗಳು' : 'EPIGRAPHY'}
                </span>
                <h3 className="font-archivo text-base sm:text-lg font-bold uppercase text-[#EDE3DA] leading-tight">
                  {language === 'kn' ? 'ಪ್ರಾಚೀನ ಶಾಸನಗಳು' : 'ANCIENT INSCRIPTIONS'}
                </h3>
                <span className="block text-[10px] font-medium text-[#EDE3DA]/70 uppercase tracking-widest pt-1 flex items-center gap-1 group-hover:text-[#C5794B] transition-colors">
                  <span>{language === 'kn' ? 'ವೀಕ್ಷಿಸಿ' : 'Exploring'}</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>

            {/* Card 2: TEMPLES & ARCHITECTURE */}
            <button
              type="button"
              onClick={() => onNavigate('heritage')}
              className={`group relative aspect-[3/4] rounded-sm border border-[#EDE3DA]/15 bg-[#1F1815] overflow-hidden text-left cursor-pointer transition-all duration-700 hover:border-[#C5794B] hover:shadow-[0_20px_40px_rgba(0,0,0,0.85)] ${
                state === 2 ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
              }`}
              style={{ transitionDelay: '250ms' }}
            >
              <img
                src="/assets/heritage/pattadakal.jpg"
                alt="Karnataka temple architecture at Pattadakal"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121110] via-[#121110]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 space-y-1">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5794B]">
                  02 · {language === 'kn' ? 'ವಾಸ್ತುಶಿಲ್ಪ' : 'VESARA TEMPLES'}
                </span>
                <h3 className="font-archivo text-base sm:text-lg font-bold uppercase text-[#EDE3DA] leading-tight">
                  {language === 'kn' ? 'ದೇವಾಲಯ ಶಿಲ್ಪಕಲೆ' : 'TEMPLES & ARCHITECTURE'}
                </h3>
                <span className="block text-[10px] font-medium text-[#EDE3DA]/70 uppercase tracking-widest pt-1 flex items-center gap-1 group-hover:text-[#C5794B] transition-colors">
                  <span>{language === 'kn' ? 'ವೀಕ್ಷಿಸಿ' : 'Exploring'}</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>

            {/* Card 3: LIVING HERITAGE */}
            <button
              type="button"
              onClick={() => onNavigate('traditions')}
              className={`group relative aspect-[3/4] rounded-sm border border-[#EDE3DA]/15 bg-[#1F1815] overflow-hidden text-left cursor-pointer transition-all duration-700 hover:border-[#C5794B] hover:shadow-[0_20px_40px_rgba(0,0,0,0.85)] ${
                state === 2 ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
              }`}
              style={{ transitionDelay: '400ms' }}
            >
              <img
                src="/assets/heritage/yakshagana.jpg"
                alt="Karnataka living cultural tradition Yakshagana"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121110] via-[#121110]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 space-y-1">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5794B]">
                  03 · {language === 'kn' ? 'ಸಂಸ್ಕೃತಿ' : 'FOLK & RITUAL'}
                </span>
                <h3 className="font-archivo text-base sm:text-lg font-bold uppercase text-[#EDE3DA] leading-tight">
                  {language === 'kn' ? 'ಜೀವಂತ ಸಂಸ್ಕೃತಿ' : 'LIVING HERITAGE'}
                </h3>
                <span className="block text-[10px] font-medium text-[#EDE3DA]/70 uppercase tracking-widest pt-1 flex items-center gap-1 group-hover:text-[#C5794B] transition-colors">
                  <span>{language === 'kn' ? 'ವೀಕ್ಷಿಸಿ' : 'Exploring'}</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Bottom Bar: Switch Back Cue */}
        <div className="flex items-center justify-between text-xs text-[#EDE3DA]/60 pt-4 border-t border-[#EDE3DA]/10">
          <span>{language === 'kn' ? 'ಕರ್ನಾಟಕದ ಪರಂಪರೆ' : 'Heritage of Karnataka'}</span>
          <button
            type="button"
            onClick={() => changeState(1)}
            className="flex items-center gap-2 text-[#C5794B] hover:text-[#EDE3DA] transition-colors cursor-pointer uppercase font-semibold tracking-wider"
          >
            <span>{language === 'kn' ? 'ಹಲ್ಮಿಡಿ ಶಾಸನಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Back to Inscription'}</span>
            <span>↑</span>
          </button>
        </div>
      </div>

      {/* Floating Two-State Switch Pill (Universal Click/Tap Navigation) */}
      <div className="absolute bottom-6 right-6 z-40 hidden sm:flex items-center gap-2">
        <button
          type="button"
          onClick={() => changeState(state === 1 ? 2 : 1)}
          disabled={isTransitioning}
          className="px-4 py-2 rounded-full border border-[#C5794B]/50 bg-[#1F1815]/90 hover:bg-[#C5794B] hover:text-[#121110] text-[#EDE3DA] text-xs font-semibold uppercase tracking-[0.16em] transition-all cursor-pointer shadow-xl flex items-center gap-2"
        >
          <span>{state === 1 ? (language === 'kn' ? 'ಮುಂದೆ · ಪರಂಪರೆ' : 'Explore Heritage') : (language === 'kn' ? 'ಹಿಂದೆ · ಶಾಸನ' : 'Back to Hero')}</span>
          <span className="text-sm">{state === 1 ? '↓' : '↑'}</span>
        </button>
      </div>

      {/* Cinematic Film Modal (Plays Authentic Karnataka Heritage Footage) */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#121110]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8">
          <div className="relative w-full max-w-4xl bg-[#1F1815] border border-[#C5794B]/50 rounded-sm overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#C5794B]/20 bg-[#121110]">
              <span className="font-archivo text-xs uppercase tracking-[0.2em] font-bold text-[#C5794B]">
                {language === 'kn' ? 'ಕರ್ನಾಟಕ ಪರಂಪರೆ ಚಿತ್ರ' : 'KARNATAKA HERITAGE REEL'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundMuted(!soundMuted)}
                  className="p-1.5 text-[#EDE3DA] hover:text-[#C5794B] transition-colors cursor-pointer"
                  aria-label={soundMuted ? 'Unmute' : 'Mute'}
                >
                  {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="p-1.5 text-[#EDE3DA] hover:text-[#C5794B] transition-colors cursor-pointer"
                  aria-label="Close video"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="aspect-video w-full bg-black">
              <video
                src="/assets/videos/hampi_heritage.mp4"
                poster="/assets/heritage/hampi.jpg"
                autoPlay
                loop
                muted={soundMuted}
                playsInline
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 bg-[#1F1815] flex items-center justify-between">
              <p className="text-xs text-[#EDE3DA]/80">
                {language === 'kn'
                  ? 'ಹಂಪಿ ಮತ್ತು ಕದಂಬ ಶಿಲಾ ಪರಂಪರೆಯ ಸಂಕ್ಷಿಪ್ತ ದೃಶ್ಯಾವಳಿ'
                  : 'Cinematic visual journey across Hampi and Karnataka architectural wonders.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setVideoModalOpen(false);
                  onNavigate('heritage');
                }}
                className="text-xs uppercase font-bold tracking-wider text-[#C5794B] hover:underline"
              >
                {language === 'kn' ? 'ಸಂಪೂರ್ಣ ಗ್ಯಾಲರಿ ವೀಕ್ಷಿಸಿ' : 'View Full Gallery'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Full Museum Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#121110]/96 backdrop-blur-md flex flex-col justify-between p-6 sm:p-12 overflow-y-auto">
          <div className="flex items-center justify-between pb-6 border-b border-[#C5794B]/20">
            <span className="font-archivo text-sm font-bold uppercase tracking-[0.24em] text-[#C5794B]">
              PRACHINA KANNADA ARCHIVE
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 border border-[#EDE3DA]/20 hover:border-[#C5794B] rounded-sm text-[#EDE3DA] transition-colors cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="py-8 grid grid-cols-1 md:grid-cols-2 gap-8 my-auto max-w-4xl w-full mx-auto">
            <div className="space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#C5794B]">
                {language === 'kn' ? 'ಮುಖ್ಯ ವಿಭಾಗಗಳು' : 'EXPLORE MUSEUM'}
              </p>
              {[
                { id: 'inscriptions', label: language === 'kn' ? 'ಶಿಲಾಶಾಸನಗಳು' : 'Inscriptions Collection' },
                { id: 'heritage', label: language === 'kn' ? 'ಕರ್ನಾಟಕ ಪರಂಪರೆ' : 'Heritage Journey' },
                { id: 'districts', label: language === 'kn' ? '೩೧ ಜಿಲ್ಲೆಗಳು' : '31 Districts Map' },
                { id: 'traditions', label: language === 'kn' ? 'ಜೀವಂತ ಸಂಸ್ಕೃತಿ' : 'Living Traditions' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(item.id as NavSection);
                  }}
                  className="block w-full text-left font-archivo text-2xl sm:text-3xl uppercase font-bold text-[#EDE3DA] hover:text-[#C5794B] hover:pl-2 transition-all cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#C5794B]">
                {language === 'kn' ? 'ಸಂಶೋಧನೆ ಮತ್ತು ಕಲಿಯುವಿಕೆ' : 'STUDIO & LEARNING'}
              </p>
              {[
                { id: 'read', label: language === 'kn' ? 'ಎಐ ಶಾಸನ ಓದುಗ ಸ್ಟುಡಿಯೋ' : 'AI Inscription Reader', Icon: ScanSearch },
                { id: 'library', label: language === 'kn' ? 'ಶಾಸನ ಗ್ರಂಥಾಲಯ' : 'Scholarly Archive', Icon: Landmark },
                { id: 'learning', label: language === 'kn' ? 'ಲಿಪಿ ಮತ್ತು ಭಾಷೆ' : 'Kannada Script Learning', Icon: BookOpenCheck },
                { id: 'workspace', label: language === 'kn' ? 'ಇತಿಹಾಸ ದಾಖಲೆಗಳು' : 'Document Archive & History', Icon: FolderKanban },
                { id: 'about', label: language === 'kn' ? 'ಯೋಜನೆಯ ಬಗ್ಗೆ' : 'About the Project', Icon: ArrowUpRight },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(item.id as NavSection);
                  }}
                  className="flex items-center gap-3 w-full text-left text-sm sm:text-base font-semibold text-[#EDE3DA]/80 hover:text-[#C5794B] py-2 border-b border-[#EDE3DA]/10 cursor-pointer transition-colors"
                >
                  <item.Icon className="w-4 h-4 text-[#C5794B]" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-[#C5794B]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EDE3DA]/60">
            <span>© {new Date().getFullYear()} Prachina Kannada · Digital Epigraphic Museum</span>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="hover:text-[#C5794B] transition-colors cursor-pointer font-semibold uppercase"
              >
                {language === 'kn' ? 'Switch to English' : 'ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
