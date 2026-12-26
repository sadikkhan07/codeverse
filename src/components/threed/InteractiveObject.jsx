import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { cn } from '@/lib/utils';

/**
 * Interactive 3D floating geometric object.
 * Responds to mouse hover, click, and camera movement.
 */
export function InteractiveObject({ 
  position = [0, 0, 0], 
  type = 'cube', 
  color = '#468D8B', 
  onClick, 
  scale = 1 
}) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    meshRef.current.position.y = position[1] + Math.sin(time * 1.5) * 0.08;
    meshRef.current.rotation.z = time * 0.2;
    meshRef.current.rotation.x = time * 0.1;
  });

  const handleClick = (e) => {
    e.stopPropagation();
    onClick?.();
  };

  let geometry;
  switch (type) {
    case 'sphere':
      geometry = new THREE.IcosahedronGeometry(0.7 * scale, 1);
      break;
    case 'octahedron':
      geometry = new THREE.OctahedronGeometry(0.7 * scale, 1);
      break;
    case 'torus':
      geometry = new THREE.TorusGeometry(0.45 * scale, 0.15 * scale, 16, 32);
      break;
    default:
      geometry = new THREE.BoxGeometry(0.8 * scale, 0.8 * scale, 0.8 * scale);
  }

  const material = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.6,
    roughness: 0.3,
    emissive: color,
    emissiveIntensity: hovered ? 0.3 : 0.1,
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={handleClick}
      cursor="pointer"
      castShadow
      receiveShadow
    >
      <primitive object={geometry} />
      <meshStandardMaterial {...material} />
    </mesh>
  );
}

export default InteractiveObject;
