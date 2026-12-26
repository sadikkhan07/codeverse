// ============================================================================
// CollisionExperience — Cinematic Two-Planet Collision & New World Reveal
//
// Scroll-driven via GSAP + ScrollTrigger (scrubbed, reversible). The scene is
// a fixed background behind the whole landing page; all content is visible
// from the top and scrolls over the scene until the footer.
//   0–28%    Two Earths approach each other
//   28–48%   Collision: white-blue flash, shockwave, both planets break apart
//   48–62%   Short destruction burst; particles fill the viewport
//   62–75%   Particles move sideways / outward / away — gap opens
//   75–90%   New world revealed (silhouette → atmosphere → full surface)
//   90–100%  New world settles behind the ending content
//
// All particle motion, planet destruction and reveal lighting are driven by a
// single smoothed scroll progress uniform. Nothing autoplays on its own.
// ============================================================================

import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionValue, useSpring, useMotionValueEvent } from 'framer-motion';

import CodeBackground from './CodeBackground';
import {
  generateEarthTextures,
  generateNewWorldTextures,
  createNebulaTexture,
  createGlowTexture,
  disposeTextureSet,
  mulberry32,
  frac,
} from './textures';
import {
  atmosphereVertex,
  atmosphereFragment,
  pointsVertex,
  pointsFragment,
  cloudVertex,
  cloudFragment,
  shardVertex,
  shardFragment,
  shockVertex,
  shockFragment,
  starVertex,
  starFragment,
  ringVertex,
  ringFragment,
} from './shaders';

gsap.registerPlugin(ScrollTrigger);

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const FOV = 45;
const CAM_Z = 13.5;
const TAN_HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const SUN_DIR = new THREE.Vector3(-0.62, 0.42, 0.66).normalize();

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const range = (p, a, b) => clamp01((p - a) / (b - a));
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const smoother = (t) => {
  t = clamp01(t);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

// ---------------------------------------------------------------------------
// Palettes (converted to linear working space by THREE.Color)
// ---------------------------------------------------------------------------

const makePalette = (list) => list.map(([hex, weight]) => ({ color: new THREE.Color(hex), weight }));

const DUST_PALETTE = makePalette([
  ['#78c4ff', 30],
  ['#d6ecff', 20],
  ['#ffffff', 12],
  ['#5fdfff', 12],
  ['#6fe0cf', 8],
  ['#ffb877', 10],
  ['#f6dac0', 8],
]);

const EMBER_PALETTE = makePalette([
  ['#ffffff', 24],
  ['#ffe0b8', 20],
  ['#ffb36b', 20],
  ['#feaf76', 14],
  ['#9fd4ff', 14],
  ['#ffd28a', 8],
]);

const CLOUD_PALETTE = makePalette([
  ['#2a5a85', 30],
  ['#2b6d72', 24],
  ['#3a3f78', 20],
  ['#4d5a7d', 14],
  ['#7a4e38', 12],
]);

const SHARD_A_PALETTE = makePalette([
  ['#4f9fbd', 22],
  ['#2e6a80', 20],
  ['#8ec4d6', 14],
  ['#c9e4ee', 8],
  ['#1c4252', 20],
  ['#5d7f8c', 16],
]);

const SHARD_B_PALETTE = makePalette([
  ['#d98c55', 22],
  ['#b5653a', 20],
  ['#e6b58d', 14],
  ['#7a432c', 20],
  ['#f3d1ad', 8],
  ['#9c5c3f', 16],
]);

const RING_DUST_PALETTE = makePalette([
  ['#ffd9a8', 34],
  ['#7ef0dc', 30],
  ['#ffffff', 20],
  ['#ffb877', 16],
]);

const STAR_PALETTE = makePalette([
  ['#ffffff', 46],
  ['#cfe4ff', 24],
  ['#9fc4ff', 14],
  ['#ffe7c4', 16],
]);

function pickColor(palette, rnd) {
  let total = 0;
  for (let i = 0; i < palette.length; i++) total += palette[i].weight;
  let r = rnd() * total;
  for (let i = 0; i < palette.length; i++) {
    r -= palette[i].weight;
    if (r <= 0) return palette[i].color;
  }
  return palette[palette.length - 1].color;
}

// ---------------------------------------------------------------------------
// Timeline stages & responsive layout
// ---------------------------------------------------------------------------

// Remap raw scroll progress to the cinematic timeline. Earlier stages get more
// scroll room: the approach and the collision are longer, the destruction and
// particle-cloud phases are shorter.
const TIMELINE_MAP = [
  [0.0, 0.0],
  [0.28, 0.15], // approach
  [0.48, 0.28], // collision / impact / break
  [0.62, 0.58], // destruction burst + full obstruction (compressed)
  [0.75, 0.77], // clear gap
  [1.0, 1.0], // new world + settle
];
function warpProgress(p) {
  p = clamp01(p);
  for (let i = 1; i < TIMELINE_MAP.length; i++) {
    const [p0, q0] = TIMELINE_MAP[i - 1];
    const [p1, q1] = TIMELINE_MAP[i];
    if (p <= p1) {
      const t = clamp01((p - p0) / Math.max(p1 - p0, 1e-5));
      return q0 + (q1 - q0) * t;
    }
  }
  return 1;
}

function computeStages(p) {
  const approachT = range(p, 0, 0.15);
  const approachEase = Math.pow(approachT, 1.75);
  const impactT = smoothstep(0.15, 0.225, p);
  const breakAmt = smoother(range(p, 0.15, 0.262));
  const flashRise = smoother(range(p, 0.146, 0.176));
  const flashFall = 1 - smoother(range(p, 0.182, 0.228));
  const flash = clamp01(flashRise * flashFall);
  const burst = range(p, 0.15, 0.43);
  const cloud = range(p, 0.405, 0.585);
  const clear = range(p, 0.58, 0.77);
  const revealT = range(p, 0.75, 0.9);
  const uiT = range(p, 0.895, 0.998);
  const shock = range(p, 0.15, 0.4);
  const preShake = smoother(range(p, 0.1, 0.15));
  const postShake = 1 - smoother(range(p, 0.155, 0.3));
  const shake = p < 0.15 ? preShake * 0.5 : postShake;
  const shardHeat = clamp01(range(p, 0.15, 0.17)) * (1 - smoother(range(p, 0.24, 0.46)));
  return {
    p,
    approachT,
    approachEase,
    impactT,
    breakAmt,
    flash,
    burst,
    cloud,
    clear,
    revealT,
    uiT,
    shock,
    shake,
    shardHeat,
  };
}

function computeLayout(width, height) {
  const aspect = Math.max(width / Math.max(height, 1), 0.3);
  const halfH = TAN_HALF * CAM_Z;
  const halfW = halfH * aspect;
  const earthRadius = Math.min(halfH * 0.5, halfW * 0.43);
  const startX = Math.max(earthRadius * 1.35, halfW - earthRadius * 1.55);
  const touchX = earthRadius * 0.985;
  const compressX = earthRadius * 0.56;
  const newRadius = Math.min(halfH * 0.64, halfW * 0.56);
  const burstRadius = Math.max(halfW * 0.9, 7.5);
  const clearSpread = Math.max(halfW * 0.85, 5.5);
  return {
    aspect,
    halfH,
    halfW,
    earthRadius,
    startX,
    touchX,
    compressX,
    newRadius,
    burstRadius,
    clearSpread,
  };
}

function detectCapabilities() {
  const hasWindow = typeof window !== 'undefined';
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const width = hasWindow ? window.innerWidth : 1280;
  const ua = nav.userAgent || '';
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || width < 768;
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory || (isMobile ? 4 : 8);
  const lowPower = isMobile || cores <= 4 || memory <= 4;
  return {
    isMobile,
    lowPower,
    texW: isMobile ? 512 : 768,
    texH: isMobile ? 256 : 384,
    dust: lowPower ? 3400 : 7000,
    embers: lowPower ? 650 : 1200,
    clouds: lowPower ? 24 : 44,
    shards: lowPower ? 220 : 420,
    stars: lowPower ? 900 : 1800,
    ringDust: lowPower ? 300 : 600,
  };
}

function useWindowSize() {
  const [size, setSize] = useState(() => {
    if (typeof window === 'undefined') return { width: 1280, height: 800 };
    return { width: window.innerWidth, height: window.innerHeight };
  });
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setSize({ width: window.innerWidth, height: window.innerHeight });
      });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);
  return size;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else if (mq.removeListener) mq.removeListener(onChange);
    };
  }, []);
  return reduced;
}

// ---------------------------------------------------------------------------
// Shader patch: planet surface / cloud layer breaking into cells
// ---------------------------------------------------------------------------

function applyBreakShader(material, { sharedBreak, seed, hotColor, isCloud = false }) {
  const uniforms = {
    uBreak: sharedBreak,
    uSeed: { value: seed },
    uHotColor: { value: hotColor },
  };
  material.userData.breakUniforms = uniforms;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBreak = uniforms.uBreak;
    shader.uniforms.uSeed = uniforms.uSeed;
    shader.uniforms.uHotColor = uniforms.uHotColor;

    const commonGLSL = `
      varying vec3 vLocalDir;
      varying float vBreak;
      uniform float uBreak;
      uniform float uSeed;
      float cvHash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      float cvNoise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = cvHash31(i);
        float n100 = cvHash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = cvHash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = cvHash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = cvHash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = cvHash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = cvHash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = cvHash31(i + vec3(1.0, 1.0, 1.0));
        float x00 = mix(n000, n100, f.x);
        float x10 = mix(n010, n110, f.x);
        float x01 = mix(n001, n101, f.x);
        float x11 = mix(n011, n111, f.x);
        float y0 = mix(x00, x10, f.y);
        float y1 = mix(x01, x11, f.y);
        return mix(y0, y1, f.z);
      }
    `;

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${commonGLSL}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vLocalDir = normalize(position);
        vBreak = uBreak;
        float cvWob = sin(vLocalDir.y * 17.0 + uSeed * 5.0) * sin(vLocalDir.z * 13.0 + uSeed * 3.1) * sin(vLocalDir.x * 11.0 + uSeed * 7.3);
        transformed += vLocalDir * (uBreak * (0.04 + 0.14 * uBreak) + uBreak * cvWob * 0.06);
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${commonGLSL}\nuniform vec3 uHotColor;`)
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if (vBreak > 0.0005) {
          float cvN = cvNoise3(vLocalDir * 4.2 + vec3(uSeed)) * 0.72
            + cvHash31(floor(vLocalDir * 26.0) + vec3(uSeed)) * 0.28;
          if (cvN < vBreak * 1.14 - 0.08) discard;
        }
        `
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        if (vBreak > 0.0005) {
          float cvGlow = cvNoise3(vLocalDir * 3.0 + vec3(uSeed * 2.0));
          totalEmissiveRadiance += uHotColor * (0.15 + cvGlow * 1.6) * vBreak * 1.3;
        }
        `
      );
  };

  material.customProgramCacheKey = () =>
    `cv-break-${isCloud ? 'cloud' : 'surface'}-${seed.toFixed(2)}`;
}

// ---------------------------------------------------------------------------
// Scene driver — smooths scroll progress, updates uniforms / camera / DOM
// ---------------------------------------------------------------------------

function SceneDriver({
  shared,
  targetRef,
  smoothedRef,
  stagesRef,
  layout,
  reducedMotion,
  lights,
  flashRef,
  vignetteRef,
  overlayRef,
  navRef,
  revealElsRef,
  pageRef,
  shadeRef,
  shadeElRef,
}) {
  const { gl, size, viewport, camera, setDpr } = useThree();
  const domCache = useRef({ flash: -1, vignette: -1, pe: '', nav: -1, shade: -1 });
  const perfRef = useRef({ time: 0, frames: 0, warm: 0, drops: 0 });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = targetRef.current;
    let cur = smoothedRef.current;

    // Framer Motion's spring already smooths the scroll progress; keep only a
    // light extra damping here so the scene stays responsive.
    cur = THREE.MathUtils.damp(cur, target, 20, dt);
    if (Math.abs(cur - target) < 0.0003) cur = target;
    smoothedRef.current = cur;

    const time = reducedMotion ? 0 : state.clock.elapsedTime;
    const q = warpProgress(cur);
    const st = computeStages(q);
    // Reduced motion: keep the scroll story, but turn off the white flash.
    if (reducedMotion) st.flash = 0;
    stagesRef.current = st;

    // ---- shared uniforms ----
    shared.uProgress.value = q;
    shared.uTime.value = time;
    shared.uDpr.value = viewport.dpr;
    shared.uPage.value = pageRef && pageRef.current ? pageRef.current : 0;
    shared.uAspect.value = layout.aspect;
    shared.uBurstRadius.value = layout.burstRadius;
    shared.uClearSpread.value = layout.clearSpread;
    shared.uSizeFactor.value = (size.height * viewport.dpr) / (2 * TAN_HALF);
    shared.uBreak.value = st.breakAmt;
    shared.uFlash.value = st.flash;
    shared.uShock.value = st.shock;
    shared.uHeat.value = st.shardHeat * 1.35;

    // ---- lights ----
    const revealS = smoother(st.revealT);
    const earthPhase = cur < 0.728;
    const sunIntensity = earthPhase ? 2.35 + 0.65 * st.approachEase : THREE.MathUtils.lerp(0.55, 2.55, revealS);
    const fillIntensity = earthPhase ? 0.62 + 0.22 * st.approachEase : THREE.MathUtils.lerp(0.2, 0.62, revealS);
    const ambientIntensity = earthPhase ? 0.44 : THREE.MathUtils.lerp(0.12, 0.36, revealS);
    if (lights.sun.current) lights.sun.current.intensity = sunIntensity;
    if (lights.fill.current) lights.fill.current.intensity = fillIntensity;
    if (lights.ambient.current) lights.ambient.current.intensity = ambientIntensity;
    if (lights.burst.current) lights.burst.current.intensity = st.flash * 38;

    // ---- exposure change ----
    gl.toneMappingExposure = 1.0 + st.flash * 1.9;

    // ---- camera shake + slow push-in while reading content ----
    if (reducedMotion) {
      camera.position.set(0, 0, CAM_Z);
      camera.lookAt(0, 0, 0);
    } else {
      const t = time;
      const sh = st.shake;
      const sx = (Math.sin(t * 53.0) * 0.6 + Math.sin(t * 97.0 + 1.7) * 0.4) * 0.14 * sh;
      const sy = (Math.sin(t * 47.0 + 0.8) * 0.6 + Math.sin(t * 89.0 + 2.1) * 0.4) * 0.11 * sh;
      const sz = Math.sin(t * 61.0) * 0.06 * sh;
      const page = pageRef && pageRef.current ? pageRef.current : 0;
      const push = smoother(range(q, 0.9, 1)) * page * 0.9;
      camera.position.set(sx, sy, CAM_Z + sz - push);
      camera.lookAt(0, 0, 0);
      camera.rotateZ(Math.sin(t * 43.0) * 0.006 * sh);
    }

    // ---- adaptive quality: lower render resolution if the frame rate drops ----
    const perf = perfRef.current;
    perf.warm += delta;
    if (perf.warm > 3.5) {
      perf.time += delta;
      perf.frames += 1;
      if (perf.time >= 0.8) {
        const fps = perf.frames / perf.time;
        perf.time = 0;
        perf.frames = 0;
        if (fps < 45 && perf.drops < 4 && viewport.dpr > 0.72) {
          perf.drops += 1;
          setDpr(Math.max(0.7, viewport.dpr - 0.2));
        }
      }
    }

    // ---- DOM: darken backdrop behind page content for readability ----
    const shadeEl = shadeElRef && shadeElRef.current;
    if (shadeEl) {
      const s = clamp01(shadeRef && shadeRef.current ? shadeRef.current : 0);
      if (Math.abs(s - domCache.current.shade) > 0.002) {
        shadeEl.style.opacity = s.toFixed(3);
        domCache.current.shade = s;
      }
    }

    // ---- DOM: flash overlay ----
    const flashEl = flashRef && flashRef.current;
    if (flashEl) {
      const fv = Math.pow(st.flash, 0.8);
      if (Math.abs(fv - domCache.current.flash) > 0.002) {
        flashEl.style.opacity = fv.toFixed(3);
        domCache.current.flash = fv;
      }
    }

    // ---- DOM: reveal vignette behind the hero text ----
    const vigEl = vignetteRef && vignetteRef.current;
    if (vigEl) {
      const v = 1;
      if (Math.abs(v - domCache.current.vignette) > 0.002) {
        vigEl.style.opacity = v.toFixed(3);
        domCache.current.vignette = v;
      }
    }

    // ---- DOM: hero content stagger ----
    const els = revealElsRef && revealElsRef.current;
    if (els && els.length) {
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        // Content is visible from the start; no scroll-gated hero reveal.
        const local = 1;
        if (Math.abs(local - (el._cvT === undefined ? -1 : el._cvT)) > 0.002) {
          el._cvT = local;
          el.style.opacity = '1';
          el.style.transform = 'none';
          el.style.filter = 'none';
        }
      }
    }

    // ---- DOM: overlay pointer events ----
    const overlayEl = overlayRef && overlayRef.current;
    if (overlayEl) {
      const pe = 'auto';
      if (pe !== domCache.current.pe) {
        overlayEl.style.pointerEvents = pe;
        domCache.current.pe = pe;
      }
    }

    // ---- DOM: site navigation fade-in ----
    const navEl = navRef && navRef.current;
    if (navEl) {
      const navT = 1;
      if (Math.abs(navT - domCache.current.nav) > 0.001) {
        navEl.style.opacity = navT.toFixed(3);
        navEl.style.pointerEvents = navT > 0.6 ? 'auto' : 'none';
        domCache.current.nav = navT;
      }
    }
  });

  return null;
}

// ---------------------------------------------------------------------------
// Starfield + deep-space backdrop
// ---------------------------------------------------------------------------

function Starfield({ shared, nebulaTexture, count, reducedMotion }) {
  const { scene } = useThree();
  const groupRef = useRef();

  useEffect(() => {
    const prevBackground = scene.background;
    const prevIntensity = scene.backgroundIntensity;
    scene.background = nebulaTexture;
    scene.backgroundIntensity = 0.9;
    return () => {
      scene.background = prevBackground;
      scene.backgroundIntensity = prevIntensity;
    };
  }, [scene, nebulaTexture]);

  const { geometry, material } = useMemo(() => {
    const rnd = mulberry32(1234);
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Uniform direction on a shell around the scene
      const z = rnd() * 2 - 1;
      const phi = rnd() * Math.PI * 2;
      const rr = Math.sqrt(Math.max(0, 1 - z * z));
      const radius = 60 + rnd() * 110;
      pos[i * 3] = rr * Math.cos(phi) * radius;
      pos[i * 3 + 1] = z * radius;
      pos[i * 3 + 2] = rr * Math.sin(phi) * radius;
      const big = rnd() < 0.06;
      sizes[i] = big ? 2.2 + rnd() * 2.0 : 0.8 + rnd() * 1.4;
      phases[i] = rnd();
      const c = pickColor(STAR_PALETTE, rnd);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: shared.uTime,
        uOpacity: { value: 0.85 },
        uDpr: shared.uDpr,
      },
      vertexShader: starVertex,
      fragmentShader: starFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [count, shared]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(() => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y = shared.uTime.value * 0.004;
      groupRef.current.rotation.x = shared.uTime.value * 0.0015;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} renderOrder={-5} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Earth-like planet (surface, clouds, atmosphere) with shader break-up
// ---------------------------------------------------------------------------

function EarthPlanet({ side, shared, layout, textures, stagesRef }) {
  const groupRef = useRef();
  const surfaceRef = useRef();
  const cloudsRef = useRef();

  const geometry = useMemo(() => new THREE.SphereGeometry(1, 96, 96), []);

  const { surfaceMat, cloudMat, haloMat, rimMat } = useMemo(() => {
    const isA = side === 'A';
    const hot = new THREE.Color(isA ? '#bfe6ff' : '#ffd0a0');
    const seed = isA ? 17.3 : 41.7;

    const surf = new THREE.MeshStandardMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: 0.035,
      roughnessMap: textures.roughnessMap,
      roughness: 1.0,
      metalness: 0.02,
      color: 0xffffff,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.map,
      emissiveIntensity: 0.18,
    });
    applyBreakShader(surf, {
      sharedBreak: shared.uBreak,
      seed,
      hotColor: hot,
      isCloud: false,
    });

    const cloud = new THREE.MeshStandardMaterial({
      color: 0xeaf6ff,
      alphaMap: textures.cloudMap,
      transparent: true,
      opacity: 0.85,
      roughness: 1.0,
      metalness: 0.0,
      depthWrite: false,
      emissive: new THREE.Color(0x9fd8ff),
      emissiveIntensity: 0.16,
    });
    applyBreakShader(cloud, {
      sharedBreak: shared.uBreak,
      seed: seed + 0.37,
      hotColor: hot,
      isCloud: true,
    });

    const halo = new THREE.ShaderMaterial({
      uniforms: {
        uColorCore: { value: new THREE.Color(isA ? '#cdeeff' : '#ffe7c4') },
        uColorEdge: { value: new THREE.Color(isA ? '#2f7fe0' : '#ff8f4d') },
        uSunDir: shared.uSunDir,
        uIntensity: { value: 1 },
        uPower: { value: 2.8 },
      },
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });

    const rim = new THREE.ShaderMaterial({
      uniforms: {
        uColorCore: { value: new THREE.Color(isA ? '#e2f4ff' : '#fff1dc') },
        uColorEdge: { value: new THREE.Color(isA ? '#3d8fe6' : '#ff9a5a') },
        uSunDir: shared.uSunDir,
        uIntensity: { value: 0.32 },
        uPower: { value: 4.2 },
      },
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
    });

    return { surfaceMat: surf, cloudMat: cloud, haloMat: halo, rimMat: rim };
  }, [side, shared, textures]);

  useEffect(
    () => () => {
      geometry.dispose();
      surfaceMat.dispose();
      cloudMat.dispose();
      haloMat.dispose();
      rimMat.dispose();
    },
    [geometry, surfaceMat, cloudMat, haloMat, rimMat]
  );

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const st = stagesRef.current;
    const p = st.p;
    const visible = p < 0.266;
    group.visible = visible;
    if (!visible) return;

    const isA = side === 'A';
    const sign = isA ? -1 : 1;
    const radius = layout.earthRadius;

    let x;
    let compress = 0;
    if (p < 0.15) {
      x = sign * THREE.MathUtils.lerp(layout.startX, layout.touchX, st.approachEase);
      group.rotation.z = sign * 0.06 * st.approachEase;
    } else {
      compress = smoothstep(0.15, 0.225, p);
      x = sign * THREE.MathUtils.lerp(layout.touchX, layout.compressX, compress);
      group.rotation.z = sign * (0.06 + 0.18 * compress);
    }

    group.position.set(x, 0, 0);
    const approachScale = 0.94 + 0.06 * st.approachEase;
    const crush = 1 - 0.26 * smoothstep(0.15, 0.26, p);
    group.scale.setScalar(radius * approachScale * crush);

    const time = shared.uTime.value;
    const spin = isA ? 1 : -1;
    const baseRot = isA ? 0.4 : 2.1;
    surfaceRef.current.rotation.y = baseRot + spin * (p * 2.4 + time * 0.035);
    cloudsRef.current.rotation.y = baseRot + spin * (p * 2.8 + time * 0.05);

    // Strong glowing aura from the start, boosted while the planet breaks
    const baseGlow = 0.85 + 0.55 * st.approachEase;
    const auraFade = 1 - smoothstep(0.55, 0.98, st.breakAmt);
    haloMat.uniforms.uIntensity.value = (baseGlow * 1.35 + st.breakAmt * 1.6) * auraFade;
    rimMat.uniforms.uIntensity.value = (baseGlow * 0.9 + st.breakAmt * 1.15) * auraFade;
    surfaceMat.emissiveIntensity = 0.18 + 0.2 * st.approachEase + st.breakAmt * 0.95;
    cloudMat.opacity = 0.85 + 0.15 * st.breakAmt;
    cloudMat.emissiveIntensity = 0.16 + 0.5 * st.breakAmt;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry} material={surfaceMat} ref={surfaceRef} />
      <mesh
        geometry={geometry}
        material={cloudMat}
        ref={cloudsRef}
        scale={1.012}
        renderOrder={1}
      />
      <mesh geometry={geometry} material={haloMat} scale={1.075} renderOrder={2} />
      <mesh geometry={geometry} material={rimMat} scale={1.012} renderOrder={3} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Breaking fragments (instanced, GPU-driven)
// ---------------------------------------------------------------------------

function Shards({ shared, layout, count, stagesRef }) {
  const meshRef = useRef();

  const { geometry, material } = useMemo(() => {
    const rnd = mulberry32(555);
    const dir = new Float32Array(count * 3);
    const params = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    const sides = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const z = rnd() * 2 - 1;
      const phi = rnd() * Math.PI * 2;
      const rr = Math.sqrt(Math.max(0, 1 - z * z));
      dir[i * 3] = rr * Math.cos(phi);
      dir[i * 3 + 1] = z;
      dir[i * 3 + 2] = rr * Math.sin(phi);

      const side = i % 2;
      sides[i] = side;
      const big = rnd() < 0.16;
      params[i * 4] = 0.3 + rnd() * 1.0;
      params[i * 4 + 1] = big ? 0.045 + rnd() * 0.04 : 0.01 + rnd() * 0.024;
      params[i * 4 + 2] = rnd() * 2 - 1;
      params[i * 4 + 3] = rnd();

      const c = pickColor(side ? SHARD_B_PALETTE : SHARD_A_PALETTE, rnd);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const base = new THREE.DodecahedronGeometry(1, 0);
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', base.attributes.position.clone());
    geo.setAttribute('normal', base.attributes.normal.clone());
    geo.setAttribute('aDir', new THREE.InstancedBufferAttribute(dir, 3));
    geo.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    geo.setAttribute('aSide', new THREE.InstancedBufferAttribute(sides, 1));
    geo.instanceCount = count;
    base.dispose();

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uProgress: shared.uProgress,
        uPlanetRadius: { value: 2.8 },
        uCompressedX: { value: 1.5 },
        uBurstDistance: { value: 30 },
        uSunDir: shared.uSunDir,
        uHeat: shared.uHeat,
      },
      vertexShader: shardVertex,
      fragmentShader: shardFragment,
    });
    return { geometry: geo, material: mat };
  }, [count, shared]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const st = stagesRef.current;
    mesh.visible = st.p > 0.146 && st.p < 0.62;
    if (!mesh.visible) return;
    material.uniforms.uPlanetRadius.value = layout.earthRadius;
    material.uniforms.uCompressedX.value = layout.compressX;
    material.uniforms.uBurstDistance.value = layout.burstRadius * 1.45;
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} frustumCulled={false} />;
}

// ---------------------------------------------------------------------------
// GPU particle layer (dust / embers)
// ---------------------------------------------------------------------------

function ParticleLayer({ layer, count, shared, stagesRef, mobile = false }) {
  const pointsRef = useRef();

  const { geometry, material } = useMemo(() => {
    const isDust = layer === 'dust';
    const rnd = mulberry32(isDust ? 2025 : 4041);
    const cloud = new Float32Array(count * 3);
    const dir = new Float32Array(count * 3);
    const params = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);

    const R2X = 0.7548776662466927;
    const R2Y = 0.5698402909980532;
    const offX = rnd();
    const offY = rnd();
    const palette = isDust ? DUST_PALETTE : EMBER_PALETTE;

    for (let i = 0; i < count; i++) {
      // Cloud-wall UV (low-discrepancy for even screen coverage)
      const u = frac((i + 1) * R2X + offX);
      const v = frac((i + 1) * R2Y + offY);
      cloud[i * 3] = (u * 2 - 1) * 1.16;
      cloud[i * 3 + 1] = (v * 2 - 1) * 1.16;
      const zr = rnd();
      let z;
      if (isDust) {
        if (zr < 0.55) z = 6.5 + rnd() * 5.5;
        else if (zr < 0.85) z = 2.0 + rnd() * 4.5;
        else z = -4.0 + rnd() * 6.0;
      } else {
        if (zr < 0.5) z = 5.5 + rnd() * 5.0;
        else if (zr < 0.85) z = 1.0 + rnd() * 4.5;
        else z = -3.0 + rnd() * 4.0;
      }
      cloud[i * 3 + 2] = z;

      // Burst direction
      let dx;
      let dy;
      let dz;
      const cz = rnd() * 2 - 1;
      const phi = rnd() * Math.PI * 2;
      const rr = Math.sqrt(Math.max(0, 1 - cz * cz));
      dx = rr * Math.cos(phi);
      dy = rr * Math.sin(phi);
      dz = cz;
      if (rnd() < 0.35) dz = Math.abs(dz) * 0.85 + 0.15;
      const len = Math.hypot(dx, dy, dz) || 1;
      dir[i * 3] = dx / len;
      dir[i * 3 + 1] = dy / len;
      dir[i * 3 + 2] = dz / len;

      params[i * 4] = isDust ? 0.35 + rnd() * 1.05 : 0.25 + rnd() * 0.95;
      params[i * 4 + 1] = isDust ? 0.014 + rnd() * 0.032 : 0.05 + rnd() * 0.11;
      params[i * 4 + 2] = rnd() * 2 - 1;
      params[i * 4 + 3] = rnd();

      const c = pickColor(palette, rnd);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(cloud, 3));
    geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
    geo.setAttribute('aParams', new THREE.BufferAttribute(params, 4));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uProgress: shared.uProgress,
        uTime: shared.uTime,
        uCamZ: shared.uCamZ,
        uTanHalf: shared.uTanHalf,
        uAspect: shared.uAspect,
        uSizeFactor: shared.uSizeFactor,
        uBurstRadius: shared.uBurstRadius,
        uClearSpread: shared.uClearSpread,
        uLayerAlpha: { value: (isDust ? 0.86 : 1.0) * (mobile ? 0.78 : 1) },
        uLayerOpacity: { value: (isDust ? 0.9 : 1.0) * (mobile ? 0.88 : 1) },
      },
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [count, layer, shared, mobile]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(() => {
    const pts = pointsRef.current;
    if (!pts) return;
    const st = stagesRef.current;
    pts.visible = st.p > 0.145;
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={layer === 'dust' ? 6 : 7}
    />
  );
}

// ---------------------------------------------------------------------------
// Nebula cloud billboards — dense cosmic cloud that blocks the viewport
// ---------------------------------------------------------------------------

function CloudQuads({ count, shared, stagesRef }) {
  const meshRef = useRef();

  const { geometry, material } = useMemo(() => {
    const rnd = mulberry32(8088);
    const cloud = new Float32Array(count * 3);
    const params = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    const R2X = 0.7548776662466927;
    const R2Y = 0.5698402909980532;
    const offX = rnd();
    const offY = rnd();

    for (let i = 0; i < count; i++) {
      const isVeil = i < Math.ceil(count * 0.6);
      const u = frac((i + 1) * R2X + offX);
      const v = frac((i + 1) * R2Y + offY);
      const uvScale = isVeil ? 1.12 : 1.24;
      cloud[i * 3] = (u * 2 - 1) * uvScale;
      cloud[i * 3 + 1] = (v * 2 - 1) * uvScale;
      cloud[i * 3 + 2] = isVeil ? 7.4 + rnd() * 4.0 : 2.2 + rnd() * 9.0;

      params[i * 4] = 0.45 + rnd() * 0.9;
      params[i * 4 + 1] = isVeil ? 0.95 + rnd() * 0.9 : 0.45 + rnd() * 0.5;
      params[i * 4 + 2] = rnd();
      params[i * 4 + 3] = isVeil ? 0.6 + rnd() * 0.4 : 0.45 + rnd() * 0.5;

      const c = pickColor(CLOUD_PALETTE, rnd);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const plane = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.setIndex(plane.index.clone());
    geo.setAttribute('position', plane.attributes.position.clone());
    geo.setAttribute('uv', plane.attributes.uv.clone());
    plane.dispose();
    geo.setAttribute('aCloud', new THREE.InstancedBufferAttribute(cloud, 3));
    geo.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    geo.instanceCount = count;

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uProgress: shared.uProgress,
        uTime: shared.uTime,
        uCamZ: shared.uCamZ,
        uTanHalf: shared.uTanHalf,
        uAspect: shared.uAspect,
        uClearSpread: shared.uClearSpread,
      },
      vertexShader: cloudVertex,
      fragmentShader: cloudFragment,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });
    return { geometry: geo, material: mat };
  }, [count, shared]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const st = stagesRef.current;
    mesh.visible = st.p > 0.3;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={5}
    />
  );
}

// ---------------------------------------------------------------------------
// New world — the planet born from the collision
// ---------------------------------------------------------------------------

function NewWorld({ shared, layout, textures, count, stagesRef, pageRef }) {
  const groupRef = useRef();
  const surfaceRef = useRef();
  const cloudsRef = useRef();
  const ringTiltRef = useRef();
  const ringRef = useRef();

  const geometry = useMemo(() => new THREE.SphereGeometry(1, 96, 96), []);

  const assets = useMemo(() => {
    const surfaceMat = new THREE.MeshStandardMaterial({
      map: textures.map,
      bumpMap: textures.bumpMap,
      bumpScale: 0.045,
      roughnessMap: textures.roughnessMap,
      roughness: 1.0,
      metalness: 0.0,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: textures.emissiveMap,
      emissiveIntensity: 0.15,
    });

    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      alphaMap: textures.cloudMap,
      transparent: true,
      opacity: 0.12,
      roughness: 1.0,
      metalness: 0.0,
      depthWrite: false,
    });

    const haloMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorCore: { value: new THREE.Color('#d5fff4') },
        uColorEdge: { value: new THREE.Color('#ffb36b') },
        uSunDir: shared.uSunDir,
        uIntensity: { value: 0.22 },
        uPower: { value: 3.4 },
      },
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });

    const rimMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorCore: { value: new THREE.Color('#e5fff9') },
        uColorEdge: { value: new THREE.Color('#ffbe80') },
        uSunDir: shared.uSunDir,
        uIntensity: { value: 0.12 },
        uPower: { value: 4.0 },
      },
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
    });

    const ringGeo = new THREE.RingGeometry(1.38, 2.12, 160, 1);
    const ringMat = new THREE.ShaderMaterial({
      uniforms: {
        uOpacity: { value: 0 },
        uTime: shared.uTime,
        uColorA: { value: new THREE.Color('#ffd9a8') },
        uColorB: { value: new THREE.Color('#6fe0cf') },
      },
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    // Orbital dust ring
    const rnd = mulberry32(991);
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = rnd() * Math.PI * 2;
      const r = 1.46 + Math.pow(rnd(), 0.7) * 0.7;
      pos[i * 3] = Math.cos(ang) * r;
      pos[i * 3 + 1] = Math.sin(ang) * r;
      pos[i * 3 + 2] = (rnd() - 0.5) * 0.03;
      sizes[i] = 0.8 + rnd() * 1.8;
      phases[i] = rnd();
      const c = pickColor(RING_DUST_PALETTE, rnd);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    dustGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: shared.uTime,
        uOpacity: { value: 0 },
        uDpr: shared.uDpr,
      },
      vertexShader: starVertex,
      fragmentShader: starFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { surfaceMat, cloudMat, haloMat, rimMat, ringGeo, ringMat, dustGeo, dustMat };
  }, [textures, shared, count]);

  useEffect(
    () => () => {
      geometry.dispose();
      assets.surfaceMat.dispose();
      assets.cloudMat.dispose();
      assets.haloMat.dispose();
      assets.rimMat.dispose();
      assets.ringGeo.dispose();
      assets.ringMat.dispose();
      assets.dustGeo.dispose();
      assets.dustMat.dispose();
    },
    [geometry, assets]
  );

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const st = stagesRef.current;
    const visible = st.p >= 0.73;
    group.visible = visible;
    if (!visible) return;

    const revealS = smoother(st.revealT);
    const scale = 0.86 + 0.14 * easeOutCubic(st.revealT);
    group.scale.setScalar(layout.newRadius * scale);
    group.position.set(0, 0, 0);

    const time = shared.uTime.value;
    const page = pageRef && pageRef.current ? pageRef.current : 0;
    const rot = time * 0.05 + st.p * 1.6 + page * 1.1;
    if (surfaceRef.current) surfaceRef.current.rotation.y = rot + 0.6;
    if (cloudsRef.current) cloudsRef.current.rotation.y = rot * 1.15 + 1.0;
    if (ringTiltRef.current) {
      ringTiltRef.current.rotation.z = 0.22 + time * 0.02 + st.p * 0.25 + page * 0.35;
    }
    if (ringRef.current) ringRef.current.rotation.z = time * 0.015 + page * 0.9;

    assets.surfaceMat.emissiveIntensity = 0.12 + 0.78 * revealS;
    assets.cloudMat.opacity = 0.12 + 0.72 * revealS;
    assets.haloMat.uniforms.uIntensity.value = 0.22 + 1.15 * revealS;
    assets.rimMat.uniforms.uIntensity.value = 0.12 + 0.8 * revealS;
    assets.ringMat.uniforms.uOpacity.value = revealS * 0.55;
    assets.dustMat.uniforms.uOpacity.value = revealS * 0.9;
  });

  return (
    <group ref={groupRef} rotation={[0.08, 0, 0.1]} visible={false}>
      <mesh geometry={geometry} material={assets.surfaceMat} ref={surfaceRef} />
      <mesh
        geometry={geometry}
        material={assets.cloudMat}
        ref={cloudsRef}
        scale={1.012}
        renderOrder={1}
      />
      <mesh geometry={geometry} material={assets.haloMat} scale={1.09} renderOrder={2} />
      <mesh geometry={geometry} material={assets.rimMat} scale={1.014} renderOrder={3} />

      <group ref={ringTiltRef} rotation={[Math.PI / 2 - 0.38, 0, 0.22]}>
        <mesh
          ref={ringRef}
          geometry={assets.ringGeo}
          material={assets.ringMat}
          renderOrder={4}
        />
        <points
          geometry={assets.dustGeo}
          material={assets.dustMat}
          frustumCulled={false}
          renderOrder={5}
        />
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Screen-space shockwave overlay
// ---------------------------------------------------------------------------

function ShockOverlay({ shared, stagesRef }) {
  const meshRef = useRef();
  const geometry = useMemo(() => new THREE.PlaneGeometry(2, 2), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uShock: shared.uShock,
          uFlash: shared.uFlash,
          uAspect: shared.uAspect,
        },
        vertexShader: shockVertex,
        fragmentShader: shockFragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [shared]
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const st = stagesRef.current;
    mesh.visible = st.p > 0.148 && st.p < 0.41;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={30}
    />
  );
}

// ---------------------------------------------------------------------------
// Soft energy glow that lingers through the explosion
// ---------------------------------------------------------------------------

function BurstGlow({ glowTexture, layout, stagesRef }) {
  const spriteRef = useRef();
  const material = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: new THREE.Color('#b9dcff'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        opacity: 0,
      }),
    [glowTexture]
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const sprite = spriteRef.current;
    if (!sprite) return;
    const st = stagesRef.current;
    const glowIn = smoother(range(st.p, 0.15, 0.2));
    const glowOut = 1 - smoother(range(st.p, 0.21, 0.47));
    const g = clamp01(glowIn * glowOut);
    sprite.visible = g > 0.002;
    if (!sprite.visible) return;
    const expand = smoother(range(st.p, 0.15, 0.47));
    const s = layout.earthRadius * (1.4 + 5.6 * expand);
    sprite.scale.set(s, s, 1);
    material.opacity = g * 0.95;
  });

  return <sprite ref={spriteRef} material={material} position={[0, 0, 1.5]} renderOrder={8} />;
}

// ---------------------------------------------------------------------------
// In-scene collision core flash
// ---------------------------------------------------------------------------

function FlashSprite({ glowTexture, shared, layout, stagesRef }) {
  const spriteRef = useRef();
  const material = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        opacity: 0,
      }),
    [glowTexture]
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const sprite = spriteRef.current;
    if (!sprite) return;
    const st = stagesRef.current;
    const visible = st.flash > 0.002;
    sprite.visible = visible;
    if (!visible) return;
    const f = st.flash;
    const s = layout.earthRadius * (0.8 + 7.0 * f);
    sprite.scale.set(s, s, 1);
    material.opacity = Math.pow(f, 0.75);
  });

  return <sprite ref={spriteRef} material={material} position={[0, 0, 2]} renderOrder={25} />;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const FLASH_BACKGROUND =
  'radial-gradient(circle at 50% 48%, rgba(255,255,255,1) 0%, rgba(226,244,255,0.98) 20%, rgba(128,196,255,0.86) 44%, rgba(58,110,220,0.52) 70%, rgba(16,34,86,0.34) 100%)';

export default function CollisionExperience({ children = null, hero = null, navRef = null } = {}) {
  const wrapperRef = useRef(null);
  const overlayRef = useRef(null);
  const flashRef = useRef(null);
  const vignetteRef = useRef(null);
  const shadeElRef = useRef(null);
  const revealElsRef = useRef([]);

  const pageRef = useRef(0);
  const shadeRef = useRef(0);

  const sunRef = useRef(null);
  const fillRef = useRef(null);
  const ambientRef = useRef(null);
  const burstRef = useRef(null);

  const [inView, setInView] = useState(true);

  const reducedMotion = useReducedMotion();
  const windowSize = useWindowSize();
  const caps = useMemo(() => detectCapabilities(), []);
  const layout = useMemo(
    () => computeLayout(windowSize.width, windowSize.height),
    [windowSize.width, windowSize.height]
  );

  const targetRef = useRef(0);
  const smoothedRef = useRef(0);
  const stagesRef = useRef(computeStages(0));

  // Framer Motion spring smooths scroll progress before it drives the scene.
  const progressMV = useMotionValue(0);
  const smoothProgress = useSpring(progressMV, {
    stiffness: 95,
    damping: 26,
    mass: 0.55,
    restDelta: 0.0004,
  });
  useMotionValueEvent(smoothProgress, 'change', (v) => {
    targetRef.current = v;
  });

  // Shared uniform objects (updated once per frame by SceneDriver)
  const shared = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uCamZ: { value: CAM_Z },
      uTanHalf: { value: TAN_HALF },
      uAspect: { value: 16 / 9 },
      uSizeFactor: { value: 1000 },
      uBurstRadius: { value: 18 },
      uClearSpread: { value: 12 },
      uBreak: { value: 0 },
      uFlash: { value: 0 },
      uShock: { value: 0 },
      uHeat: { value: 0 },
      uDpr: { value: 1 },
      uPage: { value: 0 },
      uSunDir: { value: SUN_DIR.clone() },
    }),
    []
  );

  // Procedural textures (generated once)
  const textures = useMemo(() => {
    const size = { width: caps.texW, height: caps.texH };
    return {
      earthA: generateEarthTextures({ ...size, variant: 'A', seed: 11 }),
      earthB: generateEarthTextures({ ...size, variant: 'B', seed: 19 }),
      newWorld: generateNewWorldTextures({ ...size, seed: 73 }),
      nebula: createNebulaTexture(),
      glow: createGlowTexture(),
    };
  }, [caps.texW, caps.texH]);

  useEffect(
    () => () => {
      disposeTextureSet(textures.earthA);
      disposeTextureSet(textures.earthB);
      disposeTextureSet(textures.newWorld);
      textures.nebula.dispose();
      textures.glow.dispose();
    },
    [textures]
  );

  // Always open the cinematic at its start, even after a reload with a
  // restored scroll position from the end of the sequence.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prev =
      'scrollRestoration' in window.history ? window.history.scrollRestoration : null;
    if (prev !== null) window.history.scrollRestoration = 'manual';
    if (window.scrollY !== 0) window.scrollTo(0, 0);
    return () => {
      if (prev !== null) window.history.scrollRestoration = prev;
    };
  }, []);

  // Track page progress and the content shade over the full document
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const vh = window.innerHeight || 1;
      const max = Math.max(
        document.documentElement.scrollHeight - vh,
        1
      );
      const y = window.scrollY || 0;
      pageRef.current = clamp01(y / max);
      // The backdrop darkens gradually as the content scrolls up over it.
      shadeRef.current = clamp01(y / (vh * 1.15));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // ScrollTrigger tracks the scroll position over the whole page; Framer
  // Motion's spring turns the raw progress into smooth cinematic motion.
  useEffect(() => {
    if (!wrapperRef.current) return undefined;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const setProgress = (value) => progressMV.set(clamp01(value));
    const st = ScrollTrigger.create({
      trigger: wrapperRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => setProgress(self.progress),
      onRefresh: (self) => setProgress(self.progress),
    });

    setProgress(st.progress);
    ScrollTrigger.refresh();
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      st.kill();
    };
  }, [progressMV]);

  // Pause rendering only when the whole landing wrapper is off-screen
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: '25% 0px 25% 0px', threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Collect hero reveal elements and keep them visible from the start
  useEffect(() => {
    const root = overlayRef.current;
    if (!root) return;
    const list = Array.from(root.querySelectorAll('[data-cv-reveal]'));
    list.forEach((el) => {
      el._cvT = 1;
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.filter = 'none';
    });
    revealElsRef.current = list;
    if (navRef && navRef.current) {
      navRef.current.style.opacity = '1';
      navRef.current.style.pointerEvents = 'auto';
    }
  }, [hero, navRef]);

  // If rendering pauses because the pinned section scrolled away, make sure the
  // final revealed state (hero, nav, overlays) is applied before stopping.
  useEffect(() => {
    if (inView) return;
    // Not intersecting means the pinned section has scrolled out of view below
    // the end of the timeline, so force the fully revealed state.
    smoothedRef.current = 1;
    if (flashRef.current) flashRef.current.style.opacity = '0';
    if (vignetteRef.current) vignetteRef.current.style.opacity = '1';
    if (overlayRef.current) overlayRef.current.style.pointerEvents = 'auto';
    if (navRef && navRef.current) {
      navRef.current.style.opacity = '1';
      navRef.current.style.pointerEvents = 'auto';
    }
    const list = revealElsRef.current;
    if (list && list.length) {
      list.forEach((el) => {
        el._cvT = 1;
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.filter = 'none';
      });
    }
  }, [inView, navRef]);

  const lights = { sun: sunRef, fill: fillRef, ambient: ambientRef, burst: burstRef };

  return (
    <div ref={wrapperRef} className="relative z-10">
      {/* Fixed full-page scene: stays behind all content down to the footer */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#03060d]">
        <Canvas
          dpr={Math.min(
            typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
            caps.isMobile ? 1.1 : 1.35
          )}
          frameloop={inView ? 'always' : 'never'}
          camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 400 }}
          gl={{
            antialias: false,
            alpha: false,
            powerPreference: 'high-performance',
            stencil: false,
          }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.0;
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
        >
          <SceneDriver
            shared={shared}
            targetRef={targetRef}
            smoothedRef={smoothedRef}
            stagesRef={stagesRef}
            layout={layout}
            reducedMotion={reducedMotion}
            lights={lights}
            flashRef={flashRef}
            vignetteRef={vignetteRef}
            overlayRef={overlayRef}
            navRef={navRef}
            revealElsRef={revealElsRef}
            pageRef={pageRef}
            shadeRef={shadeRef}
            shadeElRef={shadeElRef}
          />

          <ambientLight ref={ambientRef} intensity={0.35} />
          <directionalLight ref={sunRef} position={[-8, 5, 7]} intensity={2.2} color="#fff1de" />
          <directionalLight ref={fillRef} position={[7, -2, 6]} intensity={0.55} color="#7fb8d8" />
          <pointLight
            ref={burstRef}
            position={[0, 0, 3]}
            intensity={0}
            distance={60}
            decay={2}
            color="#d6ecff"
          />

          <Starfield
            shared={shared}
            nebulaTexture={textures.nebula}
            count={caps.stars}
            reducedMotion={reducedMotion}
          />

          <EarthPlanet
            side="A"
            shared={shared}
            layout={layout}
            textures={textures.earthA}
            stagesRef={stagesRef}
          />
          <EarthPlanet
            side="B"
            shared={shared}
            layout={layout}
            textures={textures.earthB}
            stagesRef={stagesRef}
          />

          <Shards shared={shared} layout={layout} count={caps.shards} stagesRef={stagesRef} />

          <ParticleLayer
            layer="dust"
            count={caps.dust}
            shared={shared}
            stagesRef={stagesRef}
            mobile={caps.isMobile}
          />
          <ParticleLayer
            layer="embers"
            count={caps.embers}
            shared={shared}
            stagesRef={stagesRef}
            mobile={caps.isMobile}
          />

          <CloudQuads count={caps.clouds} shared={shared} stagesRef={stagesRef} />

          <NewWorld
            shared={shared}
            layout={layout}
            textures={textures.newWorld}
            count={caps.ringDust}
            stagesRef={stagesRef}
            pageRef={pageRef}
          />

          <ShockOverlay shared={shared} stagesRef={stagesRef} />

          <BurstGlow
            glowTexture={textures.glow}
            layout={layout}
            stagesRef={stagesRef}
          />

          <FlashSprite
            glowTexture={textures.glow}
            shared={shared}
            layout={layout}
            stagesRef={stagesRef}
          />
        </Canvas>

        {/* Deep-space black gradient shade over the scene edges */}
        <div
          className="absolute inset-0 pointer-events-none z-[5]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(1,3,8,0.5) 0%, rgba(1,3,8,0) 20%, rgba(1,3,8,0) 68%, rgba(1,3,8,0.62) 100%), radial-gradient(ellipse at 50% 48%, rgba(1,3,8,0) 40%, rgba(1,3,8,0.3) 78%, rgba(1,3,8,0.68) 100%)',
          }}
        />

        {/* Cinematic vignette */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(2,6,14,0.55) 100%)',
          }}
        />

        {/* White-blue collision flash */}
        <div
          ref={flashRef}
          className="absolute inset-0 pointer-events-none z-30"
          style={{ opacity: 0, background: FLASH_BACKGROUND }}
        />

        {/* Readability vignette behind the hero text */}
        <div
          ref={vignetteRef}
          className="absolute inset-0 pointer-events-none z-[12]"
          style={{
            opacity: 1,
            background:
              'radial-gradient(ellipse at 50% 46%, rgba(4,8,16,0.5) 0%, rgba(4,8,16,0.26) 46%, rgba(4,8,16,0.03) 80%)',
          }}
        />

        {/* Darkening layer for readability once page content scrolls in */}
        <div
          ref={shadeElRef}
          className="absolute inset-0 pointer-events-none z-[11]"
          style={{
            opacity: 0,
            background:
              'linear-gradient(to bottom, rgba(3,6,13,0.62), rgba(3,6,13,0.52))',
          }}
        />

        {/* Live galaxy layer: roaming code tokens + tiny coding-logo planets */}
        <CodeBackground />
      </div>

      {/* Hero and site content are in normal flow from the top, over the
          fixed animated background */}
      {hero ? (
        <div ref={overlayRef} className="relative z-20">
          {hero}
        </div>
      ) : null}
      {children ? <div className="relative z-20">{children}</div> : null}
    </div>
  );
}
