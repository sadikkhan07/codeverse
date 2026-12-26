import React, { useRef, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Subtle particle system using THREE.Points.
 * Optimized with BufferGeometry and instanced rendering.
 */
export function ParticleSystem({ count = 400, color = '#468D8B', speed = 0.5 }) {
  const { scene } = useThree();
  const particlesRef = useRef();

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 30;     // x
      pos[i + 1] = (Math.random() - 0.5) * 15; // y
      pos[i + 2] = (Math.random() - 0.5) * 30; // z
    }
    return pos;
  }, [count]);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    size: 0.06,
    color,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(geometry, material);
  particlesRef.current = particles;

  // Animate particles slowly
  React.useEffect(() => {
    if (!particlesRef.current) return;
    const start = performance.now();
    const animate = () => {
      const time = (performance.now() - start) * 0.001 * speed;
      const pos = particlesRef.current.geometry.attributes.position;
      for (let i = 1; i < count * 3; i += 3) {
        pos.needsUpdate = true;
        pos.array[i + 1] += Math.sin(time + i) * 0.005;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      requestAnimationFrame(animate);
    };
    animate();
  }, [count, speed]);

  return <primitive object={particles} />;
}

export default ParticleSystem;
