// ============================================================================
// CodeBackground — live galaxy layer with roaming code tokens and tiny
// coding-language "planet" logos. Drawn on a full-screen 2D canvas fixed
// inside the cinematic background, so it stays behind all page content.
// ============================================================================

import React, { useEffect, useRef } from 'react';

const FONT =
  '"JetBrains Mono", "Fira Code", "Cascadia Code", Consolas, "Courier New", monospace';

const TOKENS = [
  'def', 'import', 'print()', 'return', '{}', '</>', '=>', 'if x:', 'for i in', 'class',
  '#python', 'let', 'const', 'fn()', 'SELECT', '0x1A', 'true', 'null', '++', '&&',
  'async', 'await', 'npm i', 'git push', 'while', 'elif', 'lambda', '[]', '==', '//',
  '/* */', '...', '() =>', 'python', '#!/bin', '0 1 0 1', 'hello.py', 'sudo', 'try:', 'except:',
  'elif x:', 'open()', 'range(10)', 'len()', 'dict', 'str', 'int', 'console.log', 'export',
  'function', 'useState', '=> {}', '404', '1010', '{ }', '[ ]', '===', '!=', '<=', '>>',
];

const TOKEN_COLORS = ['#9deeff', '#7ff5e4', '#ffd9a0', '#d4c4ff', '#b3d4ff', '#ffffff', '#ffc48c'];

const LANGS = [
  { label: 'PY', color: '#3776AB', light: '#8ec9ef', dark: '#102c46', text: '#ffe17a', ring: true },
  { label: 'JS', color: '#E8CF16', light: '#fff2a0', dark: '#756800', text: '#181818', ring: false },
  { label: 'TS', color: '#3178C6', light: '#9cc9f4', dark: '#102f52', text: '#ffffff', ring: false },
  { label: 'HTML', color: '#E34F26', light: '#ffa286', dark: '#5e1c0b', text: '#ffffff', ring: true },
  { label: 'CSS', color: '#2965F1', light: '#9db9ff', dark: '#0d256a', text: '#ffffff', ring: false },
  { label: 'C++', color: '#00599C', light: '#78b4e6', dark: '#00203a', text: '#ffffff', ring: false },
  { label: 'Java', color: '#E76F00', light: '#ffb56b', dark: '#5e2d00', text: '#ffffff', ring: true },
  { label: 'Go', color: '#00ADD8', light: '#8ee8ff', dark: '#004459', text: '#ffffff', ring: false },
  { label: 'Rust', color: '#B7410E', light: '#f0a27a', dark: '#481705', text: '#ffffff', ring: true },
  { label: 'React', color: '#61DAFB', light: '#c9f4ff', dark: '#155267', text: '#07222c', ring: true },
  { label: 'SQL', color: '#00758F', light: '#7fd4e6', dark: '#002a33', text: '#ffffff', ring: false },
  { label: 'PHP', color: '#777BB4', light: '#b4b8e0', dark: '#2c2e57', text: '#ffffff', ring: false },
  { label: 'Ruby', color: '#CC342D', light: '#f39a94', dark: '#4c100e', text: '#ffffff', ring: true },
  { label: 'Kotlin', color: '#7F52FF', light: '#c2a8ff', dark: '#2b156e', text: '#ffffff', ring: false },
  { label: 'Swift', color: '#F05138', light: '#ffa18f', dark: '#5e1b11', text: '#ffffff', ring: false },
];

const rand = (a, b) => a + Math.random() * (b - a);

function buildGalaxyLayer() {
  const w = 512;
  const h = 288;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return c;

  g.globalCompositeOperation = 'lighter';
  const blobs = [
    ['rgba(40, 150, 160, 0.14)', 0.14, 0.22, 0.46],
    ['rgba(58, 84, 200, 0.14)', 0.86, 0.18, 0.5],
    ['rgba(120, 64, 176, 0.11)', 0.74, 0.8, 0.52],
    ['rgba(190, 110, 62, 0.09)', 0.2, 0.84, 0.46],
    ['rgba(46, 110, 160, 0.10)', 0.5, 0.5, 0.62],
  ];
  for (const [color, bx, by, br] of blobs) {
    const cx = bx * w;
    const cy = by * h;
    const r = br * w;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }

  // Diagonal galaxy band
  const band = g.createLinearGradient(0, h * 0.02, w, h * 0.98);
  band.addColorStop(0, 'rgba(30, 70, 120, 0)');
  band.addColorStop(0.42, 'rgba(60, 122, 156, 0.09)');
  band.addColorStop(0.5, 'rgba(160, 200, 220, 0.11)');
  band.addColorStop(0.58, 'rgba(60, 122, 156, 0.09)');
  band.addColorStop(1, 'rgba(30, 70, 120, 0)');
  g.fillStyle = band;
  g.fillRect(0, 0, w, h);

  g.globalCompositeOperation = 'source-over';

  // Deep-space black gradient shade, pre-rendered once: darker top, bottom
  // and outer edges so the backdrop reads as a proper dark universe.
  const vShade = g.createLinearGradient(0, 0, 0, h);
  vShade.addColorStop(0, 'rgba(1,4,10,0.62)');
  vShade.addColorStop(0.3, 'rgba(1,4,10,0.16)');
  vShade.addColorStop(0.62, 'rgba(1,4,10,0.2)');
  vShade.addColorStop(1, 'rgba(1,4,10,0.74)');
  g.fillStyle = vShade;
  g.fillRect(0, 0, w, h);

  const edge = g.createRadialGradient(
    w * 0.5,
    h * 0.48,
    w * 0.1,
    w * 0.5,
    h * 0.48,
    w * 0.52
  );
  edge.addColorStop(0, 'rgba(1,4,10,0)');
  edge.addColorStop(1, 'rgba(1,4,10,0.62)');
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);

  return c;
}

function drawPlanet(ctx, p, t) {
  const x = p.x + Math.sin(t * p.wobble + p.phase) * p.amp;
  const y = p.y + Math.cos(t * p.wobble * 0.8 + p.phase * 1.3) * p.amp * 0.8;

  ctx.save();
  ctx.translate(x, y);

  // Ring behind the planet
  if (p.ring) {
    ctx.save();
    ctx.rotate(p.tilt);
    ctx.globalAlpha = p.alpha * 0.75;
    ctx.strokeStyle = p.glow;
    ctx.lineWidth = Math.max(1, p.r * 0.2);
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 1.72, p.r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Planet body
  const grad = ctx.createRadialGradient(-p.r * 0.35, -p.r * 0.38, p.r * 0.12, 0, 0, p.r * 1.12);
  grad.addColorStop(0, p.light);
  grad.addColorStop(0.58, p.color);
  grad.addColorStop(1, p.dark);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, p.r, 0, Math.PI * 2);
  ctx.fill();

  // Rim light
  ctx.globalAlpha = p.alpha * 0.95;
  ctx.strokeStyle = p.glow;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Language label, always upright
  const len = p.label.length;
  const fs =
    len <= 2 ? p.r * 0.86 : len === 3 ? p.r * 0.62 : len === 4 ? p.r * 0.5 : p.r * 0.42;
  ctx.globalAlpha = Math.min(1, p.alpha + 0.15);
  ctx.fillStyle = p.text;
  ctx.font = `700 ${Math.max(7, fs)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.label, 0, 0.5);

  ctx.restore();
}

export default function CodeBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let W = 0;
    let H = 0;
    let raf = 0;
    let resizeRaf = 0;
    let last = 0;
    let tokens = [];
    let planets = [];
    const galaxy = buildGalaxyLayer();

    const init = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scale = W < 640 ? 0.8 : 1;
      const tokenCount = Math.max(14, Math.min(48, Math.round(W / 24)));
      const planetCount = Math.max(5, Math.min(13, Math.round(W / 95)));

      tokens = Array.from({ length: tokenCount }, () => {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(14, 34) * scale;
        return {
          text: TOKENS[Math.floor(Math.random() * TOKENS.length)],
          x: rand(0, W),
          y: rand(0, H),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.7,
          amp: rand(5, 18),
          wobble: rand(0.4, 1.1),
          phase: rand(0, Math.PI * 2),
          size: rand(11, 16) * scale,
          color: TOKEN_COLORS[Math.floor(Math.random() * TOKEN_COLORS.length)],
          alpha: rand(0.48, 0.82),
        };
      });

      // Pick a varied set of languages, in a shuffled order.
      const order = LANGS.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }

      planets = Array.from({ length: planetCount }, (_, i) => {
        const lang = LANGS[order[i % order.length]];
        const r = rand(9, 17) * scale;
        const angle = rand(0, Math.PI * 2);
        const speed = rand(7, 15) * scale;
        return {
          ...lang,
          r,
          x: rand(r * 3, Math.max(r * 3 + 1, W - r * 3)),
          y: rand(r * 3, Math.max(r * 3 + 1, H - r * 3)),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.65,
          amp: rand(4, 12),
          wobble: rand(0.3, 0.7),
          phase: rand(0, Math.PI * 2),
          alpha: rand(0.74, 0.92),
          tilt: rand(-0.6, 0.6),
          ring: lang.ring && Math.random() < 0.85,
          glow: lang.light,
        };
      });
    };

    const wrap = (o, margin) => {
      if (o.x < -margin) o.x = W + margin;
      else if (o.x > W + margin) o.x = -margin;
      if (o.y < -margin) o.y = H + margin;
      else if (o.y > H + margin) o.y = -margin;
    };

    const update = (dt) => {
      for (const k of tokens) {
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        wrap(k, 40);
      }
      for (const p of planets) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        wrap(p, p.r * 4);
      }
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.drawImage(galaxy, 0, 0, W, H);

      for (const p of planets) drawPlanet(ctx, p, t);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const k of tokens) {
        const x = k.x + Math.sin(t * k.wobble + k.phase) * k.amp;
        const y = k.y + Math.cos(t * k.wobble * 0.8 + k.phase * 1.3) * k.amp * 0.8;
        ctx.globalAlpha = k.alpha;
        ctx.fillStyle = k.color;
        ctx.font = `700 ${k.size}px ${FONT}`;
        ctx.fillText(k.text, x, y);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      if (!last) last = now;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!document.hidden) update(dt);
      draw(now / 1000);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        cancelAnimationFrame(raf);
        init();
        start();
      });
    };

    init();
    start();
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-[13] h-full w-full pointer-events-none"
    />
  );
}
