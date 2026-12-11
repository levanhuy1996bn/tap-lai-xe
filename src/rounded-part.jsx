import React, { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function RoundedPart({ position, size, radius, rotation, color, metalness = 0, roughness = .54, map, bumpMap, bumpScale }) {
  const [x, y, z] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(x, y, z, 2, radius), [x, y, z, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position={position} rotation={rotation} castShadow receiveShadow>
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} map={map} bumpMap={bumpMap} bumpScale={bumpScale} />
  </mesh>;
}
