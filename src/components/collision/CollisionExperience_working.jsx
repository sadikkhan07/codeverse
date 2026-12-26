// ============================================================================
// CollisionExperience — Cinematic Two-World Collision & CodeVerse Reveal
// Scroll-driven via GSAP ScrollTrigger with 6 phases:
//   1. Approach    (0–15%)   Two Earths move toward each other
//   2. Collision   (15–25%)  Worlds impact, massive particle burst
//   3. Cloud       (25–45%)  Particles fill screen, obscure everything
//   4. Clear       (45–60%)  Particles flow to edges, central gap opens
//   5. Reveal      (60–75%)  New CodeVerse world emerges through gap
//   6. Orbit       (75–100%) Particles orbit new world, branding fades in
// ============================================================================

import React, { useRef, useMemo, useEffect, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ---------------------------------------------------------------------------
// Constants & palette
// ---------------------------------------------------------------------------

const PALETTE = {
  dark: '#0a0a12',
  teal: '#468D8B',
  slate: '#7483A8',
  warm: '#F6DAC0',
  amber: '#FEAF76',
  rust: '#DA6D58',
  blue: '#00d4ff',
  cyan: '#00ffff',
  gold: '#FFD700',
  orange: '#FEAF76',
};

const WORLD_RADIUS = 2.6;
const START_X = -10;
const END_X = 10;

// Phase boundaries (scroll progress 0→1)
//   1. Approach    (0–15%)   Two Earths move toward each other
//   2. Collision   (15–25%)  Worlds impact, massive particle burst
//   3. Cloud       (25–45%)  Particles fill screen, obscure everything
//   4. Clear       (45–60%)  Particles flow to edges, central gap opens
//   5. Reveal      (60–75%)  New CodeVerse world emerges through gap
//   6. Orbit       (75–100%) Particles orbit new world, branding fades in

const PHASES = {
  APPROACH:    { start: 0.00, end: 0.15 },
  COLLISION:   { start: 0.15, end: 0.25 },
  CLOUD:       { start: 0.25, end: 0.45 },
  CLEAR:       { start: 0.45, end: 0.60 },
  REVEAL:      { start: 0.60, end: 0.75 },
  ORBIT:       { start: 0.75, end: 1.00 },
};

// ---------------------------------------------------------------------------
// Texture helpers
// ---------------------------------------------------------------------------

const createTexture = (width, height, draw) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
};

const earthTexture = (ocean, continent, glow) =>
  createTexture(1024, 512, (ctx) => {
    // Ocean base
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 1024, 512);
    // Atmosphere glow
    const grad = ctx.createRadialGradient(512, 256, 0, 512, 256, 512);
    grad.addColorStop(0, glow + '66');
    grad.addColorStop(1, glow + '11');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);
    // Continents
    ctx.fillStyle = continent;
    const lands = [
      [220, 180, 80, 60], [290, 320, 40, 70], [500, 160, 50, 40],
      [520, 280, 45, 90], [700, 180, 120, 70], [820, 340, 40, 30],
      [512, 490, 300, 20],
    ];
    lands.forEach(([x, y, w, h]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 35; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const r = 20 + Math.random() * 60;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.4, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });

// ---------------------------------------------------------------------------
// Earth Sphere (procedural globe, two variants: tech-blue & creative-gold)
// ---------------------------------------------------------------------------

function EarthSphere({ variant }) {
  const ref = useRef();
  const texture = useMemo(() => {
    if (variant === 'tech') {
      return earthTexture('#0a1a2e', '#2d6b8f', '#00d4ff');
    }
    return earthTexture('#1e120a', '#8f6b2d', '#feaf76');
  }, [variant]);

  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.002;
  });

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[WORLD_RADIUS, 64, 64]} />
        <meshStandardMaterial map={texture} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh scale={1.12}>
        <sphereGeometry args={[WORLD_RADIUS, 64, 64]} />
        <meshBasicMaterial
          color={variant === 'tech' ? PALETTE.blue : PALETTE.orange}
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// WorldUpdater — reads anim ref and updates group position/scale in useFrame
// (avoids React re-renders since anim is a mutable ref)
// ---------------------------------------------------------------------------

function WorldUpdater({ anim, side, children }) {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) {
      const a = anim.current;
      if (side === 'A') {
        ref.current.position.x = a.worldAX;
      } else {
        ref.current.position.x = a.worldBX;
      }
      ref.current.scale.setScalar(a.worldScale);
    }
  });
  return <group ref={ref}>{children}</group>;
}

// ---------------------------------------------------------------------------
// CodeParticles — BufferGeometry particle system
// Each particle: position(3), velocity(3), size(1), color(3), life(1), angle(1)
// Animated entirely in useFrame based on scroll phase.
// ---------------------------------------------------------------------------

function CodeParticles({ phaseRef, revealRef }) {
  const ref = useRef();
  const count = PARTICLE_COUNT;

  // Per-particle data arrays
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const velocities = useMemo(() => new Float32Array(count * 3), []);
  const sizes = useMemo(() => new Float32Array(count), []);
  const colors = useMemo(() => new Float32Array(count * 3), []);
  const angles = useMemo(() => new Float32Array(count), []);
  const orbitalPhase = useMemo(() => new Float32Array(count), []);

  // Initialize particle data once
  useMemo(() => {
    for (let i = 0; i < count; i++) {
      // Random symbol → color
      const sym = SYMBOLS[i % SYMBOLS.length];
      const color = new THREE.Color(SYMBOL_COLORS[sym] || PALETTE.amber);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Random size (mix of small & large)
      sizes[i] = 0.04 + Math.random() * 0.16;

      // Random orbital angle (for phase 6)
      angles[i] = Math.random() * Math.PI * 2;
      orbitalPhase[i] = Math.random() * Math.PI * 2;

      // Start all particles at origin (collision point), inactive
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      // Random velocity direction (used when exploding)
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 0.5 + Math.random() * 2.5;
      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.cos(phi) * speed * 0.6 + (Math.random() - 0.5) * 0.5;
      const vz = Math.sin(phi) * Math.sin(theta) * speed;
      velocities[i * 3] = vx;
      velocities[i * 3 + 1] = vy;
      velocities[i * 3 + 2] = vz;
    }
  }, []);

  useFrame(() => {
    if (!ref.current) return;
    const p = phaseRef.current; // 0 → 1 overall scroll progress
    const reveal = revealRef.current; // 0 → 1 during reveal phase
    const arr = ref.current.geometry.attributes.position.array;

    // Determine which phase we're in
    let phase;
    let localP;
    if (p < PHASES.COLLISION.start) {
      phase = 1; localP = p / PHASES.COLLISION.start;
    } else if (p < PHASES.CLOUD.start) {
      phase = 2; localP = (p - PHASES.COLLISION.start) / (PHASES.CLOUD.start - PHASES.COLLISION.start);
    } else if (p < PHASES.CLEAR.start) {
      phase = 3; localP = (p - PHASES.CLOUD.start) / (PHASES.CLEAR.start - PHASES.CLOUD.start);
    } else {
      phase = 4; localP = (p - PHASES.REVEAL.start) / (PHASES.ORBIT.start - PHASES.REVEAL.start);
    }

    const time = performance.now() * 0.001;

    for (let i = 0; i < count; i++) {
      let x = 0, y = 0, z = 0;

      if (phase === 1) {
        // Before collision: particles dormant at origin
        x = 0; y = 0; z = 0;
      } else if (phase === 2) {
        // Collision burst: explode outward from origin
        // localP 0→1, particles reach max radius quickly then slow
        const burst = Math.min(localP * 1.5, 1);
        const radius = burst * 18;
        const vx = velocities[i * 3];
        const vy = velocities[i * 3 + 1];
        const vz = velocities[i * 3 + 2];
        x = vx * radius;
        y = vy * radius;
        z = vz * radius;
        // Add slight upward drift
        y += Math.sin(time + i) * 0.1 * burst;
      } else if (phase === 3) {
        // Cloud fills screen: particles continue expanding, dense cloud
        const t = localP; // 0→1
        const baseRadius = 18;
        const spread = baseRadius + t * 12; // expand to 30
        const vx = velocities[i * 3];
        const vy = velocities[i * 3 + 1];
        const vz = velocities[i * 3 + 2];
        x = vx * spread;
        y = vy * spread + Math.sin(time * 0.5 + i * 0.1) * 2;
        z = vz * spread;
        // Swirl the cloud
        const swirl = t * 2;
        const cos = Math.cos(swirl);
        const sin = Math.sin(swirl);
        const tmpX = x * cos - z * sin;
        const tmpZ = x * sin + z * cos;
        x = tmpX;
        z = tmpZ;
      } else {
        // Phase 4: Particles move aside, central gap opens
        const t = localP; // 0→1
        const vx = velocities[i * 3];
        const vy = velocities[i * 3 + 1];
        const vz = velocities[i * 3 + 2];
        // Push particles outward away from center based on distance from origin
        const dist = Math.max(Math.sqrt(vx * vx + vy * vy + vz * vz), 1e-6);
        const nx = vx / dist;
        const ny = vy / dist;
        const nz = vz / dist;
        const pushRadius = 10 + t * 25; // push to 35 units away
        x = nx * pushRadius;
        y = ny * pushRadius * 0.7 + Math.sin(time + i) * 1;
        z = nz * pushRadius;
        // Add rotational flow around Y axis
        const flow = t * 3;
        const c = Math.cos(flow);
        const s = Math.sin(flow);
        const tx = x * c - z * s;
        const tz = x * s + z * c;
        x = tx;
        z = tz;
      }

      // Guard against NaN
      if (!isFinite(x)) x = 0;
      if (!isFinite(y)) y = 0;
      if (!isFinite(z)) z = 0;

      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }

    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.95}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ---------------------------------------------------------------------------
// Flash — brief white/energy flash at collision
// ---------------------------------------------------------------------------

function Flash({ activeRef }) {
  const ref = useRef();
  useFrame(() => {
    if (!ref.current) return;
    const a = activeRef.current;
    if (a <= 0) {
      ref.current.material.opacity = 0;
      return;
    }
    ref.current.material.opacity = THREE.MathUtils.lerp(ref.current.material.opacity, a, 0.15);
    ref.current.scale.setScalar(1 + a * 30);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial color="#ffffff" transparent side={THREE.DoubleSide} />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Shockwave — expanding energy ring at collision
// ---------------------------------------------------------------------------

function Shockwave({ activeRef, radiusRef }) {
  const ref = useRef();
  useFrame(() => {
    if (!ref.current) return;
    const r = radiusRef.current;
    const a = activeRef.current;
    if (a <= 0 || r < 0.01) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    ref.current.scale.setScalar(r);
    ref.current.material.opacity = THREE.MathUtils.lerp(ref.current.material.opacity, Math.max(0, 1 - r / 20), 0.1);
    }
  }
}
  return (
    <mesh ref={ref} rotation-x={Math.PI / 2}>
      <ringGeometry args={[0.05, 0.15, 128]} />
      <meshBasicMaterial color="#FEAF76" transparent side={THREE.DoubleSide} />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// CodeVerseWorld — The new digital world born from collision
// Wireframe icosahedrons, glowing core, CODEVERSE sprite, orbital rings
// ---------------------------------------------------------------------------

function CodeVerseWorld({ revealRef, orbitRef }) {
  const coreRef = useRef();
  const ringRef = useRef();
  const spriteRef = useRef();
  const innerRef = useRef();
  const outerRef = useRef();

  useFrame(() => {
    const reveal = revealRef.current; // 0 → 1
    const orbit = orbitRef.current;   // 0 → 1
    const time = performance.now() * 0.001;

    if (!coreRef.current) return;

    // Scale up from 0 during reveal
    const scale = reveal;
    coreRef.current.scale.setScalar(scale);
    innerRef.current.scale.setScalar(scale);
    outerRef.current.scale.setScalar(scale);
    ringRef.current.scale.setScalar(scale);
    if (spriteRef.current) spriteRef.current.scale.setScalar(scale);

    // Rotation
    coreRef.current.rotation.y = time * 0.2 + orbit * 0.5;
    coreRef.current.rotation.x = Math.sin(time * 0.3) * 0.2;
    innerRef.current.rotation.y = -time * 0.3;
    innerRef.current.rotation.z = time * 0.2;
    outerRef.current.rotation.y = time * 0.15;
    ringRef.current.rotation.z = time * 0.1;

    // Pulsing glow
    const pulse = 0.5 + Math.sin(time * 3) * 0.3;
    if (coreRef.current.material) {
      coreRef.current.material.opacity = 0.4 + pulse * 0.3 * reveal;
    }
    if (innerRef.current.material) {
      innerRef.current.material.opacity = 0.6 + pulse * 0.2 * reveal;
    }
    if (outerRef.current.material) {
      outerRef.current.material.opacity = 0.3 + pulse * 0.2 * reveal;
    }
    if (ringRef.current.material) {
      ringRef.current.material.opacity = 0.4 * reveal;
    }
    if (spriteRef.current) {
      spriteRef.current.material.opacity = reveal;
      spriteRef.current.position.y = Math.sin(time * 2) * 0.1 * reveal;
    }
  });

  return (
    <group>
      {/* Outer wireframe icosahedron - gold/orange */}
      <mesh ref={outerRef}>
        <icosahedronGeometry args={[3, 1]} />
        <meshBasicMaterial color={PALETTE.orange} wireframe transparent opacity={0} />
      </mesh>
      {/* Inner wireframe icosahedron - blue/cyan */}
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[2.2, 2]} />
        <meshBasicMaterial color={PALETTE.blue} wireframe transparent opacity={0} />
      </mesh>
      {/* Core - glowing sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[1.4, 64, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0} />
      </mesh>
      {/* Core glow - additive sphere */}
      <mesh scale={1.3}>
        <sphereGeometry args={[1.4, 64, 64]} />
        <meshBasicMaterial color={PALETTE.blue} transparent opacity={0} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* Orbital rings */}
      <mesh ref={ringRef} rotation-x={Math.PI / 2.5}>
        <ringGeometry args={[2.6, 3.2, 64]} />
        <meshBasicMaterial color={PALETTE.cyan} transparent side={THREE.DoubleSide} opacity={0} />
      </mesh>
      <mesh ref={ringRef} rotation-x={Math.PI / 2.5} rotation-z={Math.PI / 3}>
        <ringGeometry args={[3.4, 4, 64]} />
        <meshBasicMaterial color={PALETTE.gold} transparent side={THREE.DoubleSide} opacity={0} />
      </mesh>
      {/* CODEVERSE sprite */}
      <sprite ref={spriteRef} position={[0, -1.5, 0]}>
        <spriteMaterial
          color="#ffffff"
          transparent
          opacity={0}
          map={(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 1024;
            canvas.height = 256;
            const ctx = canvas.getContext('2d');
            // Gradient background
            const grad = ctx.createLinearGradient(0, 0, 1024, 0);
            grad.addColorStop(0, '#00d4ff');
            grad.addColorStop(0.5, '#feaf76');
            grad.addColorStop(1, '#00d4ff');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 1024, 256);
            // Glow
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 40;
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 140px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('CODEVERSE', 512, 128);
            ctx.shadowBlur = 0;
            const tex = new THREE.CanvasTexture(canvas);
            tex.needsUpdate = true;
            return tex;
          })()
          }
        />
      </sprite>
    </group>
  );
}

// ---------------------------------------------------------------------------
// SpaceBackground — slowly rotating starfield
// ---------------------------------------------------------------------------

function SpaceBackground() {
  const ref = useRef();
  const count = 2000;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 200;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 200;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 200;
    }
    return arr;
  }, []);

  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.0002;
  );

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.12} color="#ffffff" transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}

// ---------------------------------------------------------------------------
// Set scene background color reliably via useThree
// ---------------------------------------------------------------------------

function BgColor({ color }) {
  const { scene } = useThree();
  useEffect(() => {
    scene.background = new THREE.Color(color);
  }, [scene, color]);
  return null;
}

// ---------------------------------------------------------------------------
// Main CollisionExperience
// ---------------------------------------------------------------------------

export default function CollisionExperience() {
  const containerRef = useRef();
  const canvasRef = useRef();
  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mutable animation state (updated by GSAP, read in useFrame)
  const anim = useRef({
    worldAX: START_X,
    worldBX: END_X,
    worldScale: 1,
    collisionActive: 0,
    shockRadius: 0,
    particlePhase: 0,   // overall scroll progress 0→1
    revealProgress: 0,  // new world reveal 0→1
    orbitProgress: 0,   // particle orbit 0→1
    brandingOpacity: 0, // CodeVerse branding fade 0→1
  });

  // GSAP ScrollTrigger timeline
  useEffect(() => {
    if (!containerRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    // Kill any existing ScrollTriggers on unmount/re-run
    const kill = () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
    kill();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: '+=300%', // long scroll distance for the cinematic sequence
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress; // 0 → 1
          anim.current.particlePhase = p;

          // Compute phase-specific values
          if (p < PHASES.APPROACH.start) {
            // Phase 1: Approach
            const t = p / PHASES.APPROACH.start;
            anim.current.worldAX = gsap.utils.interpolate(START_X, 0, t);
            anim.current.worldBX = gsap.utils.interpolate(END_X, 0, t);
            anim.current.worldScale = 1;
            anim.current.collisionActive = 0;
            anim.current.shockRadius = 0;
            anim.current.revealProgress = 0;
            anim.current.orbitProgress = 0;
            anim.current.brandingOpacity = 0;
          } else if (p < PHASES.COLLISION.start) {
            // Phase 2: Collision
            const t = (p - PHASES.COLLISION.start) / (PHASES.CLOUD.start - PHASES.COLLISION.start);
            anim.current.worldAX = gsap.utils.interpolate(0, 0, t);
            anim.current.worldBX = gsap.utils.interpolate(0, 0, t);
            anim.current.worldScale = 1 - t; // worlds shrink at impact
            anim.current.collisionActive = t;
            anim.current.shockRadius = t * 12;
            anim.current.revealProgress = 0;
            anim.current.orbitProgress = 0;
            anim.current.brandingOpacity = 0;
          } else if (p < PHASES.CLEAR.start) {
            // Phase 3: Cloud fills screen
            const t = (p - PHASES.CLOUD.start) / (PHASES.CLEAR.start - PHASES.CLOUD.start);
            anim.current.worldScale = 0; // worlds gone
            anim.current.collisionActive = 1 - t * 0.5; // flash fades
            anim.current.shockRadius = 12 * (1 - t);
            anim.current.revealProgress = 0;
            anim.current.orbitProgress = 0;
            anim.current.brandingOpacity = 0;
          } else {
            // Phase 4: Orbit + branding
            const t = (p - PHASES.ORBIT.start) / (1 - PHASES.ORBIT.start);
            anim.current.revealProgress = t;
            anim.current.orbitProgress = 1;
            anim.current.brandingOpacity = t;
          }
        },
        onLeave: () => {
          // Animation complete, pin releases
        },
      },
    });

    return () => {
      tl.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [prefersReduced]);

  // Ref for passing phase state into child components (avoids React re-renders)
  const phaseRef = useRef(anim.current);
  const revealRef = useRef(anim.current);

  // Always render the 3D scene (reduced-motion fallback disabled for visibility)
  // if (prefersReduced) { ... }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 w-full h-full overflow-hidden bg-[#0a0a12]"
    >
      <Canvas
        ref={canvasRef}
        shadows
        camera={{ position: [0, 6, 14], fov: 45 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, alpha: false }}
      >
        <BgColor color="#0a0a12" />
        {/* Ambient + directional lights */}
        <ambientLight intensity={0.25} />
        <directionalLight position={[10, 15, 10]} intensity={1.2} color="#ffffff" />
        <directionalLight position={[-10, -10, -5]} intensity={0.4} color="#468d8b" />
        <directionalLight position={[10, -5, -10]} intensity={0.3} color="#feaf76" />

        {/* Space background */}
        <SpaceBackground />

        {/* World A — Technology (blue/cyan), left side */}
        <WorldUpdater anim={anim} side="A">
          <EarthSphere variant="tech" />
        </WorldUpdater>

        {/* World B — Creativity (gold/orange), right side */}
        <WorldUpdater anim={anim} side="B">
          <EarthSphere variant="creative" />
        </WorldUpdater>

        {/* Collision flash */}
        <Flash activeRef={{ current: anim.current.collisionActive }} />

        {/* Shockwave ring */}
        <Shockwave
          activeRef={{ current: anim.current.collisionActive }}
          radiusRef={{ current: anim.current.shockRadius }}
        />

        {/* Code particles explosion */}
        <CodeParticles
          phaseRef={phaseRef}
          revealRef={revealRef}
        />

        {/* New CodeVerse world */}
        <CodeVerseWorld
          revealRef={{ current: anim.current.revealProgress }}
          orbitRef={{ current: anim.current.orbitProgress }}
        />
      </Canvas>

      {/* CodeVerse branding overlay — fades in at the end */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-1500"
        style={{ opacity: anim.current.brandingOpacity }}
      >
        <div className="text-center">
          <h1 className="text-8xl md:text-9xl font-light tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-amber-400 to-blue-400 drop-shadow-[0_0_30px_rgba(254,175,118,0.6)]">
            CODEVERSE
          </h1>
          <p className="mt-4 text-slate/300 text-sm tracking-widest uppercase">
            A new digital universe born from collision
          </p>
        </div>
      </div>
    </div>
  );
}