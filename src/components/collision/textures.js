// ============================================================================
// textures.js — Procedural canvas textures for the CodeVerse collision scene.
// No external assets. All textures are generated once and disposed on unmount.
// ============================================================================
import * as THREE from 'three';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ss = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const hex = (h) => {
  const s = h.replace('#', '');
  return [
    parseInt(s.slice(0, 2), 16),
    parseInt(s.slice(2, 4), 16),
    parseInt(s.slice(4, 6), 16),
  ];
};

// Deterministic PRNG
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const frac = (x) => x - Math.floor(x);

// Fast 3D value noise + fbm (integer hash, no lookup table)
export function createNoise3D(seed = 1) {
  const s = (seed | 0) || 1;
  const hash = (x, y, z) => {
    let n =
      Math.imul(x, 374761393) +
      Math.imul(y, 668265263) +
      Math.imul(z, 1274126177) +
      Math.imul(s, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n = n ^ (n >>> 16);
    return (n >>> 0) / 4294967296;
  };
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const noise = (x, y, z) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fy = y - iy;
    const fz = z - iz;
    const u = fade(fx);
    const v = fade(fy);
    const w = fade(fz);
    const c000 = hash(ix, iy, iz);
    const c100 = hash(ix + 1, iy, iz);
    const c010 = hash(ix, iy + 1, iz);
    const c110 = hash(ix + 1, iy + 1, iz);
    const c001 = hash(ix, iy, iz + 1);
    const c101 = hash(ix + 1, iy, iz + 1);
    const c011 = hash(ix, iy + 1, iz + 1);
    const c111 = hash(ix + 1, iy + 1, iz + 1);
    const x00 = c000 + (c100 - c000) * u;
    const x10 = c010 + (c110 - c010) * u;
    const x01 = c001 + (c101 - c001) * u;
    const x11 = c011 + (c111 - c011) * u;
    const y0 = x00 + (x10 - x00) * v;
    const y1 = x01 + (x11 - x01) * v;
    return y0 + (y1 - y0) * w;
  };
  const fbm = (x, y, z, octaves = 4, lacunarity = 2.02, gain = 0.5) => {
    let amp = 0.5;
    let freq = 1;
    let sum = 0;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * noise(x * freq, y * freq, z * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / norm;
  };
  return { noise, fbm };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas, { srgb = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Earth-like planet textures (albedo / bump / roughness / clouds)
// ---------------------------------------------------------------------------

const EARTH_A = {
  oceanDeep: hex('#04182c'),
  oceanMid: hex('#083450'),
  oceanShallow: hex('#176078'),
  landLow: hex('#2c5e40'),
  landMid: hex('#536d3a'),
  landHigh: hex('#847552'),
  landPeak: hex('#c4beb0'),
  desert: hex('#a88a5c'),
  ice: hex('#eef5fb'),
  sea: 0.525,
  cloudThreshold: 0.515,
};

const EARTH_B = {
  oceanDeep: hex('#06141f'),
  oceanMid: hex('#0a2c3c'),
  oceanShallow: hex('#185862'),
  landLow: hex('#465a3c'),
  landMid: hex('#7a6a40'),
  landHigh: hex('#a06c42'),
  landPeak: hex('#ccb494'),
  desert: hex('#c08a56'),
  ice: hex('#f7ecdd'),
  sea: 0.53,
  cloudThreshold: 0.525,
};

export function generateEarthTextures({ width = 1024, height = 512, variant = 'A', seed = 7 } = {}) {
  const pal = variant === 'B' ? EARTH_B : EARTH_A;
  const { noise, fbm } = createNoise3D(seed);

  const albedoC = makeCanvas(width, height);
  const bumpC = makeCanvas(width, height);
  const roughC = makeCanvas(width, height);
  const cloudC = makeCanvas(width, height);
  const aCtx = albedoC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const cCtx = cloudC.getContext('2d');
  const aData = aCtx.createImageData(width, height);
  const bData = bCtx.createImageData(width, height);
  const rData = rCtx.createImageData(width, height);
  const cData = cCtx.createImageData(width, height);
  const ad = aData.data;
  const bd = bData.data;
  const rd = rData.data;
  const cd = cData.data;

  const so = variant === 'B' ? 31.7 : 3.1;

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const absLat = Math.abs(lat);
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const lon = u * Math.PI * 2;
      const px = Math.cos(lon) * cosLat;
      const py = sinLat;
      const pz = Math.sin(lon) * cosLat;

      // Domain warp + continental elevation
      const wx = noise(px * 2.1 + 5.2 + so, py * 2.1 + 1.3, pz * 2.1 + 9.2) - 0.5;
      const wy = noise(px * 2.1 + 8.4, py * 2.1 + 2.7 + so, pz * 2.1 + 3.1) - 0.5;
      const wz = noise(px * 2.1 + 1.6, py * 2.1 + 7.9, pz * 2.1 + 6.3 + so) - 0.5;
      const elev = fbm(
        px * 1.55 + wx * 1.15 + 3.7 + so,
        py * 1.55 + wy * 1.15 + 1.9,
        pz * 1.55 + wz * 1.15 + 4.4,
        3
      );
      const detail = fbm(px * 5.2 + 1.1, py * 5.2 + 2.2, pz * 5.2 + 3.3 + so, 1);
      const h = elev + (detail - 0.5) * 0.13;

      const landT = ss(pal.sea - 0.015, pal.sea + 0.028, h);
      const depthT = clamp01((pal.sea - h) / 0.17);
      const landH = clamp01((h - pal.sea) / 0.19);

      // Ocean
      let ocean = mix3(pal.oceanShallow, pal.oceanMid, ss(0.0, 0.45, depthT));
      ocean = mix3(ocean, pal.oceanDeep, ss(0.3, 1.0, depthT));
      const ov = 0.9 + 0.2 * detail;
      ocean = [ocean[0] * ov, ocean[1] * ov, ocean[2] * ov];

      // Land
      const moist = noise(px * 2.9 + 4.9 + so, py * 2.9 + 6.1, pz * 2.9 + 2.4);
      let land = mix3(pal.landLow, pal.landMid, ss(0.02, 0.32, landH));
      land = mix3(land, pal.landHigh, ss(0.32, 0.68, landH));
      land = mix3(land, pal.landPeak, ss(0.78, 0.98, landH));
      const desertBand = Math.exp(-Math.pow((absLat - 0.42) / 0.26, 2));
      const dry = ss(0.42, 0.62, moist) * (1 - ss(0.45, 0.8, landH)) * (0.35 + 0.65 * desertBand);
      land = mix3(land, pal.desert, clamp01(dry * 0.85));
      const lv = 0.88 + 0.24 * detail;
      land = [land[0] * lv, land[1] * lv, land[2] * lv];

      let col = mix3(ocean, land, landT);

      // Polar ice
      const polar = absLat / (Math.PI / 2);
      const iceNoise = noise(px * 4.2 + 2.2 + so, py * 4.2 + 5.1, pz * 4.2 + 1.7);
      const ice = ss(0.8, 0.885, polar + (iceNoise - 0.5) * 0.12);
      col = mix3(col, pal.ice, ice);

      // Clouds
      const cw = noise(px * 1.7 + 3.3 + so, py * 1.7 + 8.1, pz * 1.7 + 5.5) - 0.5;
      const c1 = fbm(px * 2.7 + cw * 1.1 + 6.0 + so, py * 2.7, pz * 2.7 + cw * 0.7, 3);
      const c2 = fbm(px * 7.8 + 2.4, py * 7.8 + so, pz * 7.8, 1);
      const cloudRaw = c1 * 0.74 + c2 * 0.26 + cw * 0.12;
      const cloud = clamp01(ss(pal.cloudThreshold + 0.02, pal.cloudThreshold + 0.13, cloudRaw) * 1.05);

      const bump = clamp01(
        (1 - landT) * 0.14 + landT * (0.28 + 0.68 * landH) + (detail - 0.5) * 0.1
      );
      const rough = clamp01(
        mix(0.22 + 0.16 * detail, 0.86 - 0.12 * landH, landT) * (1 - ice * 0.35)
      );

      const idx = (y * width + x) * 4;
      ad[idx] = col[0];
      ad[idx + 1] = col[1];
      ad[idx + 2] = col[2];
      ad[idx + 3] = 255;

      const bv = bump * 255;
      bd[idx] = bv;
      bd[idx + 1] = bv;
      bd[idx + 2] = bv;
      bd[idx + 3] = 255;

      const rv = rough * 255;
      rd[idx] = rv;
      rd[idx + 1] = rv;
      rd[idx + 2] = rv;
      rd[idx + 3] = 255;

      const cv = cloud * 255;
      cd[idx] = cv;
      cd[idx + 1] = cv;
      cd[idx + 2] = cv;
      cd[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aData, 0, 0);
  bCtx.putImageData(bData, 0, 0);
  rCtx.putImageData(rData, 0, 0);
  cCtx.putImageData(cData, 0, 0);

  return {
    map: toTexture(albedoC, { srgb: true }),
    bumpMap: toTexture(bumpC),
    roughnessMap: toTexture(roughC),
    cloudMap: toTexture(cloudC),
  };
}

// ---------------------------------------------------------------------------
// New world textures (albedo / bump / roughness / clouds / emissive veins)
// ---------------------------------------------------------------------------

const NEW_WORLD = {
  oceanDeep: hex('#03131c'),
  oceanMid: hex('#072b38'),
  oceanShallow: hex('#105661'),
  landLow: hex('#1b5a56'),
  landMid: hex('#3c7e68'),
  landHigh: hex('#9a6d49'),
  landPeak: hex('#d9a873'),
  desert: hex('#8f583c'),
  ice: hex('#d6f0e8'),
  glowTeal: hex('#7ef0dc'),
  glowWarm: hex('#ffc27e'),
  sea: 0.515,
  cloudThreshold: 0.505,
};

export function generateNewWorldTextures({ width = 1024, height = 512, seed = 73 } = {}) {
  const pal = NEW_WORLD;
  const { noise, fbm } = createNoise3D(seed);

  const albedoC = makeCanvas(width, height);
  const bumpC = makeCanvas(width, height);
  const roughC = makeCanvas(width, height);
  const cloudC = makeCanvas(width, height);
  const emissiveC = makeCanvas(width, height);
  const aCtx = albedoC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const cCtx = cloudC.getContext('2d');
  const eCtx = emissiveC.getContext('2d');
  const aData = aCtx.createImageData(width, height);
  const bData = bCtx.createImageData(width, height);
  const rData = rCtx.createImageData(width, height);
  const cData = cCtx.createImageData(width, height);
  const eData = eCtx.createImageData(width, height);
  const ad = aData.data;
  const bd = bData.data;
  const rd = rData.data;
  const cd = cData.data;
  const ed = eData.data;

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const absLat = Math.abs(lat);
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const lon = u * Math.PI * 2;
      const px = Math.cos(lon) * cosLat;
      const py = sinLat;
      const pz = Math.sin(lon) * cosLat;

      const wx = noise(px * 2.0 + 9.1, py * 2.0 + 4.4, pz * 2.0 + 2.7) - 0.5;
      const wy = noise(px * 2.0 + 1.8, py * 2.0 + 8.2, pz * 2.0 + 6.5) - 0.5;
      const wz = noise(px * 2.0 + 7.3, py * 2.0 + 2.1, pz * 2.0 + 5.4) - 0.5;
      const elev = fbm(px * 1.5 + wx * 1.2 + 6.2, py * 1.5 + wy * 1.2 + 3.4, pz * 1.5 + wz * 1.2 + 8.6, 3);
      const detail = fbm(px * 5.4 + 2.7, py * 5.4 + 6.1, pz * 5.4 + 1.3, 1);
      const h = elev + (detail - 0.5) * 0.14;

      const landT = ss(pal.sea - 0.014, pal.sea + 0.03, h);
      const depthT = clamp01((pal.sea - h) / 0.18);
      const landH = clamp01((h - pal.sea) / 0.2);

      let ocean = mix3(pal.oceanShallow, pal.oceanMid, ss(0.0, 0.45, depthT));
      ocean = mix3(ocean, pal.oceanDeep, ss(0.3, 1.0, depthT));
      const ov = 0.88 + 0.24 * detail;
      ocean = [ocean[0] * ov, ocean[1] * ov, ocean[2] * ov];

      const moist = noise(px * 3.0 + 6.3, py * 3.0 + 1.1, pz * 3.0 + 4.8);
      let land = mix3(pal.landLow, pal.landMid, ss(0.02, 0.34, landH));
      land = mix3(land, pal.landHigh, ss(0.34, 0.72, landH));
      land = mix3(land, pal.landPeak, ss(0.8, 0.98, landH));
      const dry = ss(0.45, 0.65, moist) * (1 - ss(0.4, 0.78, landH));
      land = mix3(land, pal.desert, clamp01(dry * 0.7));
      const lv = 0.88 + 0.24 * detail;
      land = [land[0] * lv, land[1] * lv, land[2] * lv];

      let col = mix3(ocean, land, landT);

      const polar = absLat / (Math.PI / 2);
      const iceNoise = noise(px * 4.6 + 3.7, py * 4.6 + 1.9, pz * 4.6 + 7.2);
      const ice = ss(0.89, 0.95, polar + (iceNoise - 0.5) * 0.08);
      col = mix3(col, pal.ice, ice);

      // Clouds (wispier than Earth)
      const cw = noise(px * 1.5 + 2.4, py * 1.5 + 9.3, pz * 1.5 + 4.1) - 0.5;
      const c1 = fbm(px * 2.9 + cw * 1.3 + 7.1, py * 2.9 + 1.2, pz * 2.9 + cw * 0.6, 3);
      const c2 = fbm(px * 7.2 + 1.8, py * 7.2 + 4.4, pz * 7.2, 1);
      const cloudRaw = c1 * 0.8 + c2 * 0.2 + cw * 0.14;
      const cloud = clamp01(ss(pal.cloudThreshold, pal.cloudThreshold + 0.16, cloudRaw) * 1.2);

      // Emissive bioluminescent veins / coastlines
      const ridgeRaw = fbm(px * 3.6 + 8.1, py * 3.6 + 2.4, pz * 3.6 + 5.3, 2);
      const ridge = 1 - Math.abs(ridgeRaw * 2 - 1);
      const vein = ss(0.93, 0.995, ridge) * landT;
      const coastDist = Math.abs(h - pal.sea);
      const coast = ss(0.04, 0.0, coastDist) * 0.45;
      const nodeNoise = noise(px * 15.0 + 1.5, py * 15.0 + 4.2, pz * 15.0 + 7.7);
      const nodes = ss(0.78, 0.92, nodeNoise) * landT * (0.35 + 0.65 * ss(0.25, 0.6, detail));
      const glowAmount = clamp01(vein * 0.62 + coast * 0.7 + nodes * 0.45);
      const glowMix = clamp01(0.5 + 0.5 * Math.sin(lat * 3.0 + ridgeRaw * 8.0));
      const gcol = mix3(pal.glowTeal, pal.glowWarm, glowMix);
      const glow = [gcol[0] * glowAmount, gcol[1] * glowAmount, gcol[2] * glowAmount];

      const bump = clamp01(
        (1 - landT) * 0.14 + landT * (0.28 + 0.68 * landH) + (detail - 0.5) * 0.1
      );
      const rough = clamp01(
        mix(0.2 + 0.16 * detail, 0.84 - 0.12 * landH, landT) * (1 - ice * 0.3)
      );

      const idx = (y * width + x) * 4;
      ad[idx] = col[0];
      ad[idx + 1] = col[1];
      ad[idx + 2] = col[2];
      ad[idx + 3] = 255;

      const bv = bump * 255;
      bd[idx] = bv;
      bd[idx + 1] = bv;
      bd[idx + 2] = bv;
      bd[idx + 3] = 255;

      const rv = rough * 255;
      rd[idx] = rv;
      rd[idx + 1] = rv;
      rd[idx + 2] = rv;
      rd[idx + 3] = 255;

      const cv = cloud * 255;
      cd[idx] = cv;
      cd[idx + 1] = cv;
      cd[idx + 2] = cv;
      cd[idx + 3] = 255;

      ed[idx] = glow[0];
      ed[idx + 1] = glow[1];
      ed[idx + 2] = glow[2];
      ed[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aData, 0, 0);
  bCtx.putImageData(bData, 0, 0);
  rCtx.putImageData(rData, 0, 0);
  cCtx.putImageData(cData, 0, 0);
  eCtx.putImageData(eData, 0, 0);

  return {
    map: toTexture(albedoC, { srgb: true }),
    bumpMap: toTexture(bumpC),
    roughnessMap: toTexture(roughC),
    cloudMap: toTexture(cloudC),
    emissiveMap: toTexture(emissiveC, { srgb: true }),
  };
}

// ---------------------------------------------------------------------------
// Deep-space nebula backdrop (equirectangular)
// ---------------------------------------------------------------------------

export function createNebulaTexture() {
  const w = 1024;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rnd = mulberry32(4242);

  ctx.fillStyle = '#03060d';
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'lighter';
  const blobs = [
    'rgba(42, 136, 150, 0.30)',
    'rgba(38, 68, 150, 0.30)',
    'rgba(158, 98, 56, 0.16)',
    'rgba(96, 52, 150, 0.24)',
    'rgba(24, 100, 100, 0.24)',
    'rgba(170, 70, 128, 0.13)',
  ];
  for (let i = 0; i < 52; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 70 + rnd() * 280;
    const color = blobs[Math.floor(rnd() * blobs.length)];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // faint galactic band
  const band = ctx.createLinearGradient(0, h * 0.18, w, h * 0.82);
  band.addColorStop(0, 'rgba(30, 58, 105, 0)');
  band.addColorStop(0.35, 'rgba(64, 120, 150, 0.17)');
  band.addColorStop(0.5, 'rgba(150, 180, 205, 0.24)');
  band.addColorStop(0.65, 'rgba(64, 120, 150, 0.17)');
  band.addColorStop(1, 'rgba(30, 58, 105, 0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'source-over';
  // subtle vignette at poles
  const vg = ctx.createLinearGradient(0, 0, 0, h);
  vg.addColorStop(0, 'rgba(0,0,0,0.55)');
  vg.addColorStop(0.25, 'rgba(0,0,0,0)');
  vg.addColorStop(0.75, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Soft radial glow sprite (collision flash core)
// ---------------------------------------------------------------------------

export function createGlowTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.14, 'rgba(232,246,255,0.95)');
  g.addColorStop(0.32, 'rgba(150,208,255,0.55)');
  g.addColorStop(0.62, 'rgba(70,130,230,0.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function disposeTextureSet(set) {
  if (!set) return;
  for (const key of Object.keys(set)) {
    const t = set[key];
    if (t && typeof t.dispose === 'function') t.dispose();
  }
}

export { frac };
