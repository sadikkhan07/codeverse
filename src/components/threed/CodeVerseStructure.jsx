import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Central floating digital structure representing CodeVerse.
 * A complex geometric node system with connecting lines.
 */
export function CodeVerseStructure({ scale = 1, color = '#468D8B' }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    groupRef.current.rotation.y = time * 0.15;
    groupRef.current.rotation.x = Math.sin(time * 0.5) * 0.1;
  });

  const nodes = [];
  const edges = [];
  const geometry = new THREE.IcosahedronGeometry(1.2 * scale, 1);
  const positions = geometry.attributes.position.array;

  // Create node spheres at vertices
  for (let i = 0; i < positions.length; i += 3) {
    nodes.push([positions[i], positions[i + 1], positions[i + 2]]);
  }

  // Create edges between nearby vertices
  const edgeGeo = new THREE.BufferGeometry();
  const edgeVerts = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.sqrt(
        Math.pow(nodes[i][0] - nodes[j][0], 2) +
        Math.pow(nodes[i][1] - nodes[j][1], 2) +
        Math.pow(nodes[i][2] - nodes[j][2], 2)
      );
      if (d < 2.4 * scale) {
        edgeVerts.push(nodes[i][0], nodes[i][1], nodes[i][2]);
        edgeVerts.push(nodes[j][0], nodes[j][1], nodes[j][2]);
      }
    }
  }
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVerts, 3));

  const edgeMaterial = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.4,
  });

  return (
    <group ref={groupRef}>
      {/* Central core sphere */}
      <mesh>
        <sphereGeometry args={[0.5 * scale, 32, 32]} />
        <meshStandardMaterial
          color={color}
          metalness={0.7}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Node points */}
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.08 * scale, 16, 16]} />
          <meshBasicMaterial color="#F6DAC0" />
        </mesh>
      ))}

      {/* Connecting edges */}
      <line>
        <bufferGeometry attach="geometry" args={[edgeGeo]} />
        <lineBasicMaterial attach="material" color={color} transparent opacity={0.4} />
      </line>
    </group>
  );
}

export default CodeVerseStructure;
