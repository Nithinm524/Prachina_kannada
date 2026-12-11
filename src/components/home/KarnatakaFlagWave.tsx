import { useEffect, useRef } from 'react';

interface KarnatakaFlagWaveProps {
  backdropUrl?: string;
}

/**
 * Renders the authentic Karnataka yellow (#FFCE00) and red (#D40000) state flag
 * waving naturally in the wind using real-time Canvas 2D cloth wave simulation
 * over an authentic Karnataka landmark backdrop (Vidhana Soudha / Mysore Palace).
 */
export function KarnatakaFlagWave({
  backdropUrl = '/assets/districts/bengaluru-urban/cover.jpg',
}: KarnatakaFlagWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isDisposed = false;

    const flagImg = new Image();
    flagImg.src = '/assets/videos/flag_kannada.png';

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(240, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const startTime = performance.now();

    const draw = (now: number) => {
      if (isDisposed) return;
      const t = (now - startTime) * 0.001;
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      ctx.clearRect(0, 0, w, h);

      const isMobile = w < 768;
      // Realistic proportionate flag scaled elegantly without obstructing background architecture
      const flagW = isMobile ? Math.min(w * 0.35, 130) : Math.min(w * 0.16, 210);
      const flagH = flagW * 0.62;
      const poleX = isMobile ? w * 0.68 : w * 0.74;
      const poleTopY = isMobile ? h * 0.12 : h * 0.15;
      const poleBottomY = poleTopY + flagH * 2.4;

      // Soft ambient drop shadow behind flag & pole
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(poleX + flagW * 0.42, poleTopY + flagH * 1.15, flagW * 0.35, 16, 0, 0, Math.PI * 2);
      ctx.filter = 'blur(12px)';
      ctx.fill();
      ctx.restore();

      // Metallic golden flagpole
      const poleGrad = ctx.createLinearGradient(poleX - 4, 0, poleX + 5, 0);
      poleGrad.addColorStop(0, '#8A6B2F');
      poleGrad.addColorStop(0.35, '#F5D68B');
      poleGrad.addColorStop(0.7, '#C49A45');
      poleGrad.addColorStop(1, '#5D441A');

      ctx.fillStyle = poleGrad;
      ctx.fillRect(poleX - 4, poleTopY - 12, 8, poleBottomY - poleTopY + 20);

      // Ornamental golden kalasha finial on top of flagpole
      ctx.beginPath();
      ctx.arc(poleX, poleTopY - 16, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#E5B45B';
      ctx.fill();
      ctx.strokeStyle = '#7A5921';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Cloth wave simulation sampled strip by strip from authentic flag_kannada.png (or exact #FFCE00 / #D40000 fallback)
      const strips = 140;
      const stripW = flagW / strips;
      const waveAmp = flagH * 0.085;
      const hasImg = flagImg.complete && flagImg.naturalWidth > 0;

      for (let i = 0; i < strips; i++) {
        const u = i / strips; // 0 at pole, 1 at fly tip
        const uNext = (i + 1) / strips;
        // Amplitude grows smoothly away from hoist edge
        const env = Math.pow(u, 0.85);

        // Multi-harmonic breeze wave + slight wind flutter at fly tip
        const dy1 =
          Math.sin(u * 7.2 - t * 3.6) * waveAmp * env +
          Math.sin(u * 13.5 - t * 5.8) * (waveAmp * 0.32) * env;
        const dy2 =
          Math.sin(uNext * 7.2 - t * 3.6) * waveAmp * Math.pow(uNext, 0.85) +
          Math.sin(uNext * 13.5 - t * 5.8) * (waveAmp * 0.32) * Math.pow(uNext, 0.85);

        // Gentle gravitational droop & horizontal foreshortening during folds
        const droop = Math.sin(u * Math.PI * 0.75) * (flagH * 0.045) + u * (flagH * 0.035);
        const xOffset = u * flagW - Math.abs(dy1) * 0.14;
        const nextXOffset = uNext * flagW - Math.abs(dy2) * 0.14;
        const colW = Math.max(1.2, nextXOffset - xOffset + 0.7);
        const colH = flagH * (1 - 0.03 * Math.sin(u * 8 - t * 4));
        const yTop = poleTopY + dy1 + droop;

        if (hasImg) {
          const sx = Math.floor(u * (flagImg.naturalWidth - 1));
          const sw = Math.max(1, Math.ceil(flagImg.naturalWidth / strips));
          ctx.drawImage(flagImg, sx, 0, sw, flagImg.naturalHeight, poleX + 3 + xOffset, yTop, colW, colH);
        } else {
          // Exact authentic Karnataka bicolor (#FFCE00 Haladi yellow upper, #D40000 Kumkuma red lower)
          ctx.fillStyle = '#FFCE00';
          ctx.fillRect(poleX + 3 + xOffset, yTop, colW, colH * 0.5);
          ctx.fillStyle = '#D40000';
          ctx.fillRect(poleX + 3 + xOffset, yTop + colH * 0.5, colW, colH * 0.5);
        }

        // Realistic directional fabric fold shading (specular highlight on wave crest, soft shadow on trough)
        const slope = (dy2 - dy1) / Math.max(0.5, stripW);
        if (slope > 0) {
          const shadeAlpha = Math.min(0.32, slope * 0.42);
          ctx.fillStyle = `rgba(0, 0, 0, ${shadeAlpha.toFixed(3)})`;
          ctx.fillRect(poleX + 3 + xOffset, yTop, colW, colH);
        } else {
          const lightAlpha = Math.min(0.22, Math.abs(slope) * 0.28);
          ctx.fillStyle = `rgba(255, 252, 235, ${lightAlpha.toFixed(3)})`;
          ctx.fillRect(poleX + 3 + xOffset, yTop, colW, colH);
        }
      }

      // Subtle tie cords attaching flag hoist to pole
      ctx.strokeStyle = '#E5D3A3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(poleX - 3, poleTopY + 4);
      ctx.lineTo(poleX + 4, poleTopY + 4);
      ctx.moveTo(poleX - 3, poleTopY + flagH - 4);
      ctx.lineTo(poleX + 4, poleTopY + flagH - 4);
      ctx.stroke();

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      {/* Authentic sunlit Karnataka landmark backdrop */}
      <img
        src={backdropUrl}
        alt="Vidhana Soudha, Bengaluru with waving Karnataka flag"
        className="absolute inset-0 w-full h-full object-cover object-center brightness-95 saturate-105 animate-[kenBurns_20s_ease-in-out_infinite_alternate]"
      />
      {/* Warm golden-hour atmospheric tint to match outdoor sunlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-amber-400/10"
      />
      {/* Live Canvas 2D Waving Flag Layer */}
      <canvas
        ref={canvasRef}
        aria-label="Authentic Karnataka yellow and red flag waving in the wind"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
  );
}
