import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export function MitsubishiEmblem({ position = [0, .009, .069], scale = 1.03 }) {
  const geometry = useMemo(() => {
    const diamonds = [
      [[0, 0], [-.011, .018], [0, .037], [.011, .018]],
      [[0, 0], [-.021, 0], [-.032, -.018], [-.011, -.018]],
      [[0, 0], [.021, 0], [.032, -.018], [.011, -.018]],
    ];
    const shapes = diamonds.map(points => {
      const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
      shape.closePath();
      return shape;
    });
    return new THREE.ExtrudeGeometry(shapes, {
      depth: .0022, bevelEnabled: true, bevelSize: .0011, bevelThickness: .0011, bevelSegments: 3, steps: 1,
    });
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position={position} scale={scale}>
    <meshPhysicalMaterial color="#dce8ed" emissive="#59666f" emissiveIntensity={.47} metalness={.55} roughness={.29} clearcoat={1} />
  </mesh>;
}
