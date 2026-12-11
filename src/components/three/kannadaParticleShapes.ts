import heroHalmidiImg from '../../assets/images/hero_halmidi_stone_1795080555286.jpg';
import inscriptionHalmidiImg from '../../assets/images/inscription_halmidi_1795080555185.jpg';

export interface ParticleMorphBuffers {
  count: number;
  position1: Float32Array; // Halmidi inscription stone
  position2: Float32Array; // Karnataka temple
  position3: Float32Array; // Kannada letter ಕ
  normal: Float32Array;
  scale: Float32Array;
  opacity: Float32Array;
  color: Float32Array;
}

const VERTEX_PALETTE_HEX = [
  [0xd9 / 255, 0xb8 / 255, 0x92 / 255], // Sand #d9b892
  [0xc4 / 255, 0x7a / 255, 0x52 / 255], // Terracotta #c47a52
  [0xe8 / 255, 0xcf / 255, 0xae / 255], // Warm Ivory #e8cfae
  [0xa8 / 255, 0x68 / 255, 0x48 / 255], // Deep Sandstone #a86848
  [0xf4 / 255, 0xec / 255, 0xe2 / 255], // Cream #f4ece2
  [0xd4 / 255, 0xa2 / 255, 0x4f / 255], // Antique Gold #d4a24f
] as const;

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function loadOptionalImage(src: string, timeoutMs = 1500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    let settled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);
    img.onload = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(img);
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    };
    img.src = src;
  });
}

function sampleCanvasToParticles(
  canvas: HTMLCanvasElement,
  count: number,
  targetWorldSpan: number,
  depthAmplitude: number
): Float32Array {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const pixels = ctx.getImageData(0, 0, W, H).data;

  const total = W * H;
  const mask = new Uint8Array(total);
  const lum = new Float32Array(total);
  const depth = new Float32Array(total);
  const engrave = new Float32Array(total);

  let minX = W, maxX = 0, minY = H, maxY = 0;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p = idx * 4;
      const a = pixels[p + 3];
      if (a > 15) {
        mask[idx] = 1;
        lum[idx] = pixels[p] / 255;
        depth[idx] = pixels[p + 1] / 255;
        engrave[idx] = pixels[p + 2] / 255;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    const out = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      out[i * 3] = (Math.random() - 0.5) * targetWorldSpan;
      out[i * 3 + 1] = (Math.random() - 0.5) * targetWorldSpan;
      out[i * 3 + 2] = (Math.random() - 0.5) * 2;
    }
    return out;
  }

  const R = 2;
  const tmpBlur = new Float32Array(total);
  const blurred = new Float32Array(total);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = R; x < W - R; x++) {
      let sum = 0;
      for (let k = -R; k <= R; k++) sum += lum[row + x + k];
      tmpBlur[row + x] = sum / (R * 2 + 1);
    }
  }
  for (let y = R; y < H - R; y++) {
    for (let x = R; x < W - R; x++) {
      let sum = 0;
      for (let k = -R; k <= R; k++) sum += tmpBlur[(y + k) * W + x];
      blurred[y * W + x] = sum / (R * 2 + 1);
    }
  }

  const weights = new Float32Array(total);
  let cumulative = 0;
  for (let y = R; y < H - R; y++) {
    const row = y * W;
    for (let x = R; x < W - R; x++) {
      const i = row + x;
      if (!mask[i]) continue;
      const edge = Math.abs(blurred[i - R] - blurred[i + R]) + Math.abs(blurred[i - R * W] - blurred[i + R * W]);
      const rim = !mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W] ? 1 : 0;
      const l = lum[i];
      const w = 0.08 + l * l * 0.5 + Math.min(edge * 32, 4.5) + rim * 4.2 + engrave[i] * 3.5;
      cumulative += w;
      weights[i] = cumulative;
    }
  }

  const out = new Float32Array(count * 3);
  if (cumulative <= 0) {
    for (let i = 0; i < count; i++) {
      out[i * 3] = (Math.random() - 0.5) * targetWorldSpan;
      out[i * 3 + 1] = (Math.random() - 0.5) * targetWorldSpan;
      out[i * 3 + 2] = (Math.random() - 0.5) * 2;
    }
    return out;
  }

  const activeIndices: number[] = [];
  const activeCdf: number[] = [];
  for (let i = 0; i < total; i++) {
    if (weights[i] > 0) {
      activeIndices.push(i);
      activeCdf.push(weights[i]);
    }
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const spanPx = maxY - minY;
  const s = targetWorldSpan / Math.max(1, spanPx);
  const len = activeCdf.length;

  for (let n = 0; n < count; n++) {
    const target = Math.random() * cumulative;
    let lo = 0;
    let hi = len - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (activeCdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const pixIdx = activeIndices[lo];
    const py = Math.floor(pixIdx / W) + (Math.random() - 0.5);
    const px = (pixIdx % W) + (Math.random() - 0.5);

    const outIdx = n * 3;
    out[outIdx] = (px - cx) * s;
    out[outIdx + 1] = -(py - cy) * s;

    const dVal = depth[pixIdx];
    const sideSign = Math.random() < 0.5 ? 1 : -1;
    out[outIdx + 2] = (dVal - 0.35) * depthAmplitude * sideSign + (Math.random() - 0.5) * 0.25;
  }

  return out;
}

function drawHalmidiSteleCanvas(stonePhoto: HTMLImageElement | null): HTMLCanvasElement {
  const W = 720;
  const H = 1040;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(118, 970);
  ctx.lineTo(602, 970);
  ctx.lineTo(602, 912);
  ctx.lineTo(564, 912);
  ctx.lineTo(564, 862);
  ctx.lineTo(530, 862);
  ctx.lineTo(516, 255);
  ctx.quadraticCurveTo(516, 172, 434, 134);
  ctx.quadraticCurveTo(384, 108, 360, 72);
  ctx.quadraticCurveTo(336, 108, 286, 134);
  ctx.quadraticCurveTo(204, 172, 204, 255);
  ctx.lineTo(190, 862);
  ctx.lineTo(156, 862);
  ctx.lineTo(156, 912);
  ctx.lineTo(118, 912);
  ctx.closePath();

  ctx.fillStyle = 'rgb(220, 210, 180)';
  ctx.fill();
  ctx.clip();

  if (stonePhoto) {
    ctx.globalAlpha = 0.35;
    ctx.drawImage(stonePhoto, 110, 70, 500, 900);
    ctx.globalAlpha = 1;
  }

  ctx.strokeStyle = 'rgb(255, 250, 230)';
  ctx.lineWidth = 6;
  ctx.strokeRect(228, 272, 264, 548);

  ctx.fillStyle = 'rgb(255, 250, 235)';
  ctx.fillRect(198, 246, 324, 11);

  ctx.strokeStyle = 'rgb(255, 250, 235)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(298, 195, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(420, 195, 21, Math.PI * 0.2, Math.PI * 1.45);
  ctx.stroke();

  const lines = [
    'ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ',
    'ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್',
    'ತ್ಯಾಗಸಮ್ಪನ್ನನ್ ಕಕುಸ್ಥ',
    'ಕಲಭೋಱನಾ ಅರಿಭಟ್ಟ',
    'ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿ',
    'ಕೊಟ್ಟಾರ್ · ಕದಂಬ ೪೫೦',
  ];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 24px "Noto Serif Kannada", serif';
  lines.forEach((line, i) => {
    const y = 338 + i * 74;
    ctx.fillStyle = 'rgb(255, 240, 240)';
    ctx.fillText(line, W / 2, y);
    ctx.fillStyle = 'rgb(200, 170, 140)';
    ctx.fillRect(256, y + 32, 208, 2);
  });
  ctx.restore();
  return canvas;
}

function drawKarnatakaTempleCanvas(): HTMLCanvasElement {
  const W = 1120;
  const H = 820;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  const tiers: Array<[number, number, number, number, string]> = [
    [90, 694, 940, 44, 'rgb(200, 210, 180)'],
    [136, 650, 848, 44, 'rgb(215, 205, 190)'],
    [182, 608, 756, 42, 'rgb(230, 195, 180)'],
  ];
  tiers.forEach(([x, y, w, h, c]) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgb(255, 245, 235)';
    ctx.fillRect(x - 6, y, w + 12, 6);
  });

  ctx.fillStyle = 'rgb(180, 200, 160)';
  ctx.fillRect(220, 404, 340, 204);
  [264, 344, 424].forEach((bx) => {
    ctx.clearRect(bx, 428, 46, 172);
  });

  [234, 316, 396, 476, 540].forEach((px) => {
    ctx.fillStyle = 'rgb(255, 250, 240)';
    ctx.fillRect(px - 10, 420, 20, 188);
  });

  ctx.fillStyle = 'rgb(255, 240, 230)';
  ctx.beginPath();
  ctx.moveTo(188, 404);
  ctx.lineTo(580, 404);
  ctx.lineTo(568, 376);
  ctx.lineTo(206, 376);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgb(190, 210, 170)';
  ctx.fillRect(560, 384, 332, 224);

  const shikharaTiers = [
    { w: 356, y: 344, h: 42 },
    { w: 294, y: 296, h: 48 },
    { w: 234, y: 248, h: 48 },
    { w: 176, y: 202, h: 46 },
    { w: 122, y: 158, h: 44 },
  ];
  const centerX = 726;
  shikharaTiers.forEach((tier) => {
    const left = centerX - tier.w / 2;
    ctx.fillStyle = 'rgb(210, 225, 185)';
    ctx.fillRect(left, tier.y, tier.w, tier.h);
    ctx.fillStyle = 'rgb(255, 250, 240)';
    ctx.fillRect(left - 8, tier.y, tier.w + 16, 7);
  });

  ctx.fillStyle = 'rgb(230, 240, 210)';
  ctx.fillRect(centerX - 38, 128, 76, 30);
  ctx.beginPath();
  ctx.ellipse(centerX, 114, 62, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgb(255, 255, 245)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(centerX - 18, 92);
  ctx.lineTo(centerX, 34);
  ctx.lineTo(centerX + 18, 92);
  ctx.closePath();
  ctx.fillStyle = 'rgb(255, 255, 255)';
  ctx.fill();

  return canvas;
}

function drawKannadaLetterKaCanvas(): HTMLCanvasElement {
  const W = 820;
  const H = 820;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  ctx.strokeStyle = 'rgb(200, 180, 160)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 336, -Math.PI * 0.35, Math.PI * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 336, Math.PI * 0.72, Math.PI * 1.48);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 520px "Noto Serif Kannada", serif';

  ctx.fillStyle = 'rgb(225, 215, 185)';
  ctx.fillText('ಕ', W / 2, H / 2 + 24);

  ctx.strokeStyle = 'rgb(255, 255, 245)';
  ctx.lineWidth = 12;
  ctx.strokeText('ಕ', W / 2, H / 2 + 24);

  return canvas;
}

function shuffleTriples(arr: Float32Array, count: number) {
  for (let n = count - 1; n > 0; n--) {
    const i = Math.floor(Math.random() * (n - 1));
    const a = n * 3;
    const b = i * 3;
    const tx = arr[a], ty = arr[a + 1], tz = arr[a + 2];
    arr[a] = arr[b]; arr[a + 1] = arr[b + 1]; arr[a + 2] = arr[b + 2];
    arr[b] = tx; arr[b + 1] = ty; arr[b + 2] = tz;
  }
}

export async function buildKannadaMorphBuffers(
  count: number,
  onProgress?: (pct: number) => void
): Promise<ParticleMorphBuffers> {
  try {
    onProgress?.(25);
    await nextFrame();

    const stoneImg =
      (await loadOptionalImage(inscriptionHalmidiImg, 1200)) ||
      (await loadOptionalImage(heroHalmidiImg, 1000));

    const steleCanvas = drawHalmidiSteleCanvas(stoneImg);
    const position1 = sampleCanvasToParticles(steleCanvas, count, 9.2, 0.95);
    shuffleTriples(position1, count);
    onProgress?.(50);
    await nextFrame();

    const templeCanvas = drawKarnatakaTempleCanvas();
    const position2 = sampleCanvasToParticles(templeCanvas, count, 12.8, 1.35);
    onProgress?.(75);
    await nextFrame();

    const kaCanvas = drawKannadaLetterKaCanvas();
    const position3 = sampleCanvasToParticles(kaCanvas, count, 9.5, 1.05);

    const normal = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const opacity = new Float32Array(count);
    const color = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const u = Math.random() * 2 - 1;
      const r = Math.sqrt(Math.max(0, 1 - u * u));
      normal[i * 3] = r * Math.cos(theta);
      normal[i * 3 + 1] = r * Math.sin(theta);
      normal[i * 3 + 2] = u;

      scale[i] = Math.random();
      opacity[i] = 1;

      const pal = VERTEX_PALETTE_HEX[i % VERTEX_PALETTE_HEX.length];
      color[i * 3] = pal[0];
      color[i * 3 + 1] = pal[1];
      color[i * 3 + 2] = pal[2];
    }

    onProgress?.(100);
    await nextFrame();

    return {
      count,
      position1,
      position2,
      position3,
      normal,
      scale,
      opacity,
      color,
    };
  } catch (err) {
    console.error('Particle buffer fallback:', err);
    const position1 = new Float32Array(count * 3);
    const position2 = new Float32Array(count * 3);
    const position3 = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const opacity = new Float32Array(count);
    const color = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = (Math.random() - 0.5) * 10;
      const v = (Math.random() - 0.5) * 10;
      const w = (Math.random() - 0.5) * 2;
      position1[i * 3] = u; position1[i * 3 + 1] = v; position1[i * 3 + 2] = w;
      position2[i * 3] = u * 1.1; position2[i * 3 + 1] = v * 1.1; position2[i * 3 + 2] = w;
      position3[i * 3] = u * 0.9; position3[i * 3 + 1] = v * 0.9; position3[i * 3 + 2] = w;
      scale[i] = Math.random();
      opacity[i] = 1;
      const pal = VERTEX_PALETTE_HEX[i % VERTEX_PALETTE_HEX.length];
      color[i * 3] = pal[0]; color[i * 3 + 1] = pal[1]; color[i * 3 + 2] = pal[2];
    }
    onProgress?.(100);
    return { count, position1, position2, position3, normal, scale, opacity, color };
  }
}
