import React, {useMemo,useEffect} from 'react';
import * as THREE from 'three';

export function Box({ position, size, color, rotation, name, metalness = 0, roughness = 0.82 }) {
  return <mesh name={name} position={position} rotation={rotation} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
  </mesh>;
}

function random(seed) {
  const value = Math.sin(seed * 127.1 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export function asphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(256, 256);
  for (let i = 0; i < 65536; i++) {
    const n = 87 + Math.floor(random(i) * 30);
    pixels.data.set([n, n + 1, n - 1, 255], i * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(19, 15);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function grassTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const detail = Math.floor(random(i + 711) * 25) - 12;
    const patch = Math.floor(random(Math.floor(i / (size * 8)) * 16 + Math.floor((i % size) / 8)) * 11);
    pixels.data.set([109 + detail + patch, 130 + detail + patch, 77 + (detail + patch) * 0.6, 255], i * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(108, 96);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function Sign({ text, position, rotation = 0, color = '#f4edcc', ink = '#313731',
  width = 2.5, height = 0.64, post = true, fontSize = 66 }) {
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.height = 192;
    c.width = Math.round(c.height * width / height);
    const ctx = c.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.strokeRect(13, 13, c.width - 26, c.height - 26);
    ctx.fillStyle = ink;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, c.width / 2, c.height / 2 + 1, c.width - 36);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [text, color, ink, fontSize, width, height]);
  useEffect(() => () => texture.dispose(), [texture]);

  return <group position={position} rotation-y={rotation}>
    {post && <Box position={[0, -0.72, -0.06]} size={[0.085, 1.63, 0.085]} color="#4f534b" />}
    <Box position={[0, 0, -0.025]} size={[width, height, 0.06]} color={color} />
    <mesh position={[0, 0, 0.008]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  </group>;
}
