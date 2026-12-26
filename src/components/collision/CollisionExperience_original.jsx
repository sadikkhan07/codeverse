
import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ============================================================
// CONFIGURATION
// ============================================================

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
const PARTICLE_COUNT = 3500;

const SYMBOLS = [
  '</>', '{}', '[]', '01', 'JS', 'TS',
  'PY', 'C++', 'JAVA', 'HTML', 'CSS', 'REACT',
];

const SYMBOL_COLORS = {
  '</>': '#00d4ff',
  '{}': '#FEAF76',
  '[]': '#7483A8',
  '01': '#00ffff',
  JS: '#FFD700',
  TS: '#468D8B',
  PY: '#FEAF76',
  'C++': '#00d4ff',
  JAVA: '#DA6D58',
  HTML: '#FEAF76',
  CSS: '#7483A8',
  REACT: '#00ffff',
};

const PHASES = {
  APPROACH: { start: 0, end: 0.15 },
  COLLISION: { start: 0.15, end: 0.25 },
  CLOUD: { start: 0.25, end: 0.45 },
  CLEAR: { start: 0.45, end: 0.60 },
  REVEAL: { start: 0.60, end: 0.75 },
  ORBIT: { start: 0.75, end: 1 },
};

const clamp01 = (value) => THREE.MathUtils.clamp(value, 0, 1);

const phaseProgress = (progress, start, end) => {
  return clamp01((progress - start) / (end - start));
};

const smooth = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

// ============================================================
// TEXTURE HELPERS
// ============================================================

function createTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');

  if (!context) return null;

  draw(context, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function earthTexture(ocean, continent, glow) {
  return createTexture(1024, 512, (ctx) => {
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 1024, 512);

    const gradient = ctx.createRadialGradient(
      512, 256, 0,
      512, 256, 512
    );

    gradient.addColorStop(0, `${glow}66`);
    gradient.addColorStop(1, `${glow}11`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = continent;

    const lands = [
      [220, 180, 80, 60],
      [290, 320, 40, 70],
      [500, 160, 50, 40],
      [520, 280, 45, 90],
      [700, 180, 120, 70],
      [820, 340, 40, 30],
      [512, 490, 300, 20],
    ];

    lands.forEach(([x, y, w, h]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.12)';

    for (let i = 0; i < 35; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const radius = 20 + Math.random() * 60;

      ctx.beginPath();
      ctx.ellipse(
        x, y,
        radius,
        radius * 0.4,
        Math.random() * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  });
}

function createBrandTexture() {
  return createTexture(1024, 256, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 1024, 0);

    gradient.addColorStop(0, '#00d4ff');
    gradient.addColorStop(0.5, '#feaf76');
    gradient.addColorStop(1, '#00d4ff');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 256);

    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 35;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 140px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CODEVERSE', 512, 128);
    ctx.shadowBlur = 0;
  });
}

// ============================================================
// EARTH SPHERE
// ============================================================

function EarthSphere({ variant }) {
  const groupRef = useRef();

  const texture = useMemo(() => {
    return variant === 'tech'
      ? earthTexture('#0a1a2e', '#2d6b8f', '#00d4ff')
      : earthTexture('#1e120a', '#8f6b2d', '#feaf76');
  }, [variant]);

  const color = variant === 'tech'
    ? PALETTE.blue
    : PALETTE.orange;

  useEffect(() => {
    return () => texture?.dispose();
  }, [texture]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[WORLD_RADIUS, 64, 64]} />
        <meshStandardMaterial
          map={texture || null}
          roughness={0.5}
          metalness={0.1}
        />
      </mesh>

      <mesh scale={1.12}>
        <sphereGeometry args={[WORLD_RADIUS, 64, 64]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.1}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================
// WORLD POSITION UPDATER
// ============================================================

function WorldUpdater({ anim, side, children }) {
  const ref = useRef();

  useFrame(() => {
    if (!ref.current) return;

    ref.current.position.x =
      side === 'A'
        ? anim.current.worldAX
        : anim.current.worldBX;

    ref.current.scale.setScalar(anim.current.worldScale);
  });

  return <group ref={ref}>{children}</group>;
}

// ============================================================
// CODE PARTICLES
// ============================================================

function CodeParticles({ anim }) {
  const pointsRef = useRef();

  const data = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);

    const directions = new Float32Array(PARTICLE_COUNT * 3);
    const orbitAngles = new Float32Array(PARTICLE_COUNT);
    const orbitRadii = new Float32Array(PARTICLE_COUNT);
    const orbitHeights = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const symbol = SYMBOLS[i % SYMBOLS.length];
      const color = new THREE.Color(
        SYMBOL_COLORS[symbol] || PALETTE.amber
      );

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = 0.04 + Math.random() * 0.12;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const dx = Math.sin(phi) * Math.cos(theta);
      const dy = Math.cos(phi);
      const dz = Math.sin(phi) * Math.sin(theta);

      directions[i * 3] = dx;
      directions[i * 3 + 1] = dy;
      directions[i * 3 + 2] = dz;

      const speed = 0.5 + Math.random() * 2.5;

      velocities[i * 3] = dx * speed;
      velocities[i * 3 + 1] = dy * speed;
      velocities[i * 3 + 2] = dz * speed;

      orbitAngles[i] = Math.random() * Math.PI * 2;
      orbitRadii[i] = 4 + Math.random() * 7;
      orbitHeights[i] = (Math.random() - 0.5) * 7;

      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
    }

    return {
      positions,
      velocities,
      colors,
      sizes,
      directions,
      orbitAngles,
      orbitRadii,
      orbitHeights,
    };
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;

    const progress = anim.current.particlePhase;
    const time = performance.now() * 0.001;

    const positionAttribute =
      pointsRef.current.geometry.attributes.position;

    const arr = positionAttribute.array;

    const collisionT = phaseProgress(
      progress,
      PHASES.COLLISION.start,
      PHASES.COLLISION.end
    );

    const cloudT = phaseProgress(
      progress,
      PHASES.CLOUD.start,
      PHASES.CLOUD.end
    );

    const clearT = phaseProgress(
      progress,
      PHASES.CLEAR.start,
      PHASES.CLEAR.end
    );

    const orbitT = phaseProgress(
      progress,
      PHASES.ORBIT.start,
      PHASES.ORBIT.end
    );

    const collisionActive =
      progress >= PHASES.COLLISION.start &&
      progress < PHASES.COLLISION.end;

    const cloudActive =
      progress >= PHASES.CLOUD.start &&
      progress < PHASES.CLEAR.end;

    const clearActive =
      progress >= PHASES.CLEAR.start &&
      progress < PHASES.ORBIT.start;

    const orbitActive =
      progress >= PHASES.ORBIT.start;

    const cloudExpansion = smooth(cloudT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const index = i * 3;

      const dx = data.directions[index];
      const dy = data.directions[index + 1];
      const dz = data.directions[index + 2];

      let x = 0;
      let y = 0;
      let z = 0;

      if (collisionActive) {
        const burst = smooth(collisionT);

        const radius = burst * 19;

        x = dx * radius;
        y = dy * radius;
        z = dz * radius;
      } else if (cloudActive) {
        const radius = 19 + cloudExpansion * 9;

        const swirl = cloudExpansion * 1.8;

        const baseX = dx * radius;
        const baseY = dy * radius;
        const baseZ = dz * radius;

        const cos = Math.cos(swirl);
        const sin = Math.sin(swirl);

        x = baseX * cos - baseZ * sin;
        y = baseY + Math.sin(time + i * 0.1) * 1.2;
        z = baseX * sin + baseZ * cos;
      } else if (clearActive) {
        const t = smooth(clearT);

        const radius = 28 + t * 15;

        const angle =
          data.orbitAngles[i] + time * 0.12;

        const side = i % 2 === 0 ? 1 : -1;

        const targetX =
          Math.cos(angle) * radius +
          side * 5;

        const targetY =
          Math.sin(angle) * radius * 0.65;

        const targetZ =
          Math.sin(angle) * radius;

        const cloudRadius = 24;

        const startX = dx * cloudRadius;
        const startY = dy * cloudRadius;
        const startZ = dz * cloudRadius;

        x = THREE.MathUtils.lerp(startX, targetX, t);
        y = THREE.MathUtils.lerp(startY, targetY, t);
        z = THREE.MathUtils.lerp(startZ, targetZ, t);
      } else if (orbitActive) {
        const angle =
          data.orbitAngles[i] +
          time * 0.2 +
          orbitT * Math.PI * 2;

        const radius = data.orbitRadii[i];

        x = Math.cos(angle) * radius;
        y = data.orbitHeights[i] +
          Math.sin(angle * 2) * 0.7;
        z = Math.sin(angle) * radius;
      }

      if (!Number.isFinite(x)) x = 0;
      if (!Number.isFinite(y)) y = 0;
      if (!Number.isFinite(z)) z = 0;

      arr[index] = x;
      arr[index + 1] = y;
      arr[index + 2] = z;
    }

    positionAttribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={data.positions}
          itemSize={3}
          usage={THREE.DynamicDrawUsage}
        />

        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={data.colors}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.075}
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

// ============================================================
// COLLISION FLASH
// ============================================================

function Flash({ anim }) {
  const ref = useRef();

  useFrame(() => {
    if (!ref.current) return;

    const intensity = clamp01(anim.current.collisionActive);

    ref.current.material.opacity = intensity * 0.65;
    ref.current.scale.setScalar(1 + intensity * 25);

    ref.current.visible = intensity > 0.01;
  });

  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[1, 32, 32]} />

      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

// ============================================================
// SHOCKWAVE
// ============================================================

function Shockwave({ anim }) {
  const ref = useRef();

  useFrame(() => {
    if (!ref.current) return;

    const radius = anim.current.shockRadius;
    const intensity = anim.current.collisionActive;

    ref.current.visible = radius > 0.01;

    if (!ref.current.visible) return;

    ref.current.scale.setScalar(radius);

    ref.current.material.opacity =
      Math.max(0, intensity * (1 - radius / 20));
  });

  return (
    <mesh
      ref={ref}
      rotation-x={Math.PI / 2}
      visible={false}
    >
      <ringGeometry args={[0.05, 0.15, 128]} />

      <meshBasicMaterial
        color={PALETTE.amber}
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// ============================================================
// CODEVERSE WORLD
// ============================================================

function CodeVerseWorld({ anim }) {
  const coreRef = useRef();
  const innerRef = useRef();
  const outerRef = useRef();
  const ringOneRef = useRef();
  const ringTwoRef = useRef();
  const spriteRef = useRef();
  const glowRef = useRef();

  const brandTexture = useMemo(
    () => createBrandTexture(),
    []
  );

  useEffect(() => {
    return () => brandTexture?.dispose();
  }, [brandTexture]);

  useFrame(() => {
    const reveal = clamp01(anim.current.revealProgress);
    const orbit = clamp01(anim.current.orbitProgress);

    const time = performance.now() * 0.001;

    const scale = smooth(reveal);

    const objects = [
      coreRef.current,
      innerRef.current,
      outerRef.current,
      ringOneRef.current,
      ringTwoRef.current,
      glowRef.current,
    ];

    objects.forEach((object) => {
      if (object) {
        object.scale.setScalar(scale);
      }
    });

    if (spriteRef.current) {
      spriteRef.current.scale.set(
        5 * scale,
        1.25 * scale,
        1
      );

      spriteRef.current.material.opacity = scale;
      spriteRef.current.position.y =
        -1.8 + Math.sin(time * 2) * 0.12 * scale;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = time * 0.2 + orbit * 0.5;
      coreRef.current.rotation.x = Math.sin(time * 0.3) * 0.2;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y = -time * 0.3;
      innerRef.current.rotation.z = time * 0.2;
    }

    if (outerRef.current) {
      outerRef.current.rotation.y = time * 0.15;
    }

    if (ringOneRef.current) {
      ringOneRef.current.rotation.z = time * 0.1;
      ringOneRef.current.material.opacity = 0.45 * scale;
    }

    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z = -time * 0.12;
      ringTwoRef.current.material.opacity = 0.4 * scale;
    }

    const pulse = 0.5 + Math.sin(time * 3) * 0.3;

    if (coreRef.current) {
      coreRef.current.material.opacity =
        (0.4 + pulse * 0.3) * scale;
    }

    if (innerRef.current) {
      innerRef.current.material.opacity =
        (0.6 + pulse * 0.2) * scale;
    }

    if (outerRef.current) {
      outerRef.current.material.opacity =
        (0.3 + pulse * 0.2) * scale;
    }

    if (glowRef.current) {
      glowRef.current.material.opacity = 0.12 * pulse * scale;
    }
  });

  return (
    <group>
      <mesh ref={outerRef}>
        <icosahedronGeometry args={[3, 1]} />
        <meshBasicMaterial
          color={PALETTE.orange}
          wireframe
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={innerRef}>
        <icosahedronGeometry args={[2.2, 2]} />
        <meshBasicMaterial
          color={PALETTE.blue}
          wireframe
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={coreRef}>
        <sphereGeometry args={[1.4, 64, 64]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0}
        />
      </mesh>

      <mesh ref={glowRef} scale={1.3}>
        <sphereGeometry args={[1.4, 64, 64]} />
        <meshBasicMaterial
          color={PALETTE.blue}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh
        ref={ringOneRef}
        rotation-x={Math.PI / 2.5}
      >
        <ringGeometry args={[2.6, 3.2, 96]} />
        <meshBasicMaterial
          color={PALETTE.cyan}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={ringTwoRef}
        rotation-x={Math.PI / 2.5}
        rotation-z={Math.PI / 3}
      >
        <ringGeometry args={[3.4, 4, 96]} />
        <meshBasicMaterial
          color={PALETTE.gold}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>

      <sprite
        ref={spriteRef}
        position={[0, -1.8, 0]}
        scale={[0, 0, 1]}
      >
        <spriteMaterial
          map={brandTexture}
          color="#ffffff"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

// ============================================================
// SPACE BACKGROUND
// ============================================================

function SpaceBackground() {
  const ref = useRef();

  const positions = useMemo(() => {
    const count = 2000;
    const arr = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 200;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 200;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 200;
    }

    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.012;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.12}
        color="#ffffff"
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

// ============================================================
// SCENE BACKGROUND
// ============================================================

function SceneBackground() {
  return null;
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function CollisionExperience() {
  const containerRef = useRef(null);
  const brandingRef = useRef(null);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;

    return window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
  }, []);

  const anim = useRef({
    worldAX: START_X,
    worldBX: END_X,
    worldScale: 1,

    collisionActive: 0,
    shockRadius: 0,

    particlePhase: 0,

    revealProgress: 0,
    orbitProgress: 0,
    brandingOpacity: 0,
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const state = anim.current;

    if (prefersReducedMotion) {
      state.worldAX = 0;
      state.worldBX = 0;
      state.worldScale = 0;
      state.revealProgress = 1;
      state.orbitProgress = 1;
      state.brandingOpacity = 1;

      if (brandingRef.current) {
        brandingRef.current.style.opacity = '1';
      }

      return;
    }

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=300%',
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Overall normalized scroll progress
      timeline.to(
        state,
        {
          particlePhase: 1,
          duration: 1,
          ease: 'none',
        },
        0
      );

      // PHASE 1: APPROACH
      timeline.to(
        state,
        {
          worldAX: 0,
          worldBX: 0,
          duration: 0.15,
          ease: 'power2.in',
        },
        0
      );

      // PHASE 2: COLLISION
      timeline.to(
        state,
        {
          worldScale: 0,
          collisionActive: 1,
          shockRadius: 12,
          duration: 0.10,
          ease: 'power2.out',
        },
        0.15
      );

      // PHASE 3: CLOUD
      timeline.to(
        state,
        {
          collisionActive: 0.5,
          shockRadius: 0,
          duration: 0.20,
          ease: 'none',
        },
        0.25
      );

      // PHASE 4: CLEAR
      timeline.to(
        state,
        {
          collisionActive: 0,
          duration: 0.15,
          ease: 'none',
        },
        0.45
      );

      // PHASE 5: REVEAL
      timeline.to(
        state,
        {
          revealProgress: 1,
          duration: 0.15,
          ease: 'power2.out',
        },
        0.60
      );

      // PHASE 6: ORBIT
      timeline.to(
        state,
        {
          orbitProgress: 1,
          brandingOpacity: 1,
          duration: 0.25,
          ease: 'power1.out',
        },
        0.75
      );

      if (brandingRef.current) {
        gsap.set(brandingRef.current, {
          opacity: 0,
        });

        timeline.to(
          brandingRef.current,
          {
            opacity: 1,
            duration: 0.25,
            ease: 'power2.out',
          },
          0.75
        );
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-full w-full overflow-hidden bg-[#0a0a12]"
    >
      <Canvas
        camera={{
          position: [0, 6, 14],
          fov: 45,
          near: 0.1,
          far: 300,
        }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        frameloop="always"
      >
        <color attach="background" args={[PALETTE.dark]} />

        <ambientLight intensity={0.25} />

        <directionalLight
          position={[10, 15, 10]}
          intensity={1.2}
          color="#ffffff"
        />

        <directionalLight
          position={[-10, -10, -5]}
          intensity={0.4}
          color={PALETTE.teal}
        />

        <directionalLight
          position={[10, -5, -10]}
          intensity={0.3}
          color={PALETTE.orange}
        />

        <SpaceBackground />

        <WorldUpdater anim={anim} side="A">
          <EarthSphere variant="tech" />
        </WorldUpdater>

        <WorldUpdater anim={anim} side="B">
          <EarthSphere variant="creative" />
        </WorldUpdater>

        <Flash anim={anim} />

        <Shockwave anim={anim} />

        <CodeParticles anim={anim} />

        <CodeVerseWorld anim={anim} />
      </Canvas>

      {/* HTML BRANDING OVERLAY */}
      <div
        ref={brandingRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center text-center"
        style={{
          opacity: 0,
          transition: 'none',
        }}
      >
        <div>
          <h1 className="bg-gradient-to-r from-blue-400 via-amber-400 to-blue-400 bg-clip-text text-7xl font-light tracking-tight text-transparent drop-shadow-[0_0_30px_rgba(254,175,118,0.6)] md:text-9xl">
            CODEVERSE
          </h1>

          <p className="mt-4 text-sm uppercase tracking-widest text-slate-300">
            A new digital universe born from collision
          </p>
        </div>
      </div>
    </div>
  );
}
