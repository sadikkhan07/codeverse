import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Animated orbital rings around the central structure.
 */
export function OrbitalRings({ count = 3, radius = 3, speed = 0.3, color = '#468D8B' }) {
  const ringsRef = useRef([]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime() * speed;
    ringsRef.current.forEach((ring, i) => {
      if (!ring) return;
      ring.rotation.z = time + i * 2;
      ring.rotation.x = Math.sin(time * 0.5 + i) * 0.5;
    });
  });

  return (
    <group ref={ringsRef}>
      {Array.from({ length: count }).map((_, i) => {
        const r = radius + i * 1.5;
        const geometry = new THREE.RingGeometry(r - 0.02, r + 0.02, 64);
        const material = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.15 + i * 0.05,
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(geometry, material);
        ring.rotation.x = Math.PI / 2;
        ringsRef.current[i] = ring;
        return <primitive key={i} object={ring} />;
      })}
    </group>
  );
}

export default OrbitalRings;
