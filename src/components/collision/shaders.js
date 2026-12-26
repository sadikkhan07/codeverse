// ============================================================================
// shaders.js — GLSL for the CodeVerse collision scene
// ============================================================================

export const GLSL_STAGE = `
float cvClamp01(float x){ return clamp(x, 0.0, 1.0); }
float cvRange(float p, float a, float b){
  float d = b - a;
  return clamp((p - a) / (abs(d) < 1e-5 ? 1.0 : d), 0.0, 1.0);
}
float cvSmoother(float t){ return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
float cvEaseOut(float t){ return 1.0 - pow(1.0 - t, 3.0); }
vec2 cvRot2(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float cvHash31(vec3 p){
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
`;

export const GLSL_NOISE2D = `
float cvHash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float cvNoise2(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = cvHash21(i);
  float b = cvHash21(i + vec2(1.0, 0.0));
  float c = cvHash21(i + vec2(0.0, 1.0));
  float d = cvHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float cvFbm2(vec2 p){
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 2; i++) {
    s += a * cvNoise2(p);
    p = p * 2.03 + vec2(17.1, 9.7);
    a *= 0.5;
  }
  return s;
}
`;

// ---------------------------------------------------------------------------
// Atmosphere / Fresnel glow
// ---------------------------------------------------------------------------
export const atmosphereVertex = `
varying vec3 vNormalView;
varying vec3 vNormalWorld;
varying vec3 vViewDir;
void main(){
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  vNormalView = normalize(normalMatrix * normal);
  vec4 mv = viewMatrix * worldPos;
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

export const atmosphereFragment = `
uniform vec3 uColorCore;
uniform vec3 uColorEdge;
uniform vec3 uSunDir;
uniform float uIntensity;
uniform float uPower;
varying vec3 vNormalView;
varying vec3 vNormalWorld;
varying vec3 vViewDir;
void main(){
  float fres = pow(clamp(1.0 - abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0), uPower);
  float sun = clamp(dot(normalize(vNormalWorld), normalize(uSunDir)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uColorEdge, uColorCore, smoothstep(0.22, 0.95, sun));
  float rim = fres * uIntensity * (0.28 + 0.95 * sun);
  gl_FragColor = vec4(col * rim * 1.9, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------
// GPU particle field (two layers: dust + embers)
// ---------------------------------------------------------------------------
export const pointsVertex = `
attribute vec3 aDir;
attribute vec4 aParams;
attribute vec3 aColor;
uniform float uProgress;
uniform float uTime;
uniform float uCamZ;
uniform float uTanHalf;
uniform float uAspect;
uniform float uSizeFactor;
uniform float uBurstRadius;
uniform float uClearSpread;
uniform float uLayerAlpha;
varying vec3 vColor;
varying float vBrightness;
varying float vSeed;
${GLSL_STAGE}
void main(){
  float p = uProgress;
  float speed = aParams.x;
  float seed = aParams.w;

  // 1. Radial burst from the collision point
  float burst = cvRange(p, 0.15, 0.44);
  float localB = cvRange(burst, seed * 0.22, 1.0);
  float bE = 1.0 - pow(1.0 - localB, 2.4);
  float travel = uBurstRadius * (0.15 + speed * 0.65) * bE;
  vec3 pos = aDir * travel;
  float swirl = bE * aParams.z;
  pos.xz = cvRot2(pos.xz, swirl * 1.35);
  pos.xy = cvRot2(pos.xy, swirl * 0.55);
  pos += vec3(
    sin(seed * 31.0 + bE * 7.0),
    cos(seed * 23.0 + bE * 5.5),
    sin(seed * 17.0 + bE * 6.5)
  ) * (0.25 + speed) * bE * 1.2;

  // 2. Cloud-wall position (screen-space UV mapped to frustum at depth)
  float depthC = max(uCamZ - position.z, 0.6);
  float halfH = uTanHalf * depthC;
  float halfW = halfH * uAspect;
  vec3 cloudPos = vec3(position.x * halfW * 1.28, position.y * halfH * 1.28, position.z);
  float cloudT = cvSmoother(cvRange(p, 0.405, 0.555));
  vec3 pos2 = mix(pos, cloudPos, cloudT);
  pos2.z += sin(cloudT * 3.14159265) * aDir.z * 1.5;

  // 3. Clear: move sideways, outward and away from the camera
  float clearT = cvRange(p, 0.58, 0.77);
  float clearE = clearT * clearT * (3.0 - 2.0 * clearT);
  vec2 uvC = vec2(position.x, position.y);
  float uvLen = max(length(uvC), 0.0001);
  vec2 uvDir = uvC / uvLen;
  float gap = 0.95 * clearE;
  float rNew = mix(uvLen, gap + uvLen * 0.18, clearE);
  vec2 uvNew = uvDir * rNew;
  uvNew.x += sign(uvC.x + 0.0001) * clearE * (0.05 + 0.12 * seed);
  pos2.x += (uvNew.x - uvC.x) * halfW * 1.28;
  pos2.y += (uvNew.y - uvC.y) * halfH * 1.28;
  pos2.z -= clearE * (1.0 + speed * 2.2 + seed * 1.2);

  // gentle drift once the world is revealed
  float settle = cvRange(p, 0.76, 1.0);
  pos2.xy += vec2(sin(uTime * 0.35 + seed * 20.0), cos(uTime * 0.28 + seed * 13.0)) * 0.25 * settle;

  vec4 mv = viewMatrix * vec4(pos2, 1.0);
  float viewDepth = max(-mv.z, 0.15);
  gl_Position = projectionMatrix * mv;

  float cloudGrow = 1.0 + 0.22 * cloudT;
  float clearShrink = 1.0 - 0.35 * clearE;
  float sizeWorld = aParams.y * (0.85 + 0.55 * burst) * cloudGrow * clearShrink;
  float pointSize = sizeWorld * uSizeFactor / viewDepth;
  if (viewDepth < 0.25) pointSize = 0.0;
  gl_PointSize = clamp(pointSize, 1.0, 64.0);

  float appear = cvRange(p, 0.148, 0.168);
  float fadeAfter = 1.0 - 0.45 * clearE;
  float bright = appear * fadeAfter * (0.42 + 0.55 * seed) * (0.8 + 0.35 * burst) * uLayerAlpha;
  bright *= 1.0 + 0.08 * cloudT * (1.0 - clearE);
  if (pointSize <= 0.0) {
    gl_PointSize = 0.0;
    bright = 0.0;
  }
  vColor = aColor;
  vBrightness = bright;
  vSeed = seed;
}
`;

export const pointsFragment = `
uniform float uLayerOpacity;
varying vec3 vColor;
varying float vBrightness;
varying float vSeed;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  if (r > 1.0) discard;
  float core = exp(-r * r * 6.5);
  float halo = exp(-r * r * 2.0) * (1.0 - r);
  float shape = clamp(core * 0.8 + halo * 0.55, 0.0, 1.0);
  float alpha = shape * clamp(vBrightness, 0.0, 1.0) * uLayerOpacity;
  if (alpha < 0.002) discard;
  vec3 col = mix(vColor, vec3(1.0), clamp(core * 0.16, 0.0, 1.0));
  col *= 0.55 + 0.6 * clamp(vBrightness, 0.0, 1.5);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------
// Nebula cloud billboards (obstruction layer)
// ---------------------------------------------------------------------------
export const cloudVertex = `
attribute vec3 aCloud;
attribute vec4 aParams;
attribute vec3 aColor;
uniform float uProgress;
uniform float uTime;
uniform float uCamZ;
uniform float uTanHalf;
uniform float uAspect;
uniform float uClearSpread;
varying vec2 vUv;
varying vec3 vColor;
varying float vSeed;
varying float vOpacity;
${GLSL_STAGE}
void main(){
  float p = uProgress;
  float speed = aParams.x;
  float seed = aParams.z;
  float depthC = max(uCamZ - aCloud.z, 0.6);
  float halfH = uTanHalf * depthC;
  float halfW = halfH * uAspect;
  vec3 cloudPos = vec3(aCloud.x * halfW * 1.28, aCloud.y * halfH * 1.28, aCloud.z);
  float cloudT = cvSmoother(cvRange(p, 0.40, 0.555));
  vec3 pos = mix(vec3(cloudPos.x * 0.06, cloudPos.y * 0.06, 2.0), cloudPos, cloudT);

  float sway = sin(uTime * 0.16 + seed * 21.0);
  pos.xy += vec2(sway, cos(uTime * 0.13 + seed * 17.0)) * 0.45 * cloudT * (1.0 - cvRange(p, 0.58, 0.8));

  float clearT = cvRange(p, 0.58, 0.77);
  float clearE = clearT * clearT * (3.0 - 2.0 * clearT);
  vec2 uvC = vec2(aCloud.x, aCloud.y);
  float uvLen = max(length(uvC), 0.0001);
  vec2 uvDir = uvC / uvLen;
  float gap = 0.95 * clearE;
  float rNew = mix(uvLen, gap + uvLen * 0.18, clearE);
  vec2 uvNew = uvDir * rNew;
  uvNew.x += sign(uvC.x + 0.0001) * clearE * (0.05 + 0.12 * seed);
  pos.x += (uvNew.x - uvC.x) * halfW * 1.28;
  pos.y += (uvNew.y - uvC.y) * halfH * 1.28;
  pos.z -= clearE * (1.0 + speed * 1.8);

  vec4 mv = viewMatrix * vec4(pos, 1.0);
  float viewDepth = max(-mv.z, 0.5);
  float quadSize = aParams.y * 2.0 * uTanHalf * viewDepth;
  quadSize *= 1.0 - 0.5 * clearE;
  mv.xy += position.xy * quadSize;
  gl_Position = projectionMatrix * mv;

  vUv = uv;
  vColor = aColor;
  vSeed = seed;
  float appear = cvSmoother(cvRange(p, 0.36, 0.55));
  float vanish = 1.0 - 0.94 * cvSmoother(cvRange(p, 0.72, 0.92));
  vOpacity = appear * vanish * aParams.w;
}
`;

export const cloudFragment = `
uniform float uTime;
varying vec2 vUv;
varying vec3 vColor;
varying float vSeed;
varying float vOpacity;
${GLSL_NOISE2D}
void main(){
  vec2 q = vUv * 2.0 - 1.0;
  float r = length(q);
  if (r > 1.0) discard;
  float mask = smoothstep(1.0, 0.12, r);
  mask *= mask;
  vec2 nuv = vUv * 2.1 + vec2(vSeed * 41.0 + uTime * 0.015, vSeed * 17.0);
  float n = cvFbm2(nuv);
  float density = smoothstep(0.08, 0.6, n * 1.3);
  float alpha = clamp(mask * mix(0.68, 1.0, density) * vOpacity, 0.0, 1.0);
  if (alpha < 0.004) discard;
  vec3 col = mix(vColor * 0.7, vColor * 1.6, clamp(n * 1.35, 0.0, 1.0));
  vec3 glowTint = mix(vec3(0.45, 0.82, 1.0), vec3(1.0, 0.72, 0.42), vSeed);
  col += glowTint * pow(density, 4.0) * 0.5;
  col += glowTint * pow(density, 6.0) * 0.35;
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------
// Planet shards (instanced, GPU-animated)
// ---------------------------------------------------------------------------
export const shardVertex = `
attribute vec3 aDir;
attribute vec4 aParams;
attribute vec3 aColor;
attribute float aSide;
uniform float uProgress;
uniform float uPlanetRadius;
uniform float uCompressedX;
uniform float uBurstDistance;
varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vSeed;
${GLSL_STAGE}
void main(){
  float p = uProgress;
  float burst = cvRange(p, 0.148, 0.47);
  float e = 1.0 - pow(1.0 - burst, 2.2);
  float seed = aParams.w;

  vec3 planetCenter = vec3(mix(-uCompressedX, uCompressedX, aSide), 0.0, 0.0);
  vec3 origin = planetCenter + aDir * uPlanetRadius * (0.50 + 0.35 * seed);
  float travel = e * uBurstDistance * (0.22 + aParams.x * 0.95);
  vec3 travelDir = normalize(aDir + vec3((aSide - 0.5) * 0.25, 0.0, 0.18));
  vec3 worldPos = origin + travelDir * travel;
  worldPos.y -= 0.035 * e * e * travel;

  float ang = aParams.z * e * 8.5 + seed * 6.283;
  vec3 local = position;
  local *= vec3(1.0, 0.52 + 0.55 * fract(seed * 13.7), 0.62 + 0.45 * fract(seed * 7.3));
  local.xz = cvRot2(local.xz, ang);
  local.yz = cvRot2(local.yz, ang * 0.73);
  float size = aParams.y * (0.45 + 0.5 * e) * uPlanetRadius * 1.35;
  worldPos += local * size;

  vec3 n = normal;
  n.xz = cvRot2(n.xz, ang);
  n.yz = cvRot2(n.yz, ang * 0.73);

  vec4 mv = viewMatrix * vec4(worldPos, 1.0);
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
  vNormal = normalize(mat3(modelMatrix) * n);
  vWorldPos = worldPos;
  vSeed = seed;
}
`;

export const shardFragment = `
uniform vec3 uSunDir;
uniform float uHeat;
varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vSeed;
void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(cameraPosition - vWorldPos);
  float diff = 0.25 + 0.7 * max(dot(n, normalize(uSunDir)), 0.0);
  float rim = pow(clamp(1.0 - abs(dot(n, v)), 0.0, 1.0), 2.0);
  vec3 base = vColor * diff * (0.75 + 0.45 * vSeed);
  vec3 hot = mix(vec3(1.0, 0.62, 0.32), vec3(0.5, 0.78, 1.0), vSeed) * uHeat;
  vec3 col = base + vColor * 0.14 + hot * (0.35 + 0.6 * rim);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------
// Screen-space shockwave + flash energy overlay
// ---------------------------------------------------------------------------
export const shockVertex = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const shockFragment = `
uniform float uShock;
uniform float uFlash;
uniform float uAspect;
varying vec2 vUv;
${GLSL_NOISE2D}
void main(){
  vec2 uv = vUv * 2.0 - 1.0;
  uv.x *= uAspect;
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  float t = clamp(uShock, 0.0, 1.0);

  float wob = (cvNoise2(vec2(ang * 2.5 + 3.0, t * 5.0)) - 0.5) * 0.10;
  float ringR = t * 2.55;
  float thick = mix(0.075, 0.022, t);
  float ring = smoothstep(thick, 0.0, abs(r - (ringR + wob)));
  ring *= smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.55, 1.0, t));

  float t2 = clamp(t - 0.10, 0.0, 1.0) / 0.9;
  float ringR2 = t2 * 2.25;
  float ring2 = smoothstep(thick * 1.5, 0.0, abs(r - (ringR2 - wob * 0.6)));
  ring2 *= smoothstep(0.0, 0.06, t2) * (1.0 - smoothstep(0.5, 0.95, t2));

  float rays = pow(0.5 + 0.5 * sin(ang * 23.0 + cvNoise2(vec2(ang * 3.0, t * 6.0)) * 6.0), 6.0);
  rays *= smoothstep(0.02, 0.25, t) * (1.0 - smoothstep(0.45, 0.9, t));

  float core = exp(-r * r * mix(26.0, 6.0, t));
  float inner = smoothstep(ringR, 0.0, r) * 0.10 * (1.0 - smoothstep(0.4, 1.0, t));

  float energy = ring * 1.15 + ring2 * 0.55 + rays * 0.13 + core * uFlash * 2.4 + inner * smoothstep(0.0, 0.2, t);
  energy = clamp(energy, 0.0, 2.5);
  vec3 col = mix(vec3(0.32, 0.58, 1.0), vec3(0.94, 0.98, 1.0), clamp(ring + core * 1.3, 0.0, 1.0));
  col += vec3(1.0, 0.80, 0.58) * ring2 * 0.18;
  gl_FragColor = vec4(col, clamp(energy, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------
// Stars / orbital dust
// ---------------------------------------------------------------------------
export const starVertex = `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uOpacity;
uniform float uDpr;
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float twinkle = 0.72 + 0.28 * sin(uTime * 1.4 + aPhase * 6.283);
  gl_PointSize = max(1.0, aSize * uDpr * twinkle);
  vColor = aColor;
  vAlpha = uOpacity * (0.55 + 0.45 * twinkle);
}
`;

export const starFragment = `
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  if (r > 1.0) discard;
  float core = exp(-r * r * 6.0);
  float a = core * vAlpha;
  if (a < 0.002) discard;
  gl_FragColor = vec4(vColor * (0.7 + 0.6 * core), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------
// New-world dust ring
// ---------------------------------------------------------------------------
export const ringVertex = `
varying vec2 vLocal;
void main(){
  vLocal = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const ringFragment = `
uniform float uOpacity;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vLocal;
${GLSL_NOISE2D}
void main(){
  float r = length(vLocal);
  float ang = atan(vLocal.y, vLocal.x);
  float band = smoothstep(1.40, 1.54, r) * (1.0 - smoothstep(1.92, 2.10, r));
  float fine = smoothstep(1.62, 1.68, r) * (1.0 - smoothstep(1.74, 1.82, r)) * 0.55;
  float gaps = 0.55 + 0.45 * sin(r * 42.0 + 1.5);
  float n = cvNoise2(vec2(ang * 3.0 + uTime * 0.05, r * 4.0));
  float dust = mix(0.35, 1.0, n) * gaps;
  float alpha = (band * dust + fine) * uOpacity;
  vec3 col = mix(uColorA, uColorB, smoothstep(1.5, 2.0, r));
  gl_FragColor = vec4(col * 1.25, clamp(alpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
