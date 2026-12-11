import * as THREE from 'three';

export interface RendererCapabilities {
  isSoftwareGl: boolean;
  rendererName: string;
}

/**
 * Inspects the WebGL context's unmasked renderer string to detect software
 * rasterizers (SwiftShader, llvmpipe, softpipe) so shadows and post-passes
 * degrade gracefully without frame stalls.
 */
export function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): RendererCapabilities {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const raw = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software Rasterizer|Software|Basic Render/i.test(raw);
      return { isSoftwareGl, rendererName: raw };
    }
  } catch {
    // Fallback if debug extension is masked
  }
  return { isSoftwareGl: false, rendererName: 'unknown' };
}

/**
 * Waits for WebGL2 GPU command completion on software rasterizers before pausing
 * briefly so continuous WebGL loops never starve main-thread painting/compositing.
 */
export function scheduleAfterSoftwareDraw(
  renderer: THREE.WebGLRenderer,
  registerTimer: (id: number) => void,
  onReady: () => void,
  delayMs = 80
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    registerTimer(window.setTimeout(onReady, delayMs));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) {
    registerTimer(window.setTimeout(onReady, delayMs));
    return;
  }
  gl.flush();
  const poll = () => {
    const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (status === gl.UNSIGNALED) {
      registerTimer(window.setTimeout(poll, 6));
    } else {
      gl.deleteSync(sync);
      registerTimer(window.setTimeout(onReady, delayMs));
    }
  };
  registerTimer(window.setTimeout(poll, 6));
}

export interface StonePalette {
  baseTop: string;
  baseBottom: string;
  veinLight: string;
  veinDark: string;
  glyphColor: string;
  glyphHighlight: string;
  borderGold: string;
}

export const SANDSTONE_HALMIDI_PALETTE: StonePalette = {
  baseTop: '#7D583F',
  baseBottom: '#4E3424',
  veinLight: '#9A6F51',
  veinDark: '#362216',
  glyphColor: '#25170F',
  glyphHighlight: '#E7C178',
  borderGold: '#C49A45',
};

export const SANDSTONE_BADAMI_PALETTE: StonePalette = {
  baseTop: '#8C4B38',
  baseBottom: '#5A2C21',
  veinLight: '#AC634C',
  veinDark: '#3E1C14',
  glyphColor: '#220E0A',
  glyphHighlight: '#F0C67F',
  borderGold: '#C49A45',
};

export const GRANITE_TALAGUNDA_PALETTE: StonePalette = {
  baseTop: '#6A6359',
  baseBottom: '#433E37',
  veinLight: '#857C6F',
  veinDark: '#2A2621',
  glyphColor: '#1B1814',
  glyphHighlight: '#E5B45B',
  borderGold: '#C49A45',
};

export interface StoneTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates coupled procedural PBR CanvasTextures (albedo, photo-luminance chisel
 * bumpMap, and roughnessMap) for an engraved stone slab.
 * When `photoSrc` is provided, preserves the crisp authentic carved photograph
 * cleanly without painting muddled duplicate text over the stone, deriving real
 * height/roughness micro-relief directly from the stone's luminance contrast so
 * raking light illuminates actual physical chisel grooves.
 */
export function createEngravedStoneTextures(options: {
  title: string;
  subtitle: string;
  lines: string[];
  palette: StonePalette;
  photoSrc?: string;
  maxAnisotropy?: number;
  onPhotoLoaded?: () => void;
}): StoneTextureSet {
  const width = 1024;
  const height = 1280;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d', { willReadFrequently: true })!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d', { willReadFrequently: true })!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d', { willReadFrequently: true })!;

  const drawFallbackProceduralStone = () => {
    const { palette } = options;

    const grad = aCtx.createLinearGradient(0, 0, width * 0.25, height);
    grad.addColorStop(0, palette.baseTop);
    grad.addColorStop(0.55, palette.baseBottom);
    grad.addColorStop(1, palette.veinDark);
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, width, height);

    bCtx.fillStyle = 'rgb(175,175,175)';
    bCtx.fillRect(0, 0, width, height);
    rCtx.fillStyle = 'rgb(218,218,218)';
    rCtx.fillRect(0, 0, width, height);

    // Subtle sedimentary rock grain
    for (let i = 0; i < 65; i++) {
      const y = (i / 65) * height + Math.sin(i * 1.9) * 14;
      aCtx.strokeStyle = i % 2 === 0 ? palette.veinLight : palette.veinDark;
      aCtx.globalAlpha = 0.05;
      aCtx.lineWidth = 2 + (i % 4) * 2;
      aCtx.beginPath();
      aCtx.moveTo(0, y);
      aCtx.bezierCurveTo(width * 0.33, y + Math.sin(i * 0.8) * 16, width * 0.66, y - Math.cos(i * 1.2) * 14, width, y);
      aCtx.stroke();
    }
    aCtx.globalAlpha = 1;

    // Fine hairline museum stone bevel frame
    const pad = 42;
    aCtx.strokeStyle = palette.borderGold;
    aCtx.globalAlpha = 0.4;
    aCtx.lineWidth = 2;
    aCtx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
    aCtx.globalAlpha = 1;
  };

  const applyPhotoAndRelief = (img: HTMLImageElement) => {
    const { palette } = options;

    // Aspect-fill crop cleanly without distortion
    const aspect = img.width / Math.max(1, img.height);
    const targetAspect = width / height;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (aspect > targetAspect) {
      sw = img.height * targetAspect;
      sx = (img.width - sw) * 0.5;
    } else {
      sh = img.width / targetAspect;
      sy = (img.height - sh) * 0.5;
    }

    aCtx.clearRect(0, 0, width, height);
    aCtx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);

    // Derive crisp grayscale relief heightmap & roughness map directly from photograph
    const imgData = aCtx.getImageData(0, 0, width, height);
    const src = imgData.data;
    const bumpData = bCtx.createImageData(width, height);
    const roughData = rCtx.createImageData(width, height);
    const bOut = bumpData.data;
    const rOut = roughData.data;

    for (let i = 0; i < src.length; i += 4) {
      const lum = src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114;
      // Enhance chisel-groove relief contrast cleanly around midtones
      const relief = Math.max(0, Math.min(255, 128 + (lum - 122) * 1.85));
      bOut[i] = relief;
      bOut[i + 1] = relief;
      bOut[i + 2] = relief;
      bOut[i + 3] = 255;

      // Roughness: incised darker recesses matte (235), raised warm stone slightly smoother (165)
      const roughVal = Math.max(135, Math.min(245, 240 - lum * 0.42));
      rOut[i] = roughVal;
      rOut[i + 1] = roughVal;
      rOut[i + 2] = roughVal;
      rOut[i + 3] = 255;
    }
    bCtx.putImageData(bumpData, 0, 0);
    rCtx.putImageData(roughData, 0, 0);

    // Gentle museum radial edge vignette so stone slab borders blend into dark bevels
    const vig = aCtx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      width * 0.34,
      width * 0.5,
      height * 0.5,
      width * 0.78
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.75, 'rgba(20,12,8,0.16)');
    vig.addColorStop(1, 'rgba(14,8,5,0.52)');
    aCtx.fillStyle = vig;
    aCtx.fillRect(0, 0, width, height);

    // Subtle hairline museum inset border (only 2px, does NOT obscure carved text)
    const pad = 26;
    aCtx.save();
    aCtx.strokeStyle = palette.borderGold;
    aCtx.globalAlpha = 0.48;
    aCtx.lineWidth = 2;
    aCtx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
    aCtx.restore();
  };

  drawFallbackProceduralStone();

  const aniso = Math.max(1, Math.min(8, options.maxAnisotropy ?? 4));

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = aniso;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = aniso;
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = aniso;
  roughnessMap.needsUpdate = true;

  if (options.photoSrc) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      applyPhotoAndRelief(img);
      map.needsUpdate = true;
      bumpMap.needsUpdate = true;
      roughnessMap.needsUpdate = true;
      options.onPhotoLoaded?.();
    };
    img.src = options.photoSrc;
  }

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates an embossed translucent gold Kannada glyph sprite texture for subtle
 * background orbital layers in hero/gallery scenes.
 */
export function createKannadaGlyphSpriteTexture(glyph: string, tint = '#E5B45B'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Faint halo
  const halo = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, 118);
  halo.addColorStop(0, 'rgba(229, 180, 91, 0.22)');
  halo.addColorStop(0.55, 'rgba(196, 154, 69, 0.08)');
  halo.addColorStop(1, 'rgba(196, 154, 69, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Subtle engraved ring
  ctx.strokeStyle = 'rgba(229, 180, 91, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 92, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp Kannada character
  ctx.fillStyle = tint;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 108px "Noto Serif Kannada", serif';
  ctx.shadowColor = 'rgba(229, 180, 91, 0.4)';
  ctx.shadowBlur = 16;
  ctx.fillText(glyph, size / 2, size / 2 + 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a soft radial particle glow sprite texture on an offscreen canvas.
 */
export function createGoldenDustSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 244, 210, 1.0)');
  grad.addColorStop(0.28, 'rgba(229, 180, 91, 0.72)');
  grad.addColorStop(0.65, 'rgba(196, 154, 69, 0.16)');
  grad.addColorStop(1, 'rgba(196, 154, 69, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a soft diagonal sunbeam mist texture inspired by MotionSites volumetric light shafts.
 */
export function createLightShaftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const gradV = ctx.createLinearGradient(0, 0, 0, 512);
  gradV.addColorStop(0, 'rgba(255, 232, 178, 0.36)');
  gradV.addColorStop(0.5, 'rgba(229, 180, 91, 0.14)');
  gradV.addColorStop(1, 'rgba(229, 180, 91, 0.0)');
  ctx.fillStyle = gradV;
  ctx.fillRect(0, 0, 256, 512);

  ctx.globalCompositeOperation = 'destination-in';
  const gradH = ctx.createLinearGradient(0, 0, 256, 0);
  gradH.addColorStop(0, 'rgba(0,0,0,0)');
  gradH.addColorStop(0.32, 'rgba(0,0,0,0.85)');
  gradH.addColorStop(0.5, 'rgba(0,0,0,1)');
  gradH.addColorStop(0.68, 'rgba(0,0,0,0.85)');
  gradH.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradH;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a subtle radial contact shadow disc under grounded 3D pedestals.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(10, 6, 4, 0.78)');
  grad.addColorStop(0.52, 'rgba(14, 9, 6, 0.36)');
  grad.addColorStop(1, 'rgba(14, 9, 6, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Recursively disposes all geometries, materials, and CanvasTextures under an Object3D.
 */
export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const matOrArray = (mesh as unknown as { material?: THREE.Material | THREE.Material[] }).material;
    if (matOrArray) {
      const mats = Array.isArray(matOrArray) ? matOrArray : [matOrArray];
      for (const mat of mats) {
        for (const value of Object.values(mat)) {
          if (value && typeof value === 'object' && 'isTexture' in value && (value as THREE.Texture).isTexture) {
            (value as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
