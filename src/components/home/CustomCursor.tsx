import { useEffect, useRef } from 'react';
import { isReducedMotionPreferred } from '../../lib/gsapSetup';

interface CustomCursorProps {
  enabled: boolean;
}

/**
 * Desktop-only 16px difference-blend cursor dot matching the LITHO specification.
 * Smoothly expands over interactive links/buttons and hides automatically on
 * mobile/touch devices or when prefers-reduced-motion is enabled.
 */
export function CustomCursor({ enabled }: CustomCursorProps) {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = isReducedMotionPreferred();
    const isDesktopFine =
      typeof window !== 'undefined' &&
      window.innerWidth >= 1024 &&
      window.matchMedia('(pointer: fine)').matches;

    if (!enabled || reduced || !isDesktopFine) {
      document.body.classList.remove('litho-cursor-active');
      return;
    }

    document.body.classList.add('litho-cursor-active');
    const dot = dotRef.current;
    if (!dot) return;

    let targetX = -40;
    let targetY = -40;
    let curX = -40;
    let curY = -40;
    let targetSize = 16;
    let curSize = 16;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as HTMLElement | null;
      const cursorTarget = el?.closest('[data-cursor], a, button') as HTMLElement | null;
      if (cursorTarget) {
        const raw = cursorTarget.getAttribute('data-cursor');
        targetSize = raw ? Math.min(120, Math.max(24, Number(raw) || 52)) : 48;
      } else {
        targetSize = 16;
      }
    };

    const onLeaveWindow = () => {
      targetX = -40;
      targetY = -40;
      targetSize = 16;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeaveWindow);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) * 0.001));
      last = now;
      const posFactor = Math.min(1, dt * 18);
      const sizeFactor = Math.min(1, dt * 11);

      curX += (targetX - curX) * posFactor;
      curY += (targetY - curY) * posFactor;
      curSize += (targetSize - curSize) * sizeFactor;

      dot.style.left = `${curX}px`;
      dot.style.top = `${curY}px`;
      dot.style.width = `${curSize}px`;
      dot.style.height = `${curSize}px`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeaveWindow);
      document.body.classList.remove('litho-cursor-active');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="hidden lg:block fixed -left-10 -top-10 w-4 h-4 rounded-full bg-[#f4ece2] pointer-events-none z-[100] -translate-x-1/2 -translate-y-1/2 mix-blend-difference"
    />
  );
}
