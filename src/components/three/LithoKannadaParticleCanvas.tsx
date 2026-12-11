import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { buildKannadaMorphBuffers } from './kannadaParticleShapes';

export interface ParticleCanvasHandle {
  setIntroProgress: (v: number) => void;
  setMorphProgress: (v: number) => void;
  setCameraZ: (z: number) => void;
  setCloudPosition: (x: number, y: number, z: number) => void;
  setDustRotation: (rx: number, ry: number) => void;
}

interface LithoKannadaParticleCanvasProps {
  reducedMotion: boolean;
  onLoadProgress?: (pct: number) => void;
  onAssetsReady?: () => void;
}

const VERTEX_SHADER = `
attribute vec3 position2;
attribute vec3 position3;
attribute float scale;
attribute float opacity;

uniform float uProgress;
uniform float uIntro;
uniform float uTime;
uniform float uPointBoost;
uniform vec2 uCursor;

varying float vOpacity;
varying float vScale;
varying vec3 vPos;
varying vec3 vColor;
varying float vVawe;

void main() {
  float progress = clamp(uProgress, 0.0, 1.0) * 1.999;
  float f = fract(progress);

  vec3 posA = mix(position, position2, step(1.0, progress));
  vec3 posB = mix(position2, position3, step(1.0, progress));
  vec3 mixed = mix(posA, posB, smoothstep(0.01, 0.99, f));

  float vawe = sin(smoothstep(0.1, 0.95, f) * 3.14159265);
  vawe = vawe * vawe * vawe;

  vec3 pos = mixed * (1.0 + vawe * 3.5);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  world.xyz += normalize(normal) * vawe * 4.0 * scale;

  float sf = scale * 2.0 - 1.0;
  float off = scale * 10.0;
  float intensity = (0.05 + vawe * 0.18) * sf;
  world.x += sin(uTime * 0.8 + off) * intensity;
  world.y += cos(uTime * 0.8 + off) * intensity;

  vec2 diff = world.xy - uCursor;
  float near = 1.0 - smoothstep(0.0, 4.5, length(diff));
  world.xyz += normalize(vec3(diff, 1.0)) * near * (0.8 + vawe * 1.2);

  vPos = world.xyz;
  vScale = scale;
  vOpacity = opacity;
  vColor = color;
  vVawe = vawe;

  float baseSize = clamp(7.0 * scale, 2.5, 7.5);
  float shimmer = (sin(uTime * 5.0 + off) * 0.5 + 0.5) * 2.0 * sf;
  gl_PointSize = max(3.0, (1.6 * (baseSize + shimmer) + near * 14.0) * uPointBoost);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FRAGMENT_SHADER = `
uniform float uTime;
uniform float uIntro;
uniform float uOpacity;
uniform vec3 uColorA;
uniform vec3 uColorD;

varying float vOpacity;
varying float vScale;
varying vec3 vPos;
varying vec3 vColor;
varying float vVawe;

void main() {
  float dist = distance(gl_PointCoord, vec2(0.5));
  float strength = smoothstep(0.65, 0.85, 1.0 - 2.0 * dist);
  if (strength <= 0.01) discard;

  vec3 finalRgb = mix(uColorD, uColorA, vScale) * strength * 1.35;
  float alpha = vScale * uIntro * uOpacity * strength * 1.25;
  gl_FragColor = vec4(finalRgb, clamp(alpha, 0.05, 1.0));
}
`;

export const LithoKannadaParticleCanvas = forwardRef<
  ParticleCanvasHandle,
  LithoKannadaParticleCanvasProps
>(function LithoKannadaParticleCanvas(
  { reducedMotion, onLoadProgress, onAssetsReady },
  ref
) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const progressCbRef = useRef(onLoadProgress);
  const readyCbRef = useRef(onAssetsReady);
  progressCbRef.current = onLoadProgress;
  readyCbRef.current = onAssetsReady;

  const introTargetRef = useRef(1.0);
  const morphTargetRef = useRef(0);
  const camZTargetRef = useRef(reducedMotion ? 12.2 : 42);
  const cloudPosTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const dustRotTargetRef = useRef({ x: 0, y: 0 });
  const pointerNormRef = useRef(new THREE.Vector2(0, 0));

  useImperativeHandle(
    ref,
    () => ({
      setIntroProgress: (v: number) => {
        introTargetRef.current = Math.max(0.2, v);
      },
      setMorphProgress: (v: number) => {
        morphTargetRef.current = v;
      },
      setCameraZ: (z: number) => {
        camZTargetRef.current = z;
      },
      setCloudPosition: (x: number, y: number, z: number) => {
        cloudPosTargetRef.current.set(x, y, z);
      },
      setDustRotation: (rx: number, ry: number) => {
        dustRotTargetRef.current.x = rx;
        dustRotTargetRef.current.y = ry;
      },
    }),
    []
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      progressCbRef.current?.(100);
      readyCbRef.current?.();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setClearColor(0x120f0b, 1);
    renderer.setPixelRatio(dpr);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const width = window.innerWidth || 1440;
    const height = window.innerHeight || 900;
    const isMobileViewport = width <= 768;
    const particleCount = isMobileViewport ? 22000 : 60000;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 140);
    camera.position.set(0, 0, camZTargetRef.current);

    const sharedUniforms = {
      uOpacity: { value: 1.0 },
      uProgress: { value: 0 },
      uIntro: { value: 1.0 },
      uTime: { value: 0 },
      uPointBoost: { value: dpr },
      uCursor: { value: new THREE.Vector2(999, 999) },
      uColorA: { value: new THREE.Color(0xd9b892) }, // Sand
      uColorD: { value: new THREE.Color(0xc47a52) }, // Terracotta
    };

    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });

    // Immediate fallback particle geometry so particles are 100% visible on frame 1
    const initPos = new Float32Array(particleCount * 3);
    const initNormal = new Float32Array(particleCount * 3);
    const initScale = new Float32Array(particleCount);
    const initOpacity = new Float32Array(particleCount);
    const initColor = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const u = (Math.random() - 0.5) * 14;
      const v = (Math.random() - 0.5) * 14;
      const w = (Math.random() - 0.5) * 6;
      initPos[i * 3] = u;
      initPos[i * 3 + 1] = v;
      initPos[i * 3 + 2] = w;
      initNormal[i * 3] = Math.random() - 0.5;
      initNormal[i * 3 + 1] = Math.random() - 0.5;
      initNormal[i * 3 + 2] = Math.random() - 0.5;
      initScale[i] = Math.random() * 0.9 + 0.1;
      initOpacity[i] = 1;
      const pal = i % 2 === 0 ? [0xd9 / 255, 0xb8 / 255, 0x92 / 255] : [0xc4 / 255, 0x7a / 255, 0x52 / 255];
      initColor[i * 3] = pal[0];
      initColor[i * 3 + 1] = pal[1];
      initColor[i * 3 + 2] = pal[2];
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(initPos, 3));
    cloudGeo.setAttribute('position2', new THREE.BufferAttribute(new Float32Array(initPos), 3));
    cloudGeo.setAttribute('position3', new THREE.BufferAttribute(new Float32Array(initPos), 3));
    cloudGeo.setAttribute('normal', new THREE.BufferAttribute(initNormal, 3));
    cloudGeo.setAttribute('scale', new THREE.BufferAttribute(initScale, 1));
    cloudGeo.setAttribute('opacity', new THREE.BufferAttribute(initOpacity, 1));
    cloudGeo.setAttribute('color', new THREE.BufferAttribute(initColor, 3));

    const cloudPoints = new THREE.Points(cloudGeo, particleMaterial);
    cloudPoints.frustumCulled = false;
    scene.add(cloudPoints);

    // Raycast plane for pointer interaction
    const raycastPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    raycastPlane.position.z = 1;
    scene.add(raycastPlane);

    const updateSize = () => {
      const w = window.innerWidth || 1440;
      const h = window.innerHeight || 900;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    const onPointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerNormRef.current.x = (e.clientX / w) * 2 - 1;
      pointerNormRef.current.y = -(e.clientY / h) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Asynchronously load the 3 accurate shape buffers (Halmidi stone, Temple, Letter Ka)
    buildKannadaMorphBuffers(particleCount, (pct) => {
      progressCbRef.current?.(pct);
    }).then((buffers) => {
      if (disposed) return;
      cloudGeo.setAttribute('position', new THREE.BufferAttribute(buffers.position1, 3));
      cloudGeo.setAttribute('position2', new THREE.BufferAttribute(buffers.position2, 3));
      cloudGeo.setAttribute('position3', new THREE.BufferAttribute(buffers.position3, 3));
      cloudGeo.setAttribute('normal', new THREE.BufferAttribute(buffers.normal, 3));
      cloudGeo.setAttribute('scale', new THREE.BufferAttribute(buffers.scale, 1));
      cloudGeo.setAttribute('opacity', new THREE.BufferAttribute(buffers.opacity, 1));
      cloudGeo.setAttribute('color', new THREE.BufferAttribute(buffers.color, 3));
      cloudGeo.attributes.position.needsUpdate = true;
      cloudGeo.attributes.position2.needsUpdate = true;
      cloudGeo.attributes.position3.needsUpdate = true;
      cloudGeo.attributes.color.needsUpdate = true;
      readyCbRef.current?.();
    });

    let disposed = false;
    let rafId = 0;
    const raycaster = new THREE.Raycaster();
    const hitVec = new THREE.Vector3();
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      const elapsed = now * 0.001;

      sharedUniforms.uTime.value = elapsed;
      sharedUniforms.uIntro.value = Math.max(0.85, introTargetRef.current);
      sharedUniforms.uProgress.value = morphTargetRef.current;

      // Smooth camera parallax & zoom
      const targetCamX = pointerNormRef.current.x * 2.5;
      const targetCamY = pointerNormRef.current.y * 1.8;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, Math.min(1, dt * 4));
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, Math.min(1, dt * 4));
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZTargetRef.current, Math.min(1, dt * 3));
      camera.lookAt(0, 0, 0);

      // Cloud position & gentle rotation
      cloudPoints.position.copy(cloudPosTargetRef.current);
      cloudPoints.rotation.y = Math.sin(elapsed * 0.35) * 0.12;
      cloudPoints.rotation.z = Math.cos(elapsed * 0.3) * 0.08;

      // Raycast pointer onto z=1 plane for particle repulsion
      raycaster.setFromCamera(pointerNormRef.current, camera);
      const hits = raycaster.intersectObject(raycastPlane);
      if (hits.length > 0) {
        hitVec.copy(hits[0].point);
        sharedUniforms.uCursor.value.x = THREE.MathUtils.lerp(
          sharedUniforms.uCursor.value.x,
          hitVec.x,
          Math.min(1, dt * 6)
        );
        sharedUniforms.uCursor.value.y = THREE.MathUtils.lerp(
          sharedUniforms.uCursor.value.y,
          hitVec.y,
          Math.min(1, dt * 6)
        );
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
      cloudGeo.dispose();
      raycastPlane.geometry.dispose();
      (raycastPlane.material as THREE.Material).dispose();
      particleMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#120f0b]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 55% at 55% 42%, rgba(217,184,146,0.25), transparent 70%), radial-gradient(circle at 28% 72%, rgba(196,122,82,0.2), transparent 60%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[#120f0b]"
    />
  );
});
