import React, { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { EXAM_BOUNDS, EXAM_ROUTE, INTERSECTION_CENTER, INTERSECTION_CURBS, OTHER_CLASS_PARKING, OTHER_CLASS_ROADS,
  crossingWarningSignPosition, intersectionStopPoint, pathPoint, pedestrianCrossing, ROAD_HALF_WIDTH, stopSignPosition } from './exam-layout.js';
import { HILL_HALF_WIDTH, HILL_PROFILE, roadHeight } from './courses.js';
import { STOP_TOLERANCE } from './stop-assessment.js';
import { WEATHER } from './driving-settings.js';
import { branchMarkings, JUNCTION_DIRECTION_SIGNS, LESSON_SIGNS, roadSection, WHEEL_TRACK, WHEEL_TRACK_APPROACH,
  WHEEL_TRACK_CONNECTOR, WHEEL_TRACK_JUNCTION, WHEEL_TRACK_SIDE_ROAD, WHEEL_TRACK_SIGNS, WHEEL_TRACK_TURN } from './yard-markings.js';
import {
  CURB_SIZE, HILL_RAIL_OFFSET, HILL_RAIL_WIDTH, parkingKerbs, ROAD_KERBS, START_APPROACH, TRAFFIC_POSTS, TRAINING_OFFICE, YARD_LIGHTS, YARD_PLANTING,
} from './yard-obstacles.js';

const EXAM_ASPHALT = '#b7c2cb';
const BRANCH_ASPHALT = '#89948d';

export function Box({ position, size, color, rotation, metalness = 0, roughness = 0.82 }) {
  return <mesh position={position} rotation={rotation} castShadow receiveShadow>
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
    return map;
  }, [text, color, ink, fontSize, width, height]);
  useEffect(() => () => texture.dispose(), [texture]);

  return <group position={position} rotation-y={rotation}>
    {post && <Box position={[0, -0.72, -0.06]} size={[0.085, 1.63, 0.085]} color="#4f534b" />}
    <Box position={[0, 0, -0.025]} size={[width, height, 0.06]} color={color} />
    <mesh position={[0, 0, 0.008]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  </group>;
}

export function Tree({ x, z, seed, scale }) {
  const tones = ['#566d39', '#647b41', '#7a8946', '#51643b'];
  return <group position={[x, 0, z]} scale={scale}>
    <mesh position={[0, 1.25, 0]} castShadow>
      <cylinderGeometry args={[0.085, 0.17, 2.5, 7]} />
      <meshStandardMaterial color="#675244" />
    </mesh>
    {tones.map((color, i) => <mesh key={color} castShadow receiveShadow
      position={[(random(seed + i) - 0.5) * 1.6, 2.8 + random(seed * 2 + i) * 1.35, (random(seed * 3 + i) - 0.5) * 1.4]}
      scale={[1.15 + i * 0.06, 1.38, 1.13]} rotation-y={seed + i}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>)}
  </group>;
}

function Fence({ x, z, length, yaw = 0 }) {
  const segments = Math.round(length / 1.9);
  const posts = useRef(null);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    for (let i = 0; i <= segments; i++) {
      posts.current.setMatrixAt(i, matrix.makeTranslation(length * (i / segments - 0.5), 0.76, 0));
    }
    posts.current.instanceMatrix.needsUpdate = true;
    posts.current.computeBoundingSphere();
  }, [length, segments]);
  return <group position={[x, 0, z]} rotation-y={yaw}>
    <Box position={[0, 0.11, 0]} size={[length, 0.22, 0.28]} color="#989887" />
    {[0.36, 1.22].map(y =>
      <Box key={y} position={[0, y, 0]} size={[length, 0.055, 0.065]} color="#687263" />)}
    <instancedMesh ref={posts} args={[undefined, undefined, segments + 1]} castShadow receiveShadow>
      <boxGeometry args={[0.065, 1.52, 0.07]} />
      <meshStandardMaterial color="#707568" roughness={0.82} />
    </instancedMesh>
  </group>;
}

function Cone({ x, z }) {
  return <group position={[x, 0, z]}>
    <Box position={[0, 0.035, 0]} size={[0.41, 0.07, 0.41]} color="#3e423b" />
    <mesh position={[0, 0.25, 0]} castShadow>
      <cylinderGeometry args={[0.031, 0.16, 0.43, 16]} />
      <meshStandardMaterial color="#db6a35" />
    </mesh>
    <mesh position={[0, 0.28, 0]}>
      <cylinderGeometry args={[0.081, 0.112, 0.08, 16]} />
      <meshStandardMaterial color="#fff2d6" />
    </mesh>
  </group>;
}

function TrainingOffice({ position = [24.2, 0, -2.1], yaw = -Math.PI / 2 }) {
  return <group position={position} rotation-y={yaw}>
    <Box position={[0, 1.54, 0]} size={[12.5, 3.08, 4.6]} color="#ddd5bf" />
    <Box position={[0, 3.15, 0]} size={[12.9, 0.26, 4.95]} color="#565c4d" />
    <Box position={[0, 0.13, 2.58]} size={[13.1, 0.26, 0.62]} color="#a39e8c" />
    <Box position={[0, 2.33, 2.59]} size={[12.7, 0.12, 1.46]} color="#465347" />
    {[-4.75, -2.05, 0.65, 3.35].map(x => <group key={x} position={[x, 1.33, 2.33]}>
      <Box size={[2.08, 1.34, 0.1]} position={[0, 0, 0]} color="#e9e4d4" />
      <Box size={[1.93, 1.18, 0.11]} position={[0, 0, 0.03]} color="#53686a" metalness={0.15} />
      <Box size={[0.045, 1.19, 0.12]} position={[0, 0, 0.075]} color="#cac8b6" />
    </group>)}
    <Sign text="TRƯỜNG LÁI ẢO" position={[0, 2.73, 2.34]} width={5.25} height={0.59}
      color="#324339" ink="#f3e7b8" />
  </group>;
}

function Area({ zone, color, opacity }) {
  return <mesh position={[(zone.left + zone.right) / 2, 0.008, (zone.top + zone.bottom) / 2]}
    rotation-x={-Math.PI / 2} receiveShadow>
    <planeGeometry args={[zone.right - zone.left, zone.bottom - zone.top]} />
    <meshStandardMaterial color={color} transparent opacity={opacity} depthWrite={false} />
  </mesh>;
}

function GuideRing({ point, height = 0 }) {
  return <mesh position={[point.x, height + 0.027, point.z]} rotation-x={-Math.PI / 2}>
    <ringGeometry args={[0.25, 0.36, 32]} />
    <meshBasicMaterial color="#f9d15a" />
  </mesh>;
}

function bridgeGeometry(pairs) {
  const vertices = [];
  const uvs = [];
  const indices = [];
  pairs.forEach((pair, index) => {
    for (const [x, y, z] of pair) {
      vertices.push(x, y, z);
      uvs.push(x / 13, z / 13);
    }
    if (index) {
      const a = index * 2 - 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function HillBridge({ course, asphalt }) {
  const { stop, start } = course;
  const measurement = useMemo(() => {
    const deck = bridgeGeometry(HILL_PROFILE.map(([x, y]) => [[x, y + 0.012, -HILL_HALF_WIDTH], [x, y + 0.012, HILL_HALF_WIDTH]]));
    const walls = [-1, 1].map(side => bridgeGeometry(HILL_PROFILE.map(([x, y]) => {
      const edge = side * HILL_HALF_WIDTH;
      return [[x, y + 0.012, edge], [x, -0.005, edge + side * 0.46]];
    })));
    return { deck, walls };
  }, []);
  useEffect(() => () => {
    measurement.deck.dispose();
    measurement.walls.forEach(wall => wall.dispose());
  }, [measurement]);

  const spans = HILL_PROFILE.slice(1).map(([x, y], i) => {
    const [fromX, fromY] = HILL_PROFILE[i];
    return { x: (x + fromX) / 2, y: (y + fromY) / 2, length: Math.hypot(x - fromX, y - fromY),
      pitch: Math.atan2(y - fromY, x - fromX) };
  });
  return <group position={[stop.x, 0, start.z]}>
    <mesh geometry={measurement.deck} receiveShadow>
      <meshStandardMaterial map={asphalt} color={EXAM_ASPHALT} roughness={0.98} side={THREE.DoubleSide} />
    </mesh>
    {measurement.walls.map((wall, i) => <mesh key={i} geometry={wall} receiveShadow>
      <meshStandardMaterial color="#a29b85" roughness={1} side={THREE.DoubleSide} />
    </mesh>)}
    {[-1, 1].map(side => <group key={side}>
      {spans.map(span => <group key={span.x} position={[span.x, span.y, side * HILL_RAIL_OFFSET]} rotation-z={span.pitch}>
        <Box position={[0, 0.092, 0]} size={[span.length, 0.17, HILL_RAIL_WIDTH]} color="#ccc6ae" />
        <Box position={[0, 0.026, -side * 0.34]} size={[span.length, 0.009, 0.10]} color="#eee9d5" />
        {[0.43, 0.69].map(height => <Box key={height} position={[0, height, 0]} size={[span.length + 0.027, 0.055, 0.055]}
          color={height > 0.5 ? '#406760' : '#668880'} metalness={0.2} />)}
      </group>)}
      {[-7.8, -5.5, -3.25, -1, 1, 3, 5, 7, 9, 10.8].map((x, i) => <group key={x}
        position={[x, roadHeight(course, stop.x + x, start.z), side * HILL_RAIL_OFFSET]}>
        <Box position={[0, 0.396, 0]} size={[0.076, 0.64, 0.076]} color="#355b55" metalness={0.2} />
        <Box position={[0, 0.54, -side * 0.045]} size={[0.080, 0.075, 0.018]} color={i % 2 ? '#99a9a0' : '#f1c46d'} />
      </group>)}
    </group>)}
  </group>;
}

function StopMarkings({ course, guides, asphalt }) {
  const { stop, zone, start, gates } = course;
  const hill = stop.type === 'hill';
  const center = (zone.top + zone.bottom) / 2;
  const width = zone.bottom - zone.top;
  const height = roadHeight(course, stop.x, center);
  const rotation = [0, 0, Math.atan2(roadHeight(course, stop.x + 0.15, center) - height, 0.15)];
  const markX = stop.x - STOP_TOLERANCE / 2;
  const railCenter = gates ? start.z : 0;
  const railHalfWidth = gates ? ROAD_HALF_WIDTH + 0.9 : 13.7;
  const railLength = 2 * railHalfWidth;

  return <>
    {hill && <HillBridge course={course} asphalt={asphalt} />}
    <Box position={[stop.x, height + 0.024, center]} size={[0.14, 0.015, hill ? 6.15 : width]} rotation={rotation} color="#fbf5df" />
    {!gates && <Sign text="DỪNG XE" position={[stop.x, height + 1.05, zone.top - 0.65]} rotation={-Math.PI / 2}
      width={1.52} height={0.52} color="#fff3df" ink="#a23729" />}
    {gates && (hill || stop.type === 'rail') && <RoadsideSign {...stopSignPosition(course)} kind="stop" />}
    {stop.type === 'pedestrian' && Array.from({ length: 6 }, (_, i) => <Box key={i}
      position={[stop.x + 2.05, 0.016, zone.top - 0.2 + i * 0.84]}
      size={[1.9, 0.012, 0.47]} color="#f1efdb" />)}
    {stop.type === 'rail' && <>
      {gates && <RoadLabel text="DỪNG" x={stop.x - 1.17} z={start.z} rotation={-Math.PI / 2} width={2.2} length={0.72} />}
      <Area zone={{ left: stop.x + 4.72, right: stop.x + 7.1, top: railCenter - railHalfWidth, bottom: railCenter + railHalfWidth }} color="#786d58" opacity={0.64} />
      {Array.from({ length: Math.floor(railLength / 1.04) }, (_, i) => <Box key={i}
        position={[stop.x + 5.83, 0.02, railCenter - railHalfWidth + 0.65 + i * 1.04]}
        size={[2.12, 0.022, 0.19]} color="#605449" />)}
      {[5.1, 6.55].map(offset => <Box key={offset} position={[stop.x + offset, 0.038, railCenter]}
        size={[0.095, 0.034, railLength]} color="#404846" />)}
      {gates && <RoadsideSign {...crossingWarningSignPosition(course)} kind="rail" />}
      {gates && [-1, 1].map(side => <Box key={side} position={[stop.x - 3.6, 0.023, start.z + side * (ROAD_HALF_WIDTH - 0.18)]}
        size={[8.3, 0.012, 0.095]} color="#ebe5d4" />)}
    </>}
    {!gates && <Box position={[stop.exit, 0.019, center]} size={[0.1, 0.013, width]} color="#ede8d5" />}
    {guides && <>
      <Box position={[markX, roadHeight(course, markX, center) + 0.02, center]}
        size={[STOP_TOLERANCE - 0.15, 0.018, width - 0.12]} color="#dbb550" rotation={rotation} />
      <GuideRing point={{ x: markX, z: start.z }} height={roadHeight(course, markX, start.z)} />
    </>}
  </>;
}

function CourseMarkings({ course, guides, asphalt }) {
  const { zone, finish, sign, staging, turn, focus, entry, start, gates, stop } = course;
  return <>
    {!stop && !gates && <Area zone={zone} color={finish ? '#7b9bab' : '#74927e'} opacity={finish ? 0.5 : 0.22} />}
    {course.lines.map(line => <Box key={line.id} position={[line.x, 0.015, line.z]}
      size={[line.width, 0.012, line.length]} color="#f8f1d9" />)}
    {!gates && <Sign text={course.title.toLocaleUpperCase('vi')} position={[sign.x, 1.05, sign.z]} rotation={sign.yaw} />}
    {gates && <Box position={[gates.entry, 0.021, (gates.top + gates.bottom) / 2]}
      size={[0.12, 0.012, 3.15]} color="#efc650" />}
    {gates && !stop && <Box position={[gates.exit, 0.021, (gates.top + gates.bottom) / 2]}
      size={[0.12, 0.012, 3.15]} color="#e6eddf" />}
    {stop ? <StopMarkings course={course} guides={guides} asphalt={asphalt} /> : finish ? <>
      {!gates && <>
        <Area zone={finish} color="#819d80" opacity={0.29} />
        <Box position={[finish.left, 0.018, (finish.top + finish.bottom) / 2]} size={[0.13, 0.012, finish.bottom - finish.top]}
          color="#e1e7cf" />
        <Sign text="DỪNG XE" position={[finish.left + 0.3, 1, finish.bottom + 0.7]} rotation={-Math.PI / 2}
          width={1.4} height={0.45} />
      </>}
      {!gates && [zone.left, zone.right].map(x => <Cone key={x} x={x} z={zone.bottom + 0.95} />)}
    </> : !gates && <>
      <Cone x={zone.left - 0.53} z={zone.bottom + 0.3} />
      <Cone x={zone.right + 0.53} z={zone.bottom + 0.3} />
    </>}
    {guides && !stop && (finish ? <>
      <GuideRing point={entry} />
      {Array.from({ length: 20 }, (_, i) => <Box key={i} position={[start.x + 0.8 + i * 0.92, 0.023, course.axis]}
        size={[0.45, 0.012, 0.07]} color="#edc861" />)}
    </> : <>
      <Sign text="ĐIỂM CĂN" position={[staging.x + 0.05, 0.88, -7.45]}
        rotation={-Math.PI / 2} width={1.66} height={0.42} color="#f2cb58" />
      <GuideRing point={staging} />
      <Box position={[staging.x, 0.022, staging.z]} size={[0.1, 0.02, 2.55]} color="#eac059" />
      {turn ? <GuideRing point={turn} /> : Array.from({ length: 8 }, (_, i) => <Box key={i}
        position={[focus.x, 0.021, 1.14 + i * 0.72]} size={[0.065, 0.012, 0.31]} color="#dfc264" />)}
    </>)}
  </>;
}

export function RoadStrip({ stage, center = 0, halfWidth = ROAD_HALF_WIDTH, height = 0.006, color, texture }) {
  const geometry = useMemo(() => {
    const vertices = [];
    const indices = [];
    const uvs = [];
    stage.points.forEach((p, index) => {
      const before = stage.points[Math.max(0, index - 1)];
      const after = stage.points[Math.min(stage.points.length - 1, index + 1)];
      const angle = Math.atan2(after.z - before.z, after.x - before.x);
      for (const offset of [center - halfWidth, center + halfWidth]) {
        const x = p.x - Math.sin(angle) * offset;
        const z = p.z + Math.cos(angle) * offset;
        vertices.push(x, height, z);
        uvs.push(x / 13, z / 13);
      }
      if (index) indices.push(index * 2 - 2, index * 2 - 1, index * 2, index * 2 - 1, index * 2 + 1, index * 2);
    });
    const strip = new THREE.BufferGeometry();
    strip.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    strip.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    strip.setIndex(indices);
    strip.computeVertexNormals();
    return strip;
  }, [stage, center, halfWidth, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial color={color} map={texture} roughness={0.98} side={THREE.DoubleSide} />
  </mesh>;
}

function TransverseMark({ stage, at, point = pathPoint(stage, at), width = ROAD_HALF_WIDTH * 2, color = '#e9e9dc' }) {
  const { x, z, angle } = point;
  return <Box position={[x, 0.031, z]} size={[0.16, 0.012, width]} rotation={[0, -angle, 0]} color={color} />;
}

const PRACTICE_HILL_ROAD = { points: [{ x: -16, z: -5.1 }, { x: 19, z: -5.1 }] };
const CURVE_GUIDE_END = 14;
const FINISH_APPROACH = EXAM_ROUTE.at(-2);
const FINISH_ROAD = { points: [...FINISH_APPROACH.points, ...EXAM_ROUTE.at(-1).points.slice(1)] };
const ROAD_JOINTS = EXAM_ROUTE.slice(1, -1).flatMap((next, index) => {
  const previous = EXAM_ROUTE[index];
  const turn = pathPoint(next, 0).angle - pathPoint(previous, previous.length).angle;
  if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < 0.025) return [];
  return [{ points: [...roadSection(previous, previous.length - 2.5).points, ...roadSection(next, 0, 2.5).points.slice(1)] }];
});

const CLASS_LANE_EDGES = OTHER_CLASS_ROADS.map(stage => {
  const { edges, label } = branchMarkings(stage);
  return { edges: edges.map(({ start, end, offset }) => ({ line: roadSection(stage, start, end), offset })), label };
});
const CURVE_LANE_EDGES = roadSection(EXAM_ROUTE.find(stage => stage.kind === 'curves'), CURVE_GUIDE_END);

function DirectionArrow({ x, z, angle, turn, scale = 1 }) {
  const shape = useMemo(() => {
    const arrow = new THREE.Shape();
    if (turn) {
      const side = turn === 'left' ? 1 : -1;
      const outline = [[-0.9, -0.1], [0.03, -0.1], [0.34, 0.22], [0.18, 0.22],
        [0.59, 0.79], [0.85, 0.22], [0.59, 0.22], [0.19, -0.3], [-0.9, -0.3]];
      outline.forEach(([x, y], i) => i ? arrow.lineTo(x, y * side) : arrow.moveTo(x, y * side));
      arrow.closePath();
      return arrow;
    }
    arrow.moveTo(-0.71, -0.12);
    arrow.lineTo(0.13, -0.12);
    arrow.lineTo(0.13, -0.32);
    arrow.lineTo(0.72, 0);
    arrow.lineTo(0.13, 0.32);
    arrow.lineTo(0.13, 0.12);
    arrow.lineTo(-0.71, 0.12);
    arrow.closePath();
    return arrow;
  }, [turn]);
  return <group position={[x, 0.029, z]} rotation-y={-angle} scale={scale}>
    <mesh rotation-x={-Math.PI / 2}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color="#f5f1e4" />
    </mesh>
  </group>;
}

const WHEEL_TRACK_EDGE_SECTIONS = [
  roadSection(WHEEL_TRACK_APPROACH, WHEEL_TRACK_TURN - 7.5, WHEEL_TRACK_TURN + 2.5),
  roadSection(WHEEL_TRACK_APPROACH, WHEEL_TRACK_APPROACH.length - 23),
  WHEEL_TRACK,
];

function WheelTrackGuidance({ licence, texture }) {
  const geometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(WHEEL_TRACK_JUNCTION.flatMap(({ x, z }) => [x, 0.0056, z]), 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(WHEEL_TRACK_JUNCTION.flatMap(({ x, z }) => [x / 13, z / 13]), 2));
    geometry.setIndex(WHEEL_TRACK_JUNCTION.slice(2).flatMap((_, i) => [0, i + 2, i + 1]));
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const turnLabel = pathPoint(WHEEL_TRACK_APPROACH, WHEEL_TRACK_TURN - 1.4);
  const entryLabel = pathPoint(WHEEL_TRACK_APPROACH, WHEEL_TRACK_APPROACH.length - 20);
  return <>
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color={EXAM_ASPHALT} map={texture} roughness={0.98} side={THREE.DoubleSide} />
    </mesh>
    {WHEEL_TRACK_EDGE_SECTIONS.map((stage, index) => <React.Fragment key={index}>
      {[-1, 1].map(side => <RoadStrip key={side} stage={stage} center={side * (ROAD_HALF_WIDTH - 0.16)}
        halfWidth={0.055} height={0.021} color="#e9e8e0" />)}
    </React.Fragment>)}
    {WHEEL_TRACK_SIGNS.map(({ x, z, rotation }, index) => <Sign key={x}
      text={index === 0 ? `04  ${licence}  ←  VỆT BÁNH` : `04  ${licence}  ·  VỆT BÁNH`}
      position={[x, 1.84, z]} rotation={rotation} width={3.25} height={0.75}
      color="#254743" ink="#fff0c3" fontSize={82} />)}
    {[turnLabel, entryLabel].map(({ x, z, angle }) => <RoadLabel key={x + ',' + z} text={licence}
      x={x} z={z} rotation={-angle - Math.PI / 2} width={1.85} length={1.35} />)}
    <DirectionArrow {...pathPoint(WHEEL_TRACK_APPROACH, WHEEL_TRACK_TURN - 4)} turn="left" scale={1.32} />
    <DirectionArrow {...pathPoint(WHEEL_TRACK_APPROACH, WHEEL_TRACK_APPROACH.length - 10.5)} scale={1.24} />
  </>;
}

function LessonSigns({ profile }) {
  return <>
    {LESSON_SIGNS.map(({ id, text, x, z, rotation }) => {
      const number = profile.courses.findIndex(course => course.id === id) + 1;
      if (!number) return null;
      return <Sign key={id} text={`${String(number).padStart(2, '0')}  ${text}`} position={[x, 1.84, z]}
        rotation={rotation} width={3.5} height={0.74} color="#254743" ink="#fff0c3" fontSize={75} />;
    })}
    {JUNCTION_DIRECTION_SIGNS.map(({ id, text, x, z, rotation }) =>
      <Sign key={id} text={text} position={[x, 1.84, z]} rotation={rotation}
        width={3.5} height={0.74} color="#254743" ink="#fff0c3" fontSize={75} />)}
  </>;
}

function SpeedLaneLabels({ stage, scale = 1 }) {
  return [[11, 'TĂNG TỐC'], [36, 'GIẢM TỐC']].map(([at, text]) => {
    const { x, z, angle } = pathPoint(stage, at);
    return <RoadLabel key={text} text={text} x={x} z={z} rotation={-angle - Math.PI / 2}
      width={3.3 * scale} length={0.82 * scale} />;
  });
}

function FinishMarkings({ stage }) {
  const { x, z, angle } = pathPoint(stage, stage.finishAt - 2);
  return <>
    <TransverseMark stage={stage} at={stage.finishAt} />
    <RoadLabel text="KẾT THÚC" x={x} z={z} rotation={-angle - Math.PI / 2} width={3.2} length={1.12} />
  </>;
}

function CurveEntranceMarkings({ stage }) {
  const { x, z, angle } = pathPoint(stage, 2);
  return <>
    <TransverseMark stage={stage} at={0} width={3.15} color="#efc650" />
    <RoadLabel text="CHỮ S" x={x} z={z} rotation={-angle - Math.PI / 2} width={2.6} length={0.72} />
    <DirectionArrow {...pathPoint(stage, 7)} />
    <DirectionArrow {...pathPoint(stage, 20)} turn="right" />
  </>;
}

function StartApproach({ texture }) {
  return <>
    <RoadStrip stage={START_APPROACH} texture={texture} color={EXAM_ASPHALT} />
    <RoadLabel text="XUẤT PHÁT" x={-77.7} z={66} rotation={-Math.PI / 2} width={3.2} length={1.12} />
    <DirectionArrow x={-72.8} z={66} angle={0} />
    {[-1, 1].map(side => <React.Fragment key={side}>
      <Box position={[-69, 0.015, 66 + side * 3.36]} size={[40, 0.012, 0.09]} color="#eae6d7" />
    </React.Fragment>)}
    <FlowerBed x={-70.5} z={73.2} radius={2.1} seed={24} />
    <Sign text="TUYẾN THI →" position={[-69.2, 1.65, 60.9]} rotation={-Math.PI / 2}
      width={2.2} color="#efcc76" ink="#283c35" />
  </>;
}

export function RoadLabel({ text, x, z, rotation = 0, width = 1.8, length = 1.8 }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.height = 128;
    canvas.width = Math.round(canvas.height * width / length);
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f5efd9';
    ctx.fillText(text, canvas.width / 2, 65, canvas.width - 12);
    const label = new THREE.CanvasTexture(canvas);
    label.colorSpace = THREE.SRGBColorSpace;
    return label;
  }, [text, width, length]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={[x, 0.036, z]} rotation-y={rotation}>
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[width, length]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  </group>;
}

function CourseKerbs() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    ROAD_KERBS.forEach(({ x, z, angle, color: paint }, index) => {
      transform.position.set(x, 0.062, z);
      transform.rotation.y = -angle;
      transform.updateMatrix();
      ref.current.setMatrixAt(index, transform.matrix);
      ref.current.setColorAt(index, color.set(paint));
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[undefined, undefined, ROAD_KERBS.length]} receiveShadow>
    <boxGeometry args={CURB_SIZE} />
    <meshStandardMaterial roughness={0.87} />
  </instancedMesh>;
}

function FlowerBed({ x, z, radius = 1, seed = 0 }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 0.06, 0]} receiveShadow>
      <cylinderGeometry args={[radius, radius, 0.12, 24]} />
      <meshStandardMaterial color="#beb69e" roughness={0.89} />
    </mesh>
    <mesh position={[0, 0.121, 0]}>
      <cylinderGeometry args={[radius - 0.12, radius - 0.12, 0.038, 24]} />
      <meshStandardMaterial color="#4d5940" />
    </mesh>
    {Array.from({ length: 7 }, (_, i) => {
      const angle = i * Math.PI * 2 / 7;
      return <mesh key={i} position={[Math.cos(angle) * radius * 0.54, 0.23, Math.sin(angle) * radius * 0.54]}
        scale={[1.05, 0.72 + random(seed + i) * 0.4, 1.05]}>
        <icosahedronGeometry args={[radius * 0.25, 1]} />
        <meshStandardMaterial color={['#73894f', '#9caa60', '#dfbd64', '#819659'][(i + seed) % 4]} />
      </mesh>;
    })}
  </group>;
}

function Zebra({ x, z, angle = 0, width = 7.35, depth = 1.52, count = 9 }) {
  return <group position={[x, 0.024, z]} rotation-y={-angle}>
    {Array.from({ length: count }, (_, i) => <Box key={i}
      position={[0, 0, width * ((i + 0.5) / count - 0.5)]}
      size={[depth, 0.012, width / count * 0.59]} color="#f3efe3" />)}
  </group>;
}

function RoadsideSign({ x, z, rotation, kind = 'pedestrian' }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (kind === 'pedestrian') {
      ctx.fillStyle = '#235b78';
      ctx.fillRect(0, 0, 160, 160);
    }
    ctx.fillStyle = '#fff9eb';
    ctx.beginPath();
    ctx.moveTo(80, 19);
    ctx.lineTo(145, 132);
    ctx.lineTo(15, 132);
    ctx.closePath();
    ctx.fill();
    if (kind === 'rail') {
      ctx.strokeStyle = '#b6322c';
      ctx.lineWidth = 11;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.fillStyle = '#252f34';
      ctx.fillRect(61, 76, 38, 33);
      ctx.fillStyle = '#fff9eb';
      ctx.fillRect(68, 82, 24, 9);
      ctx.fillStyle = '#252f34';
      ctx.fillRect(51, 113, 58, 4);
    } else if (kind === 'stop') {
      ctx.clearRect(0, 0, 160, 160);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (2 * i + 1) * Math.PI / 8;
        const x = 80 + 74 * Math.cos(angle);
        const y = 80 + 74 * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = '#b32e2a';
      ctx.fill();
      ctx.strokeStyle = '#fff9eb';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#fff9eb';
      ctx.font = 'bold 38px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('STOP', 80, 82);
    } else {
      ctx.fillStyle = '#24323a';
      ctx.beginPath();
      ctx.arc(85, 56, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#24323a';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      for (const points of [[[83, 69], [77, 87], [66, 113]], [[77, 87], [90, 98], [96, 114]], [[66, 89], [82, 70], [91, 84], [100, 89]]]) {
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.stroke();
      }
      ctx.fillRect(44, 120, 72, 4);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [kind]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={[x, 1.72, z]} rotation-y={rotation}>
    <Box position={[0, -0.7, -0.055]} size={[0.085, 2, 0.085]} color="#586864" />
    <mesh position={[0, 0, 0.008]}>
      <planeGeometry args={[0.72, 0.72]} />
      <meshStandardMaterial map={texture} roughness={0.72} transparent alphaTest={0.5} side={THREE.DoubleSide} />
    </mesh>
  </group>;
}

function PedestrianCourse({ stage }) {
  const { x, depth, center, signs, width } = pedestrianCrossing(stage);
  const { stop } = stage.course;
  return <>
    <Box position={[stop.x, 0.023, center]} size={[0.24, 0.012, width]} color="#f9f5e9" />
    <Zebra x={x} z={center} width={width} depth={depth} count={10} />
    <RoadLabel text="NHƯỜNG ĐƯỜNG" x={stop.x - 1.16} z={center} rotation={-Math.PI / 2} width={4.5} length={0.9} />
    {[-1, 1].map(side => {
      const edge = center + side * ROAD_HALF_WIDTH;
      return <group key={side}>
        <Box position={[x, 0.038, edge + side * 0.93]} size={[depth + 0.62, 0.076, 1.94]} color="#c8c2ae" />
        <Box position={[x, 0.038, edge + side * 0.38]} size={[depth - 0.22, 0.082, 0.36]} color="#c7944e" />
        <Box position={[stop.x - 3.65, 0.023, edge - side * 0.18]} size={[6.5, 0.012, 0.095]} color="#ebe5d4" />
        <Box position={[x + 4.05, 0.023, edge - side * 0.18]} size={[5.2, 0.012, 0.095]} color="#ebe5d4" />
      </group>;
    })}
    {signs.map(sign => <RoadsideSign key={sign.z} {...sign} />)}
    <RoadsideSign {...crossingWarningSignPosition(stage.course)} kind="stop" />
  </>;
}

function ExamCourseMarkings({ stage, asphalt, inactive }) {
  const { course, frame, entry, exit, bays } = stage;
  const gates = { entry, exit, top: -8.8, bottom: -1.4 };
  const vertical = stage.lesson === 7;
  return <group position={[frame.x, 0, frame.z]} rotation-y={-frame.angle}>
    <group position-z={5.1}>
      {bays ? <>
        <Area zone={{ left: entry, right: exit, top: -4.83, bottom: vertical ? 5.2 : 3.8 }} color="#5f625d" opacity={1} />
        {!vertical && <Box position={[(entry + exit) / 2, 0.019, 3.67]} size={[exit - entry, 0.034, 0.24]} color="#464946" />}
        {parkingKerbs(stage).map(({ x, z, color }) =>
          <Box key={x} position={[x, 0.061, z]} size={[2.12, 0.122, 0.23]} color={color} />)}
        {Array.from({ length: Math.floor((exit - entry) / 5) }, (_, i) =>
          <Box key={i} position={[entry + 2.5 + i * 5, 0.023, -3.05]} size={[1.65, 0.012, 0.08]} color="#d4d7c9" />)}
        {bays.map(bay => <React.Fragment key={bay.bay}>
          <Box position={[(bay.zone.left + bay.zone.right) / 2, 0.005, (bay.zone.top + bay.zone.bottom) / 2]}
            size={[bay.zone.right - bay.zone.left, 0.016, bay.zone.bottom - bay.zone.top]} color="#898e82" />
          {bay.lines.map(line => <Box key={line.id} position={[line.x, 0.026, line.z]}
            size={[line.width, 0.012, line.length]} color="#f8f1d9" />)}
          <RoadLabel text={'Ô ' + bay.bay} x={(bay.zone.left + bay.zone.right) / 2}
            z={(bay.zone.top + bay.zone.bottom) / 2} rotation={frame.angle} />
        </React.Fragment>)}
        {!inactive && [entry, exit].map((x, i) => <Box key={x} position={[x, 0.025, -5.1]}
          size={[0.14, 0.012, 7.4]} color={i === 0 ? '#efc650' : '#e6eddf'} />)}
      </> : course.stop?.type === 'pedestrian' ? <PedestrianCourse stage={stage} />
        : <CourseMarkings course={{ ...course, gates }} guides={false} asphalt={asphalt} />}
    </group>
  </group>;
}

const YARD_BEDS = [[-78, -62, 0.92], [-42, -63, 1.15], [-24, -62, 1.12], [-36, 19, 1.1], [-53, 19, 1.2],
  [11, -29, 1.15], [27, -49, 1.04], [43, -52, 1.36], [60, -52, 1.2], [32, 53, 1.2], [-33, 59, 1.15]];

function YardPlanting() {
  return YARD_PLANTING.map(([x, z], i) => <group key={x + ',' + z}>
    <Tree x={x} z={z} seed={i + 27} scale={0.82 + random(i + 70) * 0.68} />
    <mesh position={[x + 2.4, 0.38, z + 0.8]} scale={[1.22, 0.65, 0.85]}>
      <icosahedronGeometry args={[0.82, 1]} />
      <meshStandardMaterial color={i % 2 ? '#728755' : '#687c4b'} roughness={1} />
    </mesh>
  </group>);
}

function YardLight({ x, z }) {
  return <group position={[x, 0, z]}>
    <Box position={[0, 0.19, 0]} size={[0.43, 0.38, 0.43]} color="#aaa994" />
    <Box position={[0, 2.62, 0]} size={[0.11, 5.23, 0.11]} color="#6e7e75" metalness={0.24} />
    <Box position={[0, 5.22, 0]} size={[1.40, 0.105, 0.11]} color="#6e7e75" metalness={0.24} />
    {[-0.64, 0.64].map(side => <Box key={side} position={[side, 5.18, 0]} size={[0.33, 0.15, 0.27]} color="#d8d8b9" />)}
  </group>;
}

function TrafficPost({ x, z, rotation, light }) {
  return <group position={[x, 0, z]} rotation-y={rotation}>
    <Box position={[0, 0.15, 0]} size={[0.36, 0.30, 0.37]} color="#b7b4a6" />
    <Box position={[0, 1.46, 0]} size={[0.105, 2.92, 0.105]} color="#a6b0ab" />
    <Box position={[0, 2.34, 0.03]} size={[0.46, 0.97, 0.15]} color="#202829" />
    {[2.72, 2.45, 2.18].map(y => <Box key={y} position={[0, y, 0.16]}
      size={[0.25, 0.04, 0.16]} color="#202829" />)}
    {['red', 'amber', 'green'].map((color, index) => <mesh key={color} position={[0, 2.61 - index * 0.27, 0.112]}>
      <circleGeometry args={[0.092, 20]} />
      <meshBasicMaterial color={light?.color === color ? color === 'red' ? '#ff3b31' : '#65ff8d' : '#46544f'} />
    </mesh>)}
    <Sign text={String(light.seconds).padStart(2, '0')} position={[0, 3.15, 0.08]} width={0.96} height={0.57} post={false} fontSize={132}
      color="#202829" ink={light.color === 'red' ? '#ff796a' : '#9bffae'} />
  </group>;
}

const NIGHT_LAMPS = [[-61, 58], [-27, 58], [9, 57], [-71, -62], [-34, -63],
  [-39, 15], [-65, 15], [46, -56], [66, -53]];

const Surroundings = memo(function Surroundings({ scenery, fullYard }) {
  return <group>
    {Array.from({ length: 20 }, (_, i) => {
      const angle = Math.PI * 2 * i / 20;
      const radius = fullYard
        ? Math.min(104 / Math.abs(Math.cos(angle)), 95 / Math.abs(Math.sin(angle)))
        : 36;
      const distance = radius + 8 + random(i + 91) * 16;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      if (scenery === 'city') {
        const height = 5 + random(i + 8) * 18;
        return <group key={i} position={[x, 0, z]} rotation-y={angle}>
          <Box position={[0, height / 2, 0]} size={[8.5, height, 6.6]} color={i % 2 ? '#909995' : '#b8b1a2'} />
          {Array.from({ length: Math.floor(height / 3) }, (_, floor) =>
            <Box key={floor} position={[0, 2 + floor * 3, -3.32]} size={[6.2, 1, .06]} color="#657f87" />)}
        </group>;
      }
      if (scenery === 'highlands') return <mesh key={i} position={[x * 1.15, -1.2, z * 1.15]}
        scale={[17, 9 + random(i + 23) * 22, 18]}>
        <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={i % 2 ? '#778c77' : '#597364'} />
      </mesh>;
      return <mesh key={i} position={[x, -0.54, z]} scale={[12, .62, 8]} rotation-y={angle}>
        <boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={i % 2 ? '#8f9d59' : '#acaa70'} />
      </mesh>;
    })}
  </group>;
});

export function YardLighting({ weather, fullYard, scale = 1 }) {
  const light = WEATHER[weather];
  const night = weather === 'night';
  return <>
    <color attach="background" args={[light.sky]} />
    <fog attach="fog" args={[light.fog, fullYard ? 78 : 28, fullYard ? 180 : 100]} />
    <hemisphereLight args={['#f2f5f1', '#77755a', light.ambient]} />
    <directionalLight position={fullYard ? light.position : light.position.map(value => value * .38)}
      intensity={light.sun} color={light.tint} castShadow={!fullYard && !night}
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-26} shadow-camera-right={26}
      shadow-camera-top={23} shadow-camera-bottom={-22} shadow-normalBias={0.03} shadow-bias={-0.00018} />
    {night && (fullYard ? NIGHT_LAMPS : [[-10, -10], [0, 8], [13, -10]]).map(([x,z]) =>
      <pointLight key={x + ',' + z} position={[x * scale, 4.9, z * scale]} args={['#ffedc2', 105, 28 * scale, 2]} />)}
  </>;
}

const ExamYard = memo(function ExamYard({ northSouth, eastWest, seconds, weather, scenery, profile }) {
  const asphalt = useMemo(asphaltTexture, []);
  const grass = useMemo(grassTexture, []);
  useEffect(() => () => { asphalt.dispose(); grass.dispose(); }, [asphalt, grass]);
  const lights = [{ color: northSouth, seconds }, { color: eastWest, seconds }];
  const { left, right, top, bottom } = EXAM_BOUNDS;
  const center = (left + right) / 2;
  const middle = (top + bottom) / 2;
  return <>
    <YardLighting weather={weather} fullYard scale={profile.scale} />
    <group scale={[profile.scale, 1, profile.scale]}>
    <Surroundings scenery={scenery} fullYard />
    <Box position={[center, -0.28, middle]} size={[right - left + 67, 0.45, bottom - top + 67]} color="#668052" />
    <mesh position={[center, -0.05, middle]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[right - left + 67, bottom - top + 67]} />
      <meshStandardMaterial map={grass} roughness={1} />
    </mesh>
    <Fence x={center} z={top} length={right - left} />
    <Fence x={center} z={bottom} length={right - left} />
    <Fence x={left} z={middle} length={bottom - top} yaw={Math.PI / 2} />
    <Fence x={right} z={middle} length={bottom - top} yaw={Math.PI / 2} />
    {Array.from({ length: 38 }, (_, i) => {
      const x = left + (i % 19) * 10.5;
      const z = (i < 19 ? top - 4 : bottom + 4) + random(i) * 2;
      return <Tree key={i} x={x} z={z} seed={i + 5} scale={0.8 + random(i + 20) * 0.5} />;
    })}
    <TrainingOffice position={[TRAINING_OFFICE.x, 0, TRAINING_OFFICE.z]} yaw={0} />
    <YardPlanting />
    {YARD_BEDS.map(([x, z, radius], i) => <FlowerBed key={x + ',' + z} x={x} z={z} radius={radius} seed={i} />)}
    {YARD_LIGHTS.map(([x, z]) => <YardLight key={x} x={x} z={z} />)}
    <StartApproach texture={asphalt} />
    <WheelTrackGuidance licence={profile.id} texture={asphalt} />
    <LessonSigns profile={profile} />
    {ROAD_JOINTS.map((stage, index) => <RoadStrip key={index} stage={stage} color={EXAM_ASPHALT} texture={asphalt} />)}
    <CourseKerbs />
    <mesh position={[INTERSECTION_CENTER.x, 0.013, INTERSECTION_CENTER.z]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[11.3, 11.3]} />
      <meshStandardMaterial map={asphalt} color={EXAM_ASPHALT} roughness={0.97} />
    </mesh>
    <Zebra x={0} z={-6.25} angle={Math.PI / 2} />
    <Zebra x={0} z={-13.75} angle={Math.PI / 2} />
    <Zebra x={-4.5} z={-10} angle={0} />
    <Zebra x={4.5} z={-10} angle={0} />
    {Array.from({ length: 30 }, (_, i) => -43.5 + i * 3).filter(x => Math.abs(x) > 8).map(x => <Box key={x} position={[x, 0.022, INTERSECTION_CENTER.z]}
      size={[1.35, 0.012, 0.10]} color="#e8e6d9" />)}
    {TRAFFIC_POSTS.map(([x, z, rotation, axis]) => <TrafficPost key={x + ',' + z} x={INTERSECTION_CENTER.x + x}
      z={INTERSECTION_CENTER.z + z} rotation={rotation} light={lights[axis]} />)}
    {INTERSECTION_CURBS.map(({ x, z, halfSize }) => <group key={x + ',' + z}>
      <Box position={[x, 0.06, z]} size={[halfSize * 2, 0.12, halfSize * 2]} color="#a8a393" />
      <FlowerBed x={x} z={z} radius={halfSize * 0.79} />
    </group>)}
    {OTHER_CLASS_ROADS.map((stage, i) => {
      const { edges, label } = CLASS_LANE_EDGES[i];
      const touchesWheelTrack = stage === WHEEL_TRACK_CONNECTOR || stage === WHEEL_TRACK_SIDE_ROAD;
      return <React.Fragment key={stage.className + stage.section}>
        <RoadStrip stage={stage} halfWidth={stage.halfWidth} height={0.002 + i * 0.00035}
          color={touchesWheelTrack ? EXAM_ASPHALT : BRANCH_ASPHALT} texture={asphalt} />
        {edges.map(({ line, offset }, index) => <RoadStrip key={index} stage={line} center={offset}
          halfWidth={0.045} height={0.011} color="#d4d1bf" />)}
        {label && <RoadLabel text={stage.className} x={label.x} z={label.z} rotation={-label.angle - Math.PI / 2}
          width={stage === WHEEL_TRACK_SIDE_ROAD ? 1.85 : undefined} length={stage === WHEEL_TRACK_SIDE_ROAD ? 1.35 : undefined} />}
      </React.Fragment>;
    })}
    {OTHER_CLASS_PARKING.map(({ className, opening, zone }) => {
      const { left, right, top, bottom } = zone;
      return <React.Fragment key={className}>
        <Area zone={zone} color="#535f5b" opacity={1} />
        {(opening === 'right' ? [top, bottom] : [top]).map(z => <Box key={z} position={[(left + right) / 2, 0.022, z]}
          size={[right - left, 0.012, 0.12]} color="#e7dfbf" />)}
        {(opening === 'bottom' ? [left, right] : [left]).map(x => <Box key={x}
          position={[x, 0.022, (top + bottom) / 2]} size={[0.12, 0.012, bottom - top]} color="#e7dfbf" />)}
        <RoadLabel text={className} x={(left + right) / 2} z={(top + bottom) / 2} />
      </React.Fragment>;
    })}
    {EXAM_ROUTE.map((stage, index) => <React.Fragment key={index}>
      {stage.kind !== 'finish' && <RoadStrip stage={stage === FINISH_APPROACH ? FINISH_ROAD : stage}
        color={EXAM_ASPHALT} texture={asphalt} height={0.006 + index * 0.00025} />}
      {['curves', 'corners'].includes(stage.kind) && [-1, 1].map(side =>
        <RoadStrip key={side} stage={stage.kind === 'curves' ? CURVE_LANE_EDGES : stage}
          center={side * (ROAD_HALF_WIDTH - 0.06)} halfWidth={0.055} height={0.021} color="#f0ebd5" />)}
      {stage.kind === 'curves' && <CurveEntranceMarkings stage={stage} />}
      {stage.bays && !(profile.id === 'C1' && stage.course.id === 'ghep-ngang') && <DirectionArrow {...pathPoint(stage, 3.1)} />}
      {stage.course && <ExamCourseMarkings stage={stage} asphalt={asphalt}
        inactive={profile.id === 'C1' && stage.course.id === 'ghep-ngang'} />}
      {(stage.kind === 'speed' ? profile.id === 'B' : ['start', 'finish', 'intersection'].includes(stage.kind)) &&
        <TransverseMark stage={stage} at={stage.entryAt ?? 0} width={stage.pass || stage.kind === 'finish' ? 3.15 : undefined} color="#efc650" />}
      {stage.kind === 'intersection' && <TransverseMark point={intersectionStopPoint(stage)} width={3.65} />}
      {stage.kind === 'intersection' && <DirectionArrow {...pathPoint(stage, 2.15)} turn={stage.direction} />}
      {stage.kind === 'speed' && profile.id === 'B' && <>
        <TransverseMark stage={stage} at={25} />
        <SpeedLaneLabels stage={stage} />
      </>}
      {stage.kind === 'finish' && <FinishMarkings stage={stage} />}
      {['link', 'curves', 'corners', 'finish'].includes(stage.kind) && Array.from({ length: Math.floor(stage.length / 18) }, (_, i) => {
        const at = 9 + i * 18;
        if (stage === WHEEL_TRACK_APPROACH && at >= WHEEL_TRACK_TURN - 9) return null;
        if ((stage.kind === 'curves' && i === 0) || (stage.kind === 'link' && stage.lesson === 8 && stage.hazard && i === 0)) return null;
        if (stage.kind === 'link' && stage.lesson === 7 && !stage.hazard && stage.length - at < 16) return null;
        const { x, z, angle } = pathPoint(stage, at);
        return <DirectionArrow key={i} x={x} z={z} angle={angle} />;
      })}
    </React.Fragment>)}
    </group>
    {profile.id === 'C1' && profile.route.filter(stage => stage.kind === 'speed').map(stage =>
      <React.Fragment key="c1-speed">
        <TransverseMark stage={stage} at={0} width={ROAD_HALF_WIDTH * 2 * profile.scale} color="#efc650" />
        <TransverseMark stage={stage} at={25} width={ROAD_HALF_WIDTH * 2 * profile.scale} />
        <TransverseMark stage={stage} at={50} width={ROAD_HALF_WIDTH * 2 * profile.scale} />
        <SpeedLaneLabels stage={stage} scale={profile.scale} />
      </React.Fragment>)}
  </>;
});

export function Yard({ course, guides, fullYard, lights, weather, scenery, profile }) {
  if (!fullYard) return <PracticeYard course={course} guides={guides} weather={weather} scenery={scenery} />;
  return <ExamYard northSouth={lights[0].color} eastWest={lights[1].color} seconds={lights[0].seconds} weather={weather} scenery={scenery} profile={profile} />;
}

function PracticeYard({ course, guides, weather, scenery }) {
  const asphalt = useMemo(() => {
    return asphaltTexture();
  }, []);
  useEffect(() => () => asphalt.dispose(), [asphalt]);
  const left = -16;
  const right = 19;
  const center = (right + left) / 2;
  const length = right - left;

  return <>
    <YardLighting weather={weather} />
    <Surroundings scenery={scenery} />
    <Box position={[center, -0.44, 0]} size={[length + 100, 0.65, 155]} color="#899354" />
    <mesh rotation-x={-Math.PI / 2} position={[center, 0, 0]} receiveShadow>
      <planeGeometry args={[length + 0.7, 28.3]} />
      <meshStandardMaterial map={asphalt} roughness={0.98} />
    </mesh>
    {course.stop?.type === 'hill' && <>
      <RoadStrip stage={PRACTICE_HILL_ROAD} color="#a6abab" texture={asphalt} />
      {[-1, 1].flatMap(side => [[-12, 8], [15, 8]].map(([x, length]) => <Box key={side + ':' + x}
        position={[x, 0.022, course.start.z + side * 3.2]} size={[length, 0.008, 0.1]} color="#eee9d5" />))}
    </>}
    <Fence x={center} z={-14.45} length={length + 1.6} />
    <Fence x={center} z={14.45} length={length + 1.6} />
    <Fence x={left - 0.82} z={0} length={28.9} yaw={Math.PI / 2} />
    <Fence x={right + 0.82} z={0} length={28.9} yaw={Math.PI / 2} />
    <TrainingOffice />
    {Array.from({ length: 23 }, (_, i) => {
      const x = i < 18 ? left - 6 + (i % 9) * 5.9 + random(i) : right + 4 + (i % 2) * 4;
      const z = i < 18 ? (i < 9 ? -17.1 : 17.4) + random(i + 50) * 2.3 : -18 + (i - 18) * 7.4;
      return <Tree key={i} x={x} z={z} seed={i + 4} scale={0.78 + random(i + 20) * 0.53} />;
    })}
    {[-13.5, -8.9, -4.3, 11.5, 15.9].map(x => <group key={x}>
      <Box position={[x, 0.006, 4.1]} size={[0.105, 0.01, 6.5]} color="#a6a692" />
      <Box position={[x + 1.45, 0.006, 7.35]} size={[2.9, 0.01, 0.105]} color="#a6a692" />
      <Box position={[x + 2.9, 0.006, 4.1]} size={[0.105, 0.01, 6.5]} color="#a6a692" />
    </group>)}
    {Array.from({ length: Math.floor((length - 3) / 4) }, (_, i) => left + 5 + i * 4).map(x => <Box key={x}
      position={[x, 0.007, -8.75]} size={[1.65, 0.012, 0.105]} color="#c9b57a" />)}
    {[15.2, 16.0, 16.8].map(x => <Cone key={x} x={x} z={-3.55} />)}
    <Sign text="SÂN SA HÌNH" position={[right - 0.5, 1.54, -5.85]} rotation={-Math.PI / 2} width={2.75} />
    <CourseMarkings course={course} guides={guides} asphalt={asphalt} />
  </>;
}
