import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createContactShadowTexture,
  createEngravedStoneTextures,
  createGoldenDustSpriteTexture,
  createKannadaGlyphSpriteTexture,
  createLightShaftTexture,
  detectSoftwareWebGL,
  disposeObject3D,
  SANDSTONE_HALMIDI_PALETTE,
  scheduleAfterSoftwareDraw,
} from './threeUtils';
import heroStoneImg from '../../assets/images/hero_halmidi_stone_1795080555286.jpg';

interface HalmidiHeroSceneProps {
  pointerNorm: { x: number; y: number };
  scrollProgress: number;
  reducedMotion: boolean;
  onMonumentClick?: () => void;
}

/**
 * Full-stage interactive Three.js 3D museum exhibition centerpiece for Hero.
 * Features a well-proportioned, framed Halmidi Sandstone Stele inside a dark
 * obsidian & brushed-bronze curatorial cradle, crisp photo-derived chisel relief
 * under cursor-reactive raking lighting, floating architectural Kannada glyph
 * medallions in deep Z-space, volumetric light shafts, and offscreen/software-GL
 * pacing so scrolling and compositing stay silky smooth.
 */
export function HalmidiHeroScene({
  pointerNorm,
  scrollProgress,
  reducedMotion,
  onMonumentClick,
}: HalmidiHeroSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef(pointerNorm);
  const scrollRef = useRef(scrollProgress);
  const clickCallbackRef = useRef(onMonumentClick);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    pointerRef.current = pointerNorm;
  }, [pointerNorm]);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    clickCallbackRef.current = onMonumentClick;
  }, [onMonumentClick]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const glContext = renderer.getContext();
    const { isSoftwareGl } = detectSoftwareWebGL(glContext);

    // Software-rendered WebGL is heavily throttled in embedded previews. The old
    // 80ms GPU fence pacing made the centerpiece look frozen/choppy. Prefer the
    // interactive CSS 3D fallback on software GL and reserve Three.js for hardware GL.
    if (isSoftwareGl) {
      renderer.dispose();
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x160f0a, 0.036);

    const initialW = container.clientWidth || window.innerWidth;
    const initialH = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(32, initialW / initialH, 0.1, 45);
    camera.position.set(0, 0.18, 7.6);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Museum Three-Point + Raking Spotlight Rig
    const hemiLight = new THREE.HemisphereLight(0xffe6bc, 0x20150e, 0.58);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe4b8, 2.25);
    keyLight.position.set(4.5, 5.2, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd99b44, 1.55);
    rimLight.position.set(-4.8, 2.5, -3.5);
    scene.add(rimLight);

    const rakingLight = new THREE.PointLight(0xffce78, 2.6, 11, 1.45);
    rakingLight.position.set(1.8, 0.6, 2.6);
    scene.add(rakingLight);

    // Composite Hero Monument Group (sleek architectural scale, never clips Navbar or bottom fold)
    const monumentGroup = new THREE.Group();
    scene.add(monumentGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createEngravedStoneTextures({
      title: 'HALMIDI SHASANA',
      subtitle: 'Kadamba Dynasty · c. 450 CE',
      lines: [],
      palette: SANDSTONE_HALMIDI_PALETTE,
      photoSrc: heroStoneImg,
      maxAnisotropy: maxAniso,
    });

    const frontFaceMat = new THREE.MeshStandardMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: 0.055,
      roughnessMap: textures.roughnessMap,
      roughness: 0.78,
      metalness: 0.05,
    });

    const obsidianBasaltMat = new THREE.MeshStandardMaterial({
      color: 0x1d1612,
      roughness: 0.74,
      metalness: 0.14,
    });

    const stoneBodyMat = new THREE.MeshStandardMaterial({
      color: 0x4b3324,
      bumpMap: textures.bumpMap,
      bumpScale: 0.032,
      roughness: 0.88,
      metalness: 0.04,
    });

    const brushedBronzeMat = new THREE.MeshPhysicalMaterial({
      color: 0xb9853b,
      roughness: 0.28,
      metalness: 0.88,
      clearcoat: 0.25,
      envMapIntensity: 1.25,
    });

    const antiqueGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9aa52,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.35,
      envMapIntensity: 1.35,
    });

    // 1. Sleek Obsidian Museum Plinth Slab (clean rectangular bevel, no plastic octagon)
    const plinthShape = new THREE.Shape();
    const pw = 1.08;
    const pd = 0.14;
    plinthShape.moveTo(-pw, -pd);
    plinthShape.lineTo(pw, -pd);
    plinthShape.lineTo(pw, pd);
    plinthShape.lineTo(-pw, pd);
    plinthShape.closePath();

    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    plinthGeo.center();
    const plinthMesh = new THREE.Mesh(plinthGeo, obsidianBasaltMat);
    plinthMesh.position.set(0, -1.36, 0);
    plinthMesh.receiveShadow = !isSoftwareGl;
    monumentGroup.add(plinthMesh);

    // 2. Thin Brushed Gold Trim Inlay Band on Obsidian Plinth
    const trimBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.02, 0.61),
      antiqueGoldMat
    );
    trimBand.position.set(0, -1.24, 0);
    monumentGroup.add(trimBand);

    // 3. Minimalist Precision Meridian Framing Arc Behind Stele (delicate museum astrolabe accent)
    const outerArcGeo = new THREE.TorusGeometry(1.48, 0.014, 12, 96, Math.PI * 1.45);
    const outerArc = new THREE.Mesh(outerArcGeo, brushedBronzeMat);
    outerArc.rotation.z = Math.PI * 0.78;
    outerArc.position.set(0, -0.02, -0.24);
    monumentGroup.add(outerArc);

    // 4. Sculpted Arch-Crest Carved Sandstone Slab Body
    const steleShape = new THREE.Shape();
    const sw = 0.82;
    const sh = 1.06;
    const r = 0.06;
    steleShape.moveTo(-sw + r, -sh);
    steleShape.lineTo(sw - r, -sh);
    steleShape.quadraticCurveTo(sw, -sh, sw, -sh + r);
    steleShape.lineTo(sw, sh - 0.14);
    steleShape.quadraticCurveTo(sw * 0.6, sh + 0.1, 0, sh + 0.14);
    steleShape.quadraticCurveTo(-sw * 0.6, sh + 0.1, -sw, sh - 0.14);
    steleShape.lineTo(-sw, -sh + r);
    steleShape.quadraticCurveTo(-sw, -sh, -sw + r, -sh);

    const steleGeo = new THREE.ExtrudeGeometry(steleShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 16,
    });
    steleGeo.center();

    const steleMesh = new THREE.Mesh(steleGeo, stoneBodyMat);
    steleMesh.position.set(0, -0.04, 0);
    steleMesh.castShadow = !isSoftwareGl;
    steleMesh.receiveShadow = !isSoftwareGl;
    monumentGroup.add(steleMesh);

    // 5. Recessed Crisp Halmidi Carved Relief Photograph Plate
    const faceGeo = new THREE.PlaneGeometry(1.5, 1.98);
    const faceMesh = new THREE.Mesh(faceGeo, frontFaceMat);
    faceMesh.position.set(0, -0.05, 0.172);
    monumentGroup.add(faceMesh);

    const backFaceMesh = new THREE.Mesh(faceGeo, stoneBodyMat);
    backFaceMesh.rotation.y = Math.PI;
    backFaceMesh.position.set(0, -0.05, -0.172);
    monumentGroup.add(backFaceMesh);

    // 6. Slender Brushed Bronze Gallery Standoff Arms & 4 Minimal Corner Pins
    const pillarGeo = new THREE.CylinderGeometry(0.022, 0.026, 0.24, 12);
    [-0.58, 0.58].forEach((px) => {
      const stand = new THREE.Mesh(pillarGeo, brushedBronzeMat);
      stand.position.set(px, -1.14, 0);
      monumentGroup.add(stand);
    });

    const studGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.05, 14);
    const cornerCoords: Array<[number, number]> = [
      [-0.78, -0.98],
      [0.78, -0.98],
      [-0.78, 0.82],
      [0.78, 0.82],
    ];
    cornerCoords.forEach(([cx, cy]) => {
      const stud = new THREE.Mesh(studGeo, antiqueGoldMat);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(cx, cy, 0.16);
      monumentGroup.add(stud);
    });

    // 7. Grounded Soft Radial Contact Shadow Disc beneath Obsidian Plinth
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.53;
    monumentGroup.add(contactShadow);

    // 8. Architectural Orbital Kannada Glyph Sprites in Deep Z-Space
    const glyphGroup = new THREE.Group();
    scene.add(glyphGroup);

    const glyphConfigs = [
      { char: 'ಕ', x: -0.65, y: 1.42, z: -1.8, scale: 0.72, speed: 0.45 },
      { char: 'ಱ', x: 3.15, y: 1.05, z: -2.1, scale: 0.62, speed: 0.35 },
      { char: 'ೞ', x: 3.05, y: -1.15, z: -1.7, scale: 0.58, speed: 0.5 },
      { char: 'ಶ್ರೀ', x: -0.25, y: -1.38, z: -2.3, scale: 0.64, speed: 0.38 },
    ];

    const glyphTextures: THREE.CanvasTexture[] = [];
    const glyphSprites: Array<{ sprite: THREE.Sprite; baseX: number; baseY: number; speed: number; phase: number }> = [];

    glyphConfigs.forEach((cfg, idx) => {
      const tex = createKannadaGlyphSpriteTexture(cfg.char);
      glyphTextures.push(tex);
      const sMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(sMat);
      sprite.position.set(cfg.x, cfg.y, cfg.z);
      sprite.scale.set(cfg.scale, cfg.scale, 1);
      glyphGroup.add(sprite);
      glyphSprites.push({
        sprite,
        baseX: cfg.x,
        baseY: cfg.y,
        speed: cfg.speed,
        phase: idx * 1.4,
      });
    });

    // Volumetric Sunbeams & Subtle Golden Dust Motes
    const shaftTex = createLightShaftTexture();
    const shaftMat = new THREE.MeshBasicMaterial({
      map: shaftTex,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shaft1 = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 8.2), shaftMat);
    shaft1.position.set(1.2, 1.5, -1.6);
    shaft1.rotation.z = -0.32;
    scene.add(shaft1);

    const shaft2 = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 7.2), shaftMat);
    shaft2.position.set(-1.1, 1.6, -2.2);
    shaft2.rotation.z = -0.22;
    scene.add(shaft2);

    const dustCount = isSoftwareGl ? 50 : 120;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 10.5;
      dustPositions[i * 3 + 1] = (((i * 41) % 100) / 100 - 0.48) * 6.0;
      dustPositions[i * 3 + 2] = (((i * 97) % 100) / 100 - 0.5) * 4.5 - 0.5;
      dustSeeds[i] = i * 0.65;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      map: createGoldenDustSpriteTexture(),
      size: 0.12,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Pre-allocated math helpers & lifecycle state
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let smoothScroll = 0;
    let spinImpulse = 0;
    let introEase = 0; // Smooth 0 -> 1 opening camera & scale-settle reveal
    let disposed = false;
    let isVisible = true;
    let rafId = 0;
    const timers: number[] = [];
    let lastTime = performance.now();

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const lookTarget = new THREE.Vector3();

    const clearScheduledTimers = () => {
      while (timers.length) {
        const id = timers.pop();
        if (id !== undefined) clearTimeout(id);
      }
    };

    const updateLayoutPosition = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      if (w >= 1024) {
        monumentGroup.position.set(1.58, 0.06, 0);
        monumentGroup.scale.setScalar(0.92);
        lookTarget.set(0.34, 0.04, 0);
        glyphGroup.visible = true;
      } else if (w >= 640) {
        monumentGroup.position.set(0.95, -0.1, 0);
        monumentGroup.scale.setScalar(0.78);
        lookTarget.set(0.18, -0.02, 0);
        glyphGroup.visible = true;
      } else {
        monumentGroup.position.set(0, -1.12, -0.9);
        monumentGroup.scale.setScalar(0.54);
        lookTarget.set(0, -0.28, 0);
        glyphGroup.visible = false;
      }
    };

    updateLayoutPosition();
    window.addEventListener('resize', updateLayoutPosition);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(monumentGroup, true);
      if (hits.length > 0) {
        spinImpulse = 1.35;
        clickCallbackRef.current?.();
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const scheduleNext = () => {
      if (disposed || !isVisible) return;
      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(
          renderer,
          (id) => timers.push(id),
          () => {
            if (!disposed && isVisible) {
              rafId = requestAnimationFrame(renderFrame);
            }
          },
          80
        );
      } else {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    // Pause WebGL render loop automatically when Hero scrolls out of view
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVis = Boolean(entry && entry.isIntersecting);
        if (nextVis && !isVisible && !disposed) {
          isVisible = true;
          lastTime = performance.now();
          rafId = requestAnimationFrame(renderFrame);
        } else if (!nextVis) {
          isVisible = false;
          cancelAnimationFrame(rafId);
          clearScheduledTimers();
        }
      },
      { threshold: 0.04 }
    );
    observer.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      disposed = true;
      cancelAnimationFrame(rafId);
      clearScheduledTimers();
      observer.disconnect();
      window.removeEventListener('resize', updateLayoutPosition);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObject3D(scene);
      glyphTextures.forEach((texture) => texture.dispose());
      shaftTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      // Switch to the CSS 3D fallback instead of leaving a blank/frozen canvas.
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      if (!disposed && isVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const renderFrame = (now: number) => {
      if (disposed || !isVisible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      const elapsed = now * 0.001;

      introEase = THREE.MathUtils.damp(introEase, 1, 2.6, dt);
      smoothPtrX = THREE.MathUtils.damp(smoothPtrX, pointerRef.current.x, 5.2, dt);
      smoothPtrY = THREE.MathUtils.damp(smoothPtrY, pointerRef.current.y, 5.2, dt);
      smoothScroll = THREE.MathUtils.damp(smoothScroll, scrollRef.current, 6.0, dt);
      spinImpulse = THREE.MathUtils.damp(spinImpulse, 0, 3.8, dt);

      const isDesktop = (container.clientWidth || window.innerWidth) >= 1024;
      const baseAngle = isDesktop ? -0.18 : 0;
      monumentGroup.rotation.y =
        baseAngle +
        (1 - introEase) * 0.42 +
        smoothPtrX * 0.28 +
        Math.sin(elapsed * 0.55) * 0.04 +
        smoothScroll * 0.5 +
        spinImpulse;
      monumentGroup.rotation.x = smoothPtrY * 0.09 + Math.cos(elapsed * 0.42) * 0.018;

      // Subtle architectural meridian arc counter-rotation
      outerArc.rotation.z = Math.PI * 0.78 + Math.sin(elapsed * 0.25) * 0.08 + smoothScroll * 0.4;

      // Opening dolly settles smoothly from z = 9.2 -> 7.6 then flies inward on scroll
      const dollyIntro = (1 - introEase) * 1.4;
      const camX = (isDesktop ? smoothPtrX * 0.42 : smoothPtrX * 0.22);
      const camY = 0.22 - smoothPtrY * 0.24 + smoothScroll * 0.55;
      const camZ = 7.6 + dollyIntro - smoothScroll * 1.6;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lookTarget);

      // Raking spotlight grazes stone micro-relief smoothly
      rakingLight.position.set(
        (isDesktop ? 1.5 : 0) + smoothPtrX * 2.1,
        0.45 - smoothPtrY * 1.5,
        2.7
      );

      // Orbit floating Kannada glyph medallions
      for (const item of glyphSprites) {
        item.sprite.position.y = item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.16;
        item.sprite.position.x = item.baseX + Math.cos(elapsed * item.speed * 0.7 + item.phase) * 0.1 - smoothPtrX * 0.22;
      }

      shaft1.rotation.z = -0.32 + Math.sin(elapsed * 0.3) * 0.02 + smoothPtrX * 0.025;
      shaft2.rotation.z = -0.22 + Math.cos(elapsed * 0.25) * 0.02;

      const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let py = posAttr.getY(i) + dt * (0.1 + (i % 4) * 0.035);
        let px = posAttr.getX(i) + Math.sin(elapsed * 0.55 + dustSeeds[i]) * dt * 0.07;
        if (py > 3.0) py = -3.0;
        if (px > 5.2) px = -5.2;
        if (px < -5.2) px = 5.2;
        posAttr.setXY(i, px, py);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      scheduleNext();
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearScheduledTimers();
      observer.disconnect();
      window.removeEventListener('resize', updateLayoutPosition);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObject3D(scene);
      glyphTextures.forEach((t) => t.dispose());
      shaftTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  // CSS 3D fallback is deliberately rendered when WebGL is blocked (common in
  // embedded previews, restricted browsers, and low-power devices). Previously
  // this branch returned null, leaving only the static background photograph.
  if (reducedMotion || webglUnavailable) {
    const tiltX = reducedMotion ? 0 : -pointerNorm.y * 7;
    const tiltY = reducedMotion ? 0 : pointerNorm.x * 11;
    const lift = reducedMotion ? 0 : -scrollProgress * 26;

    return (
      <div className="absolute inset-0 z-[1] pointer-events-none" aria-hidden="false">
        <div
          className="absolute right-[7%] top-[43%] w-[clamp(250px,28vw,375px)] h-[clamp(320px,50vh,435px)] max-lg:right-[-4%] max-lg:top-[61%] max-lg:w-[58vw] max-lg:h-[38vh] max-sm:opacity-35"
          style={{
            transform: `translate3d(0, calc(-50% + ${lift}px), 0) perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
            transformStyle: 'preserve-3d',
            transition: reducedMotion ? 'none' : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: reducedMotion ? 'auto' : 'transform',
          }}
        >
          <button
            type="button"
            onClick={() => clickCallbackRef.current?.()}
            aria-label="Explore the Halmidi inscription"
            className="group relative h-full w-full overflow-visible rounded-[28px] border border-[#E5B45B]/70 bg-[#251910] p-2 text-left shadow-[0_38px_90px_-24px_rgba(0,0,0,0.85)] pointer-events-auto cursor-pointer"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <span
              aria-hidden="true"
              className="absolute -inset-3 -z-10 rounded-[34px] border border-[#E5B45B]/30 bg-[#120D09]/35"
              style={{ transform: 'translateZ(-34px)' }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-[28px] border-[5px] border-[#9B713D]/55 pointer-events-none"
              style={{ transform: 'translateZ(8px)' }}
            />
            <span className="absolute -inset-x-5 bottom-[-18px] h-8 rounded-[50%] bg-black/45 blur-xl" />
            <span className="relative block h-full w-full overflow-hidden rounded-[20px] bg-[#493322]">
              <img
                src={heroStoneImg}
                alt="Halmidi sandstone inscription"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                draggable={false}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#160F0A]/85 via-transparent to-[#E5B45B]/10" />
              <span className="absolute inset-x-5 top-5 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.24em] text-[#F5D99D]">
                <span>Epigraphic Archive</span>
                <span>01 / 31</span>
              </span>
              <span className="absolute inset-x-5 bottom-4">
                <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5B45B]">
                  Kadamba Dynasty · c. 450 CE
                </span>
                <span className="mt-1 block font-kannada text-lg font-bold text-[#FFF9ED]">
                  ಹಲ್ಮಿಡಿ ಶಾಸನ
                </span>
              </span>
            </span>
            <span
              aria-hidden="true"
              className="absolute -right-3 top-1/4 h-16 w-2 rounded-full bg-gradient-to-b from-[#F1D18A] via-[#A8783D] to-[#5E3B25] shadow-lg"
              style={{ transform: 'translateZ(16px)' }}
            />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Halmidi Sandstone Inscription Monument"
      className="absolute inset-0 z-[1]"
    />
  );
}
