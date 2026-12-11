import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createContactShadowTexture,
  createEngravedStoneTextures,
  detectSoftwareWebGL,
  disposeObject3D,
  GRANITE_TALAGUNDA_PALETTE,
  SANDSTONE_BADAMI_PALETTE,
  SANDSTONE_HALMIDI_PALETTE,
  scheduleAfterSoftwareDraw,
  type StonePalette,
} from './threeUtils';

export interface StoneHotspot3D {
  id: string;
  xPct: number;
  yPct: number;
  labelEn: string;
}

export interface StoneSpecimen3DConfig {
  id: string;
  titleEn: string;
  periodEn: string;
  photoSrc: string;
  kannadaLines: string[];
  paletteKey: 'halmidi' | 'badami' | 'talagunda';
  hotspots: StoneHotspot3D[];
}

interface ProjectedHotspot {
  id: string;
  leftPct: number;
  topPct: number;
  visible: boolean;
}

interface InscriptionSlab3DProps {
  specimen: StoneSpecimen3DConfig;
  zoom: number;
  rakingLight: boolean;
  activeHotspotId: string;
  resetSignal: number;
  onSelectHotspot: (hotspotId: string) => void;
  onZoomChange?: (nextZoom: number) => void;
  onWebGLUnavailable?: () => void;
}

const PALETTES: Record<StoneSpecimen3DConfig['paletteKey'], StonePalette> = {
  halmidi: SANDSTONE_HALMIDI_PALETTE,
  badami: SANDSTONE_BADAMI_PALETTE,
  talagunda: GRANITE_TALAGUNDA_PALETTE,
};

/**
 * Interactive Three.js 3D Carved Stone Slab Inspector.
 * Displays crisp authentic specimen photography paired with real luminance-derived
 * bump & roughness maps so raking light illuminates physical chisel grooves.
 * Automatically pauses off-screen and paces draws cleanly on software WebGL.
 */
export function InscriptionSlab3D({
  specimen,
  zoom,
  rakingLight,
  activeHotspotId,
  resetSignal,
  onSelectHotspot,
  onZoomChange,
  onWebGLUnavailable,
}: InscriptionSlab3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedHotspot[]>([]);
  const [dragging, setDragging] = useState(false);

  const zoomRef = useRef(zoom);
  const rakingRef = useRef(rakingLight);
  const specimenRef = useRef(specimen);
  const onZoomChangeRef = useRef(onZoomChange);

  const orbitTargetRef = useRef({ yaw: 0.08, pitch: 0.02 });
  const pointerNdcRef = useRef({ x: 0.25, y: 0.2 });

  const applySpecimenTextureRef = useRef<((spec: StoneSpecimen3DConfig) => void) | null>(null);
  const focusHotspotRef = useRef<((hotspotId: string) => void) | null>(null);
  const wakeRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    zoomRef.current = zoom;
    wakeRenderRef.current?.();
  }, [zoom]);

  useEffect(() => {
    rakingRef.current = rakingLight;
    wakeRenderRef.current?.();
  }, [rakingLight]);

  useEffect(() => {
    onZoomChangeRef.current = onZoomChange;
  }, [onZoomChange]);

  useEffect(() => {
    focusHotspotRef.current?.(activeHotspotId);
    wakeRenderRef.current?.();
  }, [activeHotspotId]);

  useEffect(() => {
    specimenRef.current = specimen;
    orbitTargetRef.current = { yaw: 0.12, pitch: 0.02 };
    applySpecimenTextureRef.current?.(specimen);
    wakeRenderRef.current?.();
  }, [specimen]);

  useEffect(() => {
    orbitTargetRef.current = { yaw: 0.06, pitch: 0.02 };
    wakeRenderRef.current?.();
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLUnavailable?.();
      return;
    }

    const { isSoftwareGl } = detectSoftwareWebGL(renderer.getContext());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const w0 = container.clientWidth || 640;
    const h0 = container.clientHeight || 440;
    const camera = new THREE.PerspectiveCamera(34, w0 / h0, 0.1, 30);
    camera.position.set(0, 0.08, 5.75);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const ambientHemi = new THREE.HemisphereLight(0xffe9c7, 0x261a12, 0.56);
    scene.add(ambientHemi);

    const keyDir = new THREE.DirectionalLight(0xfff0d1, 1.85);
    keyDir.position.set(3.4, 4.0, 3.8);
    scene.add(keyDir);

    const rimDir = new THREE.DirectionalLight(0xd99b44, 1.25);
    rimDir.position.set(-3.8, 1.8, -2.5);
    scene.add(rimDir);

    const rakingSpot = new THREE.PointLight(0xffd27d, 3.2, 10, 1.35);
    rakingSpot.position.set(1.4, 0.8, 1.9);
    scene.add(rakingSpot);

    const slabGroup = new THREE.Group();
    scene.add(slabGroup);

    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x241912,
      roughness: 0.72,
      metalness: 0.16,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4a44a,
      roughness: 0.25,
      metalness: 0.88,
      clearcoat: 0.3,
      envMapIntensity: 1.25,
    });

    // Sleek museum stone display base
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 0.62), baseMat);
    plinth.position.y = -1.32;
    slabGroup.add(plinth);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.02, 0.64), goldMat);
    trim.position.y = -1.24;
    slabGroup.add(trim);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.42;
    slabGroup.add(shadowDisc);

    // Beveled Stone Block Geometry
    const slabShape = new THREE.Shape();
    const sw = 0.86;
    const sh = 1.08;
    const cr = 0.07;
    slabShape.moveTo(-sw + cr, -sh);
    slabShape.lineTo(sw - cr, -sh);
    slabShape.quadraticCurveTo(sw, -sh, sw, -sh + cr);
    slabShape.lineTo(sw, sh - cr);
    slabShape.quadraticCurveTo(sw, sh, sw - cr, sh);
    slabShape.lineTo(-sw + cr, sh);
    slabShape.quadraticCurveTo(-sw, sh, -sw, sh - cr);
    slabShape.lineTo(-sw, -sh + cr);
    slabShape.quadraticCurveTo(-sw, -sh, -sw + cr, -sh);

    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    slabGeo.center();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x5f402e,
      roughness: 0.88,
      metalness: 0.05,
    });
    const slabMesh = new THREE.Mesh(slabGeo, bodyMat);
    slabMesh.position.y = -0.04;
    slabGroup.add(slabMesh);

    const faceGeo = new THREE.PlaneGeometry(1.62, 2.04);
    const faceMat = new THREE.MeshStandardMaterial({
      roughness: 0.78,
      metalness: 0.05,
      bumpScale: 0.068,
    });
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMesh.position.set(0, -0.04, 0.172);
    slabGroup.add(faceMesh);

    // Subtle Brass Museum Corner Pin Clamps
    const cornerPos: Array<[number, number]> = [
      [-0.84, -1.06],
      [0.84, -1.06],
      [-0.84, 0.98],
      [0.84, 0.98],
    ];
    const bracketGeo = new THREE.BoxGeometry(0.085, 0.085, 0.36);
    cornerPos.forEach(([x, y]) => {
      const b = new THREE.Mesh(bracketGeo, goldMat);
      b.position.set(x, y, 0);
      slabGroup.add(b);
    });

    let wakeRender = () => {};

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let activeTextures: ReturnType<typeof createEngravedStoneTextures> | null = null;
    const applySpecimenTextures = (spec: StoneSpecimen3DConfig) => {
      const prev = activeTextures;
      const next = createEngravedStoneTextures({
        title: spec.titleEn.split(' ')[0].toUpperCase() + ' STELE',
        subtitle: spec.periodEn,
        lines: spec.kannadaLines,
        palette: PALETTES[spec.paletteKey],
        photoSrc: spec.photoSrc,
        maxAnisotropy: maxAniso,
        onPhotoLoaded: () => wakeRender(),
      });
      activeTextures = next;
      faceMat.map = next.map;
      faceMat.bumpMap = next.bumpMap;
      faceMat.roughnessMap = next.roughnessMap;
      faceMat.needsUpdate = true;

      bodyMat.color.set(PALETTES[spec.paletteKey].baseBottom);
      bodyMat.bumpMap = next.bumpMap;
      bodyMat.bumpScale = 0.03;
      bodyMat.needsUpdate = true;

      if (prev) {
        prev.map.dispose();
        prev.bumpMap.dispose();
        prev.roughnessMap.dispose();
      }
      wakeRender();
    };

    applySpecimenTextures(specimenRef.current);
    applySpecimenTextureRef.current = applySpecimenTextures;

    const panTarget = { x: 0, y: 0 };
    focusHotspotRef.current = (hotspotId: string) => {
      const hs = specimenRef.current.hotspots.find((h) => h.id === hotspotId);
      if (!hs) return;
      const localX = ((hs.xPct - 50) / 50) * 0.68;
      const localY = -((hs.yPct - 50) / 50) * 0.84 - 0.04;
      panTarget.x = localX * 0.52;
      panTarget.y = localY * 0.52;
      orbitTargetRef.current.yaw = localX * 0.32;
      orbitTargetRef.current.pitch = -localY * 0.2;
    };

    const resize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      wakeRender();
    };
    resize();
    window.addEventListener('resize', resize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let isPointerDown = false;
    let lastPtr = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      setDragging(true);
      lastPtr = { x: e.clientX, y: e.clientY };
      renderer.domElement.setPointerCapture(e.pointerId);
      wakeRender();
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width && rect.height) {
        pointerNdcRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: -((e.clientY - rect.top) / rect.height) * 2 + 1,
        };
        if (rakingRef.current) wakeRender();
      }
      if (!isPointerDown) return;
      const dx = e.clientX - lastPtr.x;
      const dy = e.clientY - lastPtr.y;
      lastPtr = { x: e.clientX, y: e.clientY };
      orbitTargetRef.current.yaw = THREE.MathUtils.clamp(
        orbitTargetRef.current.yaw + dx * 0.0085,
        -0.85,
        0.85
      );
      orbitTargetRef.current.pitch = THREE.MathUtils.clamp(
        orbitTargetRef.current.pitch + dy * 0.0065,
        -0.42,
        0.42
      );
      wakeRender();
    };
    const onPointerUp = () => {
      isPointerDown = false;
      setDragging(false);
      wakeRender();
    };
    const onWheel = (e: WheelEvent) => {
      if (!onZoomChangeRef.current) return;
      e.preventDefault();
      const next = THREE.MathUtils.clamp(
        Number((zoomRef.current - e.deltaY * 0.0012).toFixed(2)),
        1.0,
        2.5
      );
      onZoomChangeRef.current(next);
      wakeRender();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    let currentYaw = 0.08;
    let currentPitch = 0.02;
    let currentCamZ = 5.75;
    let currentPanX = 0;
    let currentPanY = 0;
    const projVec = new THREE.Vector3();
    let lastPinsKey = '';
    let disposed = false;
    let isVisible = false;
    let loopRunning = false;
    let rafId = 0;
    const timers: number[] = [];
    let lastTime = performance.now();

    const clearScheduledTimers = () => {
      while (timers.length) {
        const id = timers.pop();
        if (id !== undefined) clearTimeout(id);
      }
    };

    const updateProjectedPins = () => {
      slabGroup.updateMatrixWorld();
      const nextPins: ProjectedHotspot[] = specimenRef.current.hotspots.map((hs) => {
        const lx = ((hs.xPct - 50) / 50) * 0.68;
        const ly = -((hs.yPct - 50) / 50) * 0.84 - 0.04;
        projVec.set(lx, ly, 0.19);
        projVec.applyMatrix4(slabGroup.matrixWorld);
        projVec.project(camera);
        const leftPct = (projVec.x * 0.5 + 0.5) * 100;
        const topPct = (-projVec.y * 0.5 + 0.5) * 100;
        const visible =
          projVec.z < 1 &&
          leftPct > 6 &&
          leftPct < 94 &&
          topPct > 8 &&
          topPct < 90;
        return { id: hs.id, leftPct, topPct, visible };
      });
      const nextKey = nextPins
        .map((p) => `${p.id}:${p.leftPct.toFixed(1)},${p.topPct.toFixed(1)},${p.visible}`)
        .join('|');
      if (nextKey !== lastPinsKey) {
        lastPinsKey = nextKey;
        setProjectedPins(nextPins);
      }
    };

    const scheduleNext = () => {
      if (disposed || !isVisible) {
        loopRunning = false;
        return;
      }
      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(
          renderer,
          (id) => timers.push(id),
          () => {
            if (!disposed && isVisible && loopRunning) {
              rafId = requestAnimationFrame(tick);
            }
          },
          80
        );
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    wakeRender = () => {
      if (disposed || !isVisible || loopRunning) return;
      loopRunning = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };
    wakeRenderRef.current = wakeRender;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVis = Boolean(entry && entry.isIntersecting);
        if (nextVis && !isVisible && !disposed) {
          isVisible = true;
          loopRunning = true;
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        } else if (!nextVis) {
          isVisible = false;
          loopRunning = false;
          cancelAnimationFrame(rafId);
          clearScheduledTimers();
        }
      },
      { threshold: 0.04 }
    );
    observer.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      loopRunning = false;
      cancelAnimationFrame(rafId);
      clearScheduledTimers();
    };
    const onContextRestored = () => {
      if (!disposed && isVisible) {
        loopRunning = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const tick = (now: number) => {
      if (disposed || !isVisible) {
        loopRunning = false;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      const t = now * 0.001;

      currentYaw = THREE.MathUtils.damp(currentYaw, orbitTargetRef.current.yaw, 7.2, dt);
      currentPitch = THREE.MathUtils.damp(currentPitch, orbitTargetRef.current.pitch, 7.2, dt);
      const sway = isSoftwareGl ? 0 : Math.sin(t * 0.6) * 0.016;
      slabGroup.rotation.y = currentYaw + sway;
      slabGroup.rotation.x = currentPitch;

      const targetCamZ = THREE.MathUtils.clamp(5.75 - (zoomRef.current - 1) * 1.85, 2.75, 5.85);
      currentCamZ = THREE.MathUtils.damp(currentCamZ, targetCamZ, 7.0, dt);

      const zoomFactor = Math.max(0, zoomRef.current - 1.05);
      currentPanX = THREE.MathUtils.damp(currentPanX, panTarget.x * zoomFactor, 6.2, dt);
      currentPanY = THREE.MathUtils.damp(currentPanY, panTarget.y * zoomFactor, 6.2, dt);

      camera.position.set(currentPanX, 0.04 + currentPanY, currentCamZ);
      camera.lookAt(currentPanX * 0.85, currentPanY * 0.85 - 0.04, 0);

      let lightMoving = false;
      if (rakingRef.current) {
        const targetLx = pointerNdcRef.current.x * 2.1;
        const targetLy = pointerNdcRef.current.y * 1.8;
        const nextLx = THREE.MathUtils.damp(rakingSpot.position.x, targetLx, 8, dt);
        const nextLy = THREE.MathUtils.damp(rakingSpot.position.y, targetLy, 8, dt);
        lightMoving =
          Math.abs(nextLx - targetLx) > 0.01 ||
          Math.abs(nextLy - targetLy) > 0.01 ||
          Math.abs(rakingSpot.intensity - 4.2) > 0.02;
        rakingSpot.intensity = THREE.MathUtils.damp(rakingSpot.intensity, 4.2, 6, dt);
        rakingSpot.position.set(nextLx, nextLy, 1.45);
        ambientHemi.intensity = THREE.MathUtils.damp(ambientHemi.intensity, 0.36, 6, dt);
      } else {
        lightMoving = Math.abs(rakingSpot.intensity - 1.5) > 0.02;
        rakingSpot.intensity = THREE.MathUtils.damp(rakingSpot.intensity, 1.5, 6, dt);
        rakingSpot.position.set(1.2, 1.1, 2.3);
        ambientHemi.intensity = THREE.MathUtils.damp(ambientHemi.intensity, 0.7, 6, dt);
      }

      slabGroup.updateMatrixWorld();
      renderer.render(scene, camera);
      updateProjectedPins();

      if (isSoftwareGl) {
        const settled =
          !isPointerDown &&
          !lightMoving &&
          Math.abs(currentYaw - orbitTargetRef.current.yaw) < 0.002 &&
          Math.abs(currentPitch - orbitTargetRef.current.pitch) < 0.002 &&
          Math.abs(currentCamZ - targetCamZ) < 0.004 &&
          Math.abs(currentPanX - panTarget.x * zoomFactor) < 0.004 &&
          Math.abs(currentPanY - panTarget.y * zoomFactor) < 0.004;
        if (settled) {
          loopRunning = false;
          return;
        }
      }

      scheduleNext();
    };

    // Draw first static frame immediately so initial scroll snapshots are populated
    renderer.render(scene, camera);
    updateProjectedPins();

    return () => {
      disposed = true;
      loopRunning = false;
      wakeRenderRef.current = null;
      cancelAnimationFrame(rafId);
      clearScheduledTimers();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObject3D(scene);
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onWebGLUnavailable]);

  return (
    <div
      className={`relative w-full h-full bg-[#1C140F] overflow-hidden select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(196,154,69,0.22) 0%, rgba(113,59,54,0.12) 45%, rgba(20,14,10,0.96) 85%)',
        }}
      />

      <div ref={mountRef} className="absolute inset-0 z-1" />

      {specimen.hotspots.map((hs, idx) => {
        const proj = projectedPins.find((p) => p.id === hs.id);
        const left = proj ? proj.leftPct : hs.xPct;
        const top = proj ? proj.topPct : hs.yPct;
        const isVisible = proj ? proj.visible : true;
        const isActive = activeHotspotId === hs.id;
        if (!isVisible) return null;

        return (
          <button
            key={hs.id}
            type="button"
            onClick={() => onSelectHotspot(hs.id)}
            aria-label={hs.labelEn}
            style={{ left: `${left}%`, top: `${top}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer focus:outline-none"
          >
            <span
              className={`flex items-center justify-center w-8 h-8 rounded-full border-2 font-bold text-xs shadow-lg transition-transform duration-200 ${
                isActive
                  ? 'bg-[#E5B45B] border-[#FFF9ED] text-[#1C140F] scale-115 ring-4 ring-[#E5B45B]/35'
                  : 'bg-[#1C140F]/90 border-[#E5B45B] text-[#E5B45B] hover:scale-110'
              }`}
            >
              {idx + 1}
            </span>
          </button>
        );
      })}
    </div>
  );
}
