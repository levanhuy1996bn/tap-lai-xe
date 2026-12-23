import React, { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { EDGE_INSET, EDGE_WIDTH, RAIL_AXIS, RAIL_HALF_WIDTH, B2_PARKING_ROADS, C1_CURVE_ROADS, C1_PARKING_ROADS, C1_WHEEL_ROADS, CURVE_ENTRY_FILLETS, EXAM_BOUNDS, EXAM_ROUTE, INTERSECTION_CENTER, INTERSECTION_CURBS, INTERSECTION_HALF_WIDTH,
  crossingWarningSignPosition, intersectionCrosswalk, intersectionStopPoint, locationOnPath, offsetRoadVertex, parkingMouthCurve, pathPoint, pedestrianCrossing, PARKING_MOUTH_OVERLAP, roadHalfWidthAt, ROAD_HALF_WIDTH, SPEED_JUNCTION, SPEED_TEST_THRESHOLD, stopSignPosition } from './exam-layout.js';
import { HILL_HALF_WIDTH, HILL_PROFILE, roadHeight } from './courses.js';
import { STOP_TOLERANCE } from './stop-assessment.js';
import { WEATHER } from './driving-settings.js';
import { WARNING_SIGNS, SPEED_SIGNS, B2_PARKING_SIGN, C1_PARKING_SIGN, INTERSECTION_MANDATORY_SIGNS, PARKING_SIGNS, SPEED_APPROACH, SPEED_DIVIDER, RAIL_DIVIDER, roadSection, WHEEL_TRACK, WHEEL_TRACK_APPROACH,
  WHEEL_TRACK_JUNCTION, WHEEL_TRACK_TURN } from './yard-markings.js';
import {
  curbBands, CURB_SIZE, ROAD_EDGE_LINES, HILL_RAIL_OFFSET, HILL_RAIL_WIDTH, hillExitEdge, parkingKerbs, ROAD_KERBS, START_APPROACH, TRAFFIC_POSTS, TRAINING_OFFICE, YARD_LIGHTS, YARD_PLANTING,
} from './yard-obstacles.js';

const EXAM_ASPHALT = '#b7c2cb';
const ROAD_PAINT = '#f5efd9';
const ENTRY_PAINT = '#f1c43d';
const HILL_PAINT_WIDTH = 2 * (HILL_RAIL_OFFSET - .34);
const TRACK_ENTRY_WIDTH = ROAD_HALF_WIDTH * 2 - .10;
const C1_YARD_ROADS = [...C1_WHEEL_ROADS, ...C1_CURVE_ROADS, ...C1_PARKING_ROADS, ...B2_PARKING_ROADS];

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

export function Tree({ x, z, seed, scale }) {
  const tones = ['#566d39', '#647b41', '#7a8946', '#51643b'];
  return <group position={[x, 0, z]} scale={scale}>
    <mesh position={[0, 1.25, 0]} castShadow>
      <cylinderGeometry args={[0.085, 0.17, 2.5, 7]} />
      <meshStandardMaterial color="#675244" />
    </mesh>
    {tones.map((color, i) => <mesh key={color} castShadow receiveShadow userData={{yardLeaf:{color,scale:[1.15+i*.06,1.38,1.13],seed:seed+i}}}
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
    <Sign text="Việt Nam Life" position={[0, 2.73, 2.34]} width={5.25} height={0.59}
      color="#324339" ink="#f3e7b8" />
  </group>;
}

function Area({ zone, color, opacity, y = .008, texture }) {
  return <mesh position={[(zone.left + zone.right) / 2, y, (zone.top + zone.bottom) / 2]}
    rotation-x={-Math.PI / 2} receiveShadow>
    <planeGeometry args={[zone.right - zone.left, zone.bottom - zone.top]} />
    <meshStandardMaterial color={color} map={texture} transparent={opacity !== 1} opacity={opacity} depthWrite={opacity === 1} />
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

function HillExitMarkings({ side, distance }) {
  const kerb = hillExitEdge(side);
  const line = hillExitEdge(side, true);
  return <>
    <group position={[kerb.x, .085, kerb.z]} rotation-y={-kerb.angle}>
      {curbBands(distance, kerb.length).map(({ start, length, color }) => <Box key={start}
        position={[start + length / 2 - kerb.length / 2, 0, 0]} size={[length, .17, HILL_RAIL_WIDTH]} color={color} />)}
    </group>
    <Box position={[line.x, .026, line.z]} rotation={[0, -line.angle, 0]}
      size={[line.length, .009, .10]} color="#eee9d5" />
  </>;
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

  let curbDistance = 0;
  const spans = HILL_PROFILE.slice(1).map(([x, y], i) => {
    const [fromX, fromY] = HILL_PROFILE[i];
    const length = Math.hypot(x - fromX, y - fromY);
    const span = { x: (x + fromX) / 2, y: (y + fromY) / 2, length, distance: curbDistance,
      pitch: Math.atan2(y - fromY, x - fromX) };
    curbDistance += length;
    return span;
  });
  return <group position={[stop.x, 0, start.z]}>
    <mesh geometry={measurement.deck} receiveShadow>
      <meshStandardMaterial map={asphalt} color={EXAM_ASPHALT} roughness={0.98} side={THREE.DoubleSide} />
    </mesh>
    {measurement.walls.map((wall, i) => <mesh key={i} geometry={wall} receiveShadow>
      <meshStandardMaterial color="#a29b85" roughness={1} side={THREE.DoubleSide} />
    </mesh>)}
    {HILL_PROFILE.slice(1).flatMap(([to, high], index) => {
      const [from, low] = HILL_PROFILE[index];
      const grade = (high - low) / (to - from);
      return Array.from({ length: Math.floor((to - from) / 3.5) }, (_, i) => from + 2 + i * 3.5)
        .filter(x => x < -2.4 || x > .9)
        .map(x => <Box key={x} position={[x, low + (x - from) * grade + .032, 0]}
          size={[1.2 * Math.hypot(1, grade), .012, .1]} rotation={[0, 0, Math.atan(grade)]} color={ROAD_PAINT} />);
    })}
    {[-1, 1].map(side => <group key={side}>
      {spans.map(span => <group key={span.x} position={[span.x, span.y, side * HILL_RAIL_OFFSET]} rotation-z={span.pitch}>
        {curbBands(span.distance, span.length).map(({ start, length, color }) => <Box key={start}
          position={[start + length / 2 - span.length / 2, .092, 0]} size={[length, .17, HILL_RAIL_WIDTH]} color={color} />)}
        <Box position={[0, 0.026, -side * 0.34]} size={[span.length, 0.009, 0.10]} color="#eee9d5" />
        {[0.43, 0.69].map(height => <Box key={height} position={[0, height, 0]} size={[span.length + 0.027, 0.055, 0.055]}
          color="#f2f3ea" metalness={0.12} />)}
      </group>)}
      {course.gates && <HillExitMarkings side={side} distance={curbDistance} />}
      {Array.from({ length: 17 }, (_, i) => -8.75 + i * 1.96).map((x, i) => <group key={x}
        position={[x, roadHeight(course, stop.x + x, start.z), side * HILL_RAIL_OFFSET]}>
        <Box position={[0, 0.416, 0]} size={[0.081, 0.68, 0.081]} color="#f2f3ea" metalness={0.12} />
        {i % 3 === 0 && <Box position={[0, 0.54, -side * 0.049]} size={[0.080, 0.075, 0.018]} color="#c74e3e" />}
      </group>)}
    </group>)}
  </group>;
}

function StopMarkings({ course, guides, asphalt }) {
  const { stop, zone, start, gates } = course;
  const hill = stop.type === 'hill';
  const center = hill ? start.z : (zone.top + zone.bottom) / 2;
  const width = zone.bottom - zone.top;
  const height = roadHeight(course, stop.x, center);
  const rotation = [0, 0, Math.atan2(roadHeight(course, stop.x + 0.15, center) - height, 0.15)];
  const markX = stop.x - STOP_TOLERANCE / 2;
  const railCenter = gates ? start.z - (RAIL_HALF_WIDTH - ROAD_HALF_WIDTH) : 0;
  const railHalfWidth = gates ? RAIL_HALF_WIDTH : 13.7;
  const railLength = 2 * railHalfWidth;
  const railLane = gates ? RAIL_HALF_WIDTH - EDGE_INSET : ROAD_HALF_WIDTH - .25;
  const railAxis = gates ? railCenter : start.z;
  const hillLabel = stop.x - 1.24;

  return <>
    {hill && <>
      <HillBridge course={course} asphalt={asphalt} />
      <Box name="hill-entry-line" position={[stop.judgeFrom, roadHeight(course, stop.judgeFrom, center) + .045, center]}
        size={[.16, .014, HILL_PAINT_WIDTH]} rotation={rotation} color={ENTRY_PAINT} />
      <group position={[hillLabel, roadHeight(course, hillLabel, center), center]} rotation={rotation}>
        <RoadLabel text="DỪNG" x={0} z={0} rotation={-Math.PI / 2} width={4.6} length={.92} />
      </group>
    </>}
    {hill && <Box name="hill-stop-line" position={[stop.x, height + 0.028, center]}
      size={[.2, 0.015, HILL_PAINT_WIDTH]} rotation={rotation} color="#fbf5df" />}
    {(hill || stop.type === 'rail') && <RoadsideSign id={hill ? 'hill-stop-sign' : 'rail-stop-sign'}
      {...stopSignPosition(course)} kind="stop" />}
    {stop.type === 'pedestrian' && <>
      <PedestrianPaint course={course} />
      <RoadsideSign {...crossingWarningSignPosition(course)} kind="stop" />
    </>}
    {stop.type === 'rail' && <>
      {gates && <Box name="rail-entry-line" position={[gates.entry, .032, railAxis + railLane / 2]}
        size={[.14, .014, railLane]} color={ENTRY_PAINT} />}
      <Box name="rail-stop-line" position={[stop.x, .031, railAxis + railLane / 2]}
        size={[.2, .014, railLane]} color={ROAD_PAINT} />
      <Box position={[gates ? (gates.entry + gates.exit) / 2 : stop.x + .7, .023, railAxis]} size={[gates ? gates.exit - gates.entry : 13.5, .012, .15]} color={ROAD_PAINT} />
      <RoadLabel text="DỪNG" x={stop.x - 1.42} z={railAxis + railLane / 2} rotation={-Math.PI / 2} width={2.55} length={.82} />
      <Area zone={{ left: stop.x + 4.72, right: stop.x + 7.1, top: railCenter - railHalfWidth, bottom: railCenter + railHalfWidth }} color="#282521" opacity={.95} />
      {Array.from({ length: Math.floor(railLength / 1.04) }, (_, i) => <Box key={i}
        position={[stop.x + 5.83, 0.02, railCenter - railHalfWidth + 0.65 + i * 1.04]}
        size={[2.12, 0.022, 0.19]} color="#482e26" />)}
      {[5.1, 6.55].map(offset => <Box key={offset} position={[stop.x + offset, 0.038, railCenter]}
        size={[0.095, 0.034, railLength]} color="#aeb8ba" metalness={.43} />)}
      <RoadsideSign id="rail-warning" {...crossingWarningSignPosition(course)} kind="rail" />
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
  const { zone, finish, staging, turn, focus, entry, start, gates, stop } = course;
  return <>
    {!stop && !gates && <Area zone={zone} color={finish ? '#7b9bab' : '#74927e'} opacity={finish ? 0.5 : 0.22} />}
    {course.lines.map(line => <Box key={line.id} position={[line.x, 0.015, line.z]}
      size={[line.width, 0.012, line.length]} color={course.id === 'vet-banh' ? '#efc650' : ROAD_PAINT} />)}
    {gates && stop?.type !== 'hill' && stop?.type !== 'rail' && <Box name="exam-entry-line" position={[gates.entry, 0.032, start.z]}
      size={[0.14, 0.014, course.id === 'vet-banh' ? TRACK_ENTRY_WIDTH : HILL_PAINT_WIDTH]} color={ENTRY_PAINT} />}

    {gates && !stop && course.id !== 'vet-banh' && <Box position={[gates.exit, 0.021, (gates.top + gates.bottom) / 2]}
      size={[0.12, 0.012, 3.15]} color="#e6eddf" />}
    {stop ? <StopMarkings course={course} guides={guides} asphalt={asphalt} /> : finish ? <>
      {!gates && <>
        <Area zone={finish} color="#819d80" opacity={0.29} />
        <Box position={[finish.left, 0.018, (finish.top + finish.bottom) / 2]} size={[0.13, 0.012, finish.bottom - finish.top]}
          color="#e1e7cf" />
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
      <GuideRing point={staging} />
      <Box position={[staging.x, 0.022, staging.z]} size={[0.1, 0.02, 2.55]} color="#eac059" />
      {turn ? <GuideRing point={turn} /> : Array.from({ length: 8 }, (_, i) => <Box key={i}
        position={[focus.x, 0.021, 1.14 + i * 0.72]} size={[0.065, 0.012, 0.31]} color="#dfc264" />)}
    </>)}
  </>;
}

export function RoadStrip({ stage, center = 0, halfWidth = ROAD_HALF_WIDTH, height = 0.006, color, texture, surface = false }) {
  const geometry = useMemo(() => {
    // Joined pavement strips share their surface. Vertical slab faces would render as dark seams where strips overlap.
    const vertices = [];
    const indices = [];
    const uvs = [];
    stage.points.forEach((point, index) => {
      const width = surface ? roadHalfWidthAt(stage, point.at) : halfWidth;
      for (const offset of [center - width, center + width]) {
        const { x, z } = offsetRoadVertex(stage.points, index, offset);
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
  }, [stage, center, halfWidth, height, surface]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} renderOrder={surface ? -2 : 0} receiveShadow>
    <meshStandardMaterial color={color} map={texture} roughness={0.98} side={THREE.DoubleSide} depthWrite={!surface} />
  </mesh>;
}

function TransverseMark({ stage, at, point = pathPoint(stage, at), width = ROAD_HALF_WIDTH * 2, thickness = .16, color = '#e9e9dc', name }) {
  const { x, z, angle } = point;
  return <Box name={name} position={[x, 0.031, z]} size={[thickness, 0.012, width]} rotation={[0, -angle, 0]} color={color} />;
}

const PRACTICE_HILL_ROAD = { points: [{ x: -16, z: -5.1 }, { x: 19, z: -5.1 }] };
const FINISH_APPROACH = EXAM_ROUTE.at(-2);
const FINISH_ROAD = { points: [...FINISH_APPROACH.points, ...EXAM_ROUTE.at(-1).points.slice(1)] };
const ROAD_JOINTS = EXAM_ROUTE.slice(1, -1).flatMap((next, index) => {
  const previous = EXAM_ROUTE[index];
  if (previous.returnThroughEntry) return [];
  const turn = pathPoint(next, 0).angle - pathPoint(previous, previous.length).angle;
  if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < 0.025) return [];
  return [{ points: [...roadSection(previous, previous.length - 2.5).points, ...roadSection(next, 0, 2.5).points.slice(1)] }];
});

function DirectionArrow({ x, z, angle, turn, scale = 1, name }) {
  const shape = useMemo(() => {
    const arrow = new THREE.Shape();
    if (turn === 'straight-right') {
      [[-.9,-.12],[.14,-.12],[.14,-.33],[.85,0],[.14,.31],[.14,.12],[-.24,.12],
        [.17,.48],[.31,.34],[.58,.86],[-.04,.75],[.06,.62],[-.47,.12],[-.9,.12]]
        .forEach(([x, y], i) => i ? arrow.lineTo(x, -y) : arrow.moveTo(x, -y));
      arrow.closePath();
      return arrow;
    }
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
  return <group name={name} position={[x, 0.029, z]} rotation-y={-angle} scale={scale}>
    <mesh rotation-x={-Math.PI / 2}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color="#f5f1e4" />
    </mesh>
  </group>;
}

function WheelTrackGuidance({ texture }) {
  const geometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(WHEEL_TRACK_JUNCTION.flatMap(({ x, z }) => [x, 0.0056, z]), 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(WHEEL_TRACK_JUNCTION.flatMap(({ x, z }) => [x / 13, z / 13]), 2));
    const outline = WHEEL_TRACK_JUNCTION.map(({ x, z }) => new THREE.Vector2(x, z));
    geometry.setIndex(THREE.ShapeUtils.triangulateShape(outline, []).flat());
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const trackEntrances = [WHEEL_TRACK, C1_WHEEL_ROADS[1]];
  return <>
    <mesh geometry={geometry} renderOrder={-2} receiveShadow>
      <meshStandardMaterial color={EXAM_ASPHALT} map={texture} roughness={0.98} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    {trackEntrances.map((stage, index) => {
      const label = pathPoint(stage, -21);
      return <RoadLabel key={index} text={index === 0 ? 'B' : 'C1'} x={label.x} z={label.z}
        rotation={-label.angle - Math.PI / 2} width={2.2} length={1.6} />;
    })}
    {Array.from({ length: Math.floor((WHEEL_TRACK_TURN - 6) / 6) }, (_, i) => {
      const start = 1.1 + i * 6;
      return <RoadStrip key={i} stage={roadSection(WHEEL_TRACK_APPROACH, start, start + 2)}
        halfWidth={.075} height={.027} color={ROAD_PAINT} />;
    })}
  </>;
}

function ParkingSigns({ profile }) {
  return PARKING_SIGNS.filter(sign => profile.id === 'B' || sign.id !== 'ghep-ngang').map(sign =>
    <RoadsideSign key={sign.id} {...sign} kind="parking" value={sign.text} />);
}


const SPEED_EXIT = EXAM_ROUTE.find(stage => stage.kind === 'link' && stage.lesson === 10);

const speedLaneZ = SPEED_JUNCTION.z - RAIL_HALF_WIDTH / 2;
function SpeedApproach() {
  return <>
    <RoadStrip stage={SPEED_DIVIDER} halfWidth={.075} height={.026} color={ROAD_PAINT} />
    <RoadStrip stage={RAIL_DIVIDER} halfWidth={.075} height={.026} color={ROAD_PAINT} />
    <DirectionArrow x={RAIL_AXIS + RAIL_HALF_WIDTH / 2} z={SPEED_JUNCTION.z + 4} angle={-Math.PI / 2} turn="left" scale={1.25} />
    <DirectionArrow x={RAIL_AXIS - 17} z={speedLaneZ} angle={Math.PI} scale={1.2} />
  </>;
}

const SPEED_FORK_DEPTH = 8.5;
function SpeedJunctionPaint({ asphalt }) {
  const { x, z } = SPEED_JUNCTION;
  return <>
    <Area zone={{ left: x - 2.3, right: x + 2.3, top: z + 1.2, bottom: z + 6.2 }}
      color={EXAM_ASPHALT} texture={asphalt} opacity={1} y={.02} />
    {[-1, 1].map(side => {
      const length = 9.4;
      const points = Array.from({ length: 13 }, (_, index) => {
        const t = index / 12;
        return { x: x + side * length * (1 - Math.cos(t * Math.PI / 2)), z: z + SPEED_FORK_DEPTH * (1 - Math.sin(t * Math.PI / 2)) };
      });
      return <RoadStrip key={side} stage={{ points }} halfWidth={.075} height={.029} color={ENTRY_PAINT} />;
    })}
  </>;
}

function SpeedLanePaint({ stage, profile }) {
  const { scale } = profile;
  return <group name="speed-lane-markings">
    <RoadStrip stage={stage} center={-1.8 * scale} halfWidth={.075 * scale} height={.026} color={ENTRY_PAINT} />
    {[[21, '>', '#426573'], [stage.length - 3.6, '<', '#5a5c61']].map(([at, comparison, color]) => {
      const { x, z, angle } = pathPoint(stage, at);
      return <React.Fragment key={comparison}>
        <mesh position={[x, .024, z]} rotation={[-Math.PI / 2, 0, -angle]}>
          <planeGeometry args={[4.4 * scale, 3.2 * scale]} />
          <meshStandardMaterial color={color} roughness={.94} />
        </mesh>
        <RoadLabel text={comparison + ' ' + SPEED_TEST_THRESHOLD + ' KM/H'} x={x} z={z} rotation={-angle - Math.PI / 2}
          width={3.06 * scale} length={.82 * scale} ink="#ffdc6c" />
      </React.Fragment>;
    })}
    {[['minimum', 21], ['maximum', 25]].map(([kind, at]) => {
      const { x, z, angle } = pathPoint(stage, at);
      return <RoadsideSign key={kind} kind={kind} value={SPEED_TEST_THRESHOLD}
        x={x - Math.sin(angle) * 4.86 * scale} z={z + Math.cos(angle) * 4.86 * scale}
        rotation={-angle - Math.PI / 2} />;
    })}
    <DirectionArrow {...pathPoint(stage, 8)} z={speedLaneZ} scale={1.18 * scale} />
    <DirectionArrow {...pathPoint(stage, 32)} z={speedLaneZ} scale={1.18 * scale} />
  </group>;
}

function SpeedExitMarkings({ parallelParking }) {
  const corners = [[-89, -75, 'left'], [-89, -8.2, 'left']];
  return <>
    <RoadStrip stage={roadSection(SPEED_EXIT, .03, SPEED_EXIT.length - .2)}
      center={-1.8} halfWidth={.075} height={.026} color="#efc650" />
    {corners.map(([x, z, turn]) => {
      const { at } = locationOnPath(SPEED_EXIT, { x, z });
      return <DirectionArrow key={z} {...pathPoint(SPEED_EXIT, at - 6)} turn={turn} scale={1.23} />;
    })}
    {parallelParking && <DirectionArrow {...pathPoint(SPEED_EXIT, SPEED_EXIT.length - 2)} scale={1.16} />}
  </>;
}

function FinishMarkings({ stage }) {
  const { x, z, angle } = pathPoint(stage, stage.finishAt - 1.65);
  const turn = locationOnPath(FINISH_APPROACH, { x: -1.8, z: 28 }).at;
  return <>
    <RoadStrip stage={roadSection(FINISH_APPROACH, 2.8, turn - 6.4)}
      center={-1.8} halfWidth={.075} height={.026} color="#efc650" />
    <DirectionArrow name="finish-turn-arrow" {...pathPoint(FINISH_APPROACH, turn - 5.7)} turn="right" scale={1.36} />
    <TransverseMark name="finish-line" thickness={.2} stage={stage} at={stage.finishAt} width={TRACK_ENTRY_WIDTH} color={ROAD_PAINT} />
    <RoadLabel text="KẾT THÚC" x={x} z={z} rotation={-angle - Math.PI / 2} width={5.45} length={1.23} />
  </>;
}

function FinishParking() {
  const spaces = [[-88.65, 'P1'], [-85.6, 'P2'], [-82.55, 'P3'], [-79.5, 'P4'], [-76.45, 'P5']];
  return <group name="finish-parking">
    <Area zone={{ left: -92, right: -73.3, top: 33.3, bottom: 43.8 }} color="#5f625d" opacity={1} />
    <Area zone={{ left: -91, right: -81.6, top: 31.4, bottom: 33.75 }} color="#5f625d" opacity={1} />
    {[-90.18, ...spaces.map(([x]) => x + 1.525)].map(x =>
      <Box key={x} position={[x, .021, 40.12]} size={[.09, .012, 5.8]} color={ROAD_PAINT} />)}
    {spaces.map(([x, text]) => <RoadLabel key={text} text={text} x={x} z={39.3} width={1.03} length={.78} />)}
    <RoadsideSign id="finish-parking-sign" x={-81.4} z={32.75} rotation={Math.PI / 2} kind="parking" value="BÃI ĐỖ XE" />
  </group>;
}

function CurveEntranceMarkings({ stage, licence }) {
  const entry = pathPoint(stage, 3.4);
  const label = pathPoint(stage, 1.5);
  const exit = pathPoint(stage, stage.length - 4.1);
  return <>
    <RoadLabel text={licence} x={label.x} z={label.z}
      rotation={-label.angle - Math.PI / 2} width={1.8} length={1.15} />
    <TransverseMark name={`s-entry-${licence}`} point={entry} width={roadHalfWidthAt(stage, 3.4) * 2 - .1} color={ENTRY_PAINT} />
    <TransverseMark name={`s-exit-${licence}`} point={exit} width={roadHalfWidthAt(stage, stage.length - 4.1) * 2 - .1} color={ENTRY_PAINT} />
  </>;
}

const B_CURVE_EXIT = EXAM_ROUTE.find(stage => stage.kind === 'link' && stage.lesson === 7 && stage.points[0].x > 0);

function CurveEntryPavement({ asphalt }) {
  const geometry = useMemo(() => CURVE_ENTRY_FILLETS.map(fillet => {
    const outline = [
      fillet.corner,
      ...Array.from({ length: 13 }, (_, index) => fillet.point(Math.PI * index / 24)),
    ];
    const mesh = new THREE.BufferGeometry();
    mesh.setAttribute('position', new THREE.Float32BufferAttribute(outline.flatMap(({ x, z }) => [x, .014, z]), 3));
    mesh.setAttribute('uv', new THREE.Float32BufferAttribute(outline.flatMap(({ x, z }) => [x / 13, z / 13]), 2));
    mesh.setIndex(THREE.ShapeUtils.triangulateShape(outline.map(({ x, z }) => new THREE.Vector2(x, z)), []).flat());
    mesh.computeVertexNormals();
    return mesh;
  }), []);
  useEffect(() => () => geometry.forEach(mesh => mesh.dispose()), [geometry]);
  return geometry.map((mesh, index) => <mesh key={index} geometry={mesh} receiveShadow>
    <meshStandardMaterial color={EXAM_ASPHALT} map={asphalt} roughness={.98} side={THREE.DoubleSide} />
  </mesh>);
}

function CurveApproachMarkings() {
  const curvedLanes = [B_CURVE_EXIT, C1_CURVE_ROADS[1]];
  return <>
    <DirectionArrow x={1.8} z={-63.5} angle={-Math.PI / 2} turn="right" scale={1.16} />
    {curvedLanes.map(stage => <DirectionArrow key={stage.points[0].x} {...pathPoint(stage, 4.4)}
      turn="right" scale={1.16} />)}
  </>;
}

const VERTICAL_PARKING_APPROACH = EXAM_ROUTE.find(stage => stage.kind === 'link' && stage.lesson === 7 && stage.points[0].x < 0);
const B_VERTICAL_PARKING = EXAM_ROUTE.find(stage => stage.returnThroughEntry);
const VERTICAL_PARKING_EXIT = EXAM_ROUTE.find(stage => stage.kind === 'link' && stage.lesson === 8 && !stage.hazard);

function VerticalParkingLabel({ parking }) {
  const label = pathPoint(parking, parking.mouth - parking.entry - 1);
  return <RoadLabel text={parking.licence} x={label.x} z={label.z}
    rotation={-label.angle - Math.PI / 2} width={1.8} length={1.05} />;
}

function VerticalParkingExit() {
  const stage = VERTICAL_PARKING_EXIT;
  const corners = [{ x: -85.4, z: -11.8 }, { x: -85.4, z: -71.4 }, { x: -1.8, z: -71.4 }];
  return <>
    {corners.map(point => {
      const at = locationOnPath(stage, point).at;
      return <DirectionArrow key={at} {...pathPoint(stage, Math.max(1.2, at - 3.1))} turn="right" scale={1.2} />;
    })}
  </>;
}

const RAIL_PAINT_START = 7;
const RAIL_APPROACH = EXAM_ROUTE.find(stage => stage.kind === 'link' && stage.lesson === 8 && stage.hazard);

function RailApproach() {
  const turn = locationOnPath(RAIL_APPROACH, { x: 86, z: -8.2 }).at;
  return <>
    <RoadStrip stage={roadSection(RAIL_APPROACH, RAIL_PAINT_START, turn - 4)} center={-1.8} halfWidth={.075} height={.026} color="#efc650" />
    <DirectionArrow {...pathPoint(RAIL_APPROACH, turn - 5.5)} turn="left" scale={1.25} />
    <RoadStrip stage={roadSection(RAIL_APPROACH.pavement, RAIL_APPROACH.pavement.length - 10)}
      halfWidth={.075} height={.026} color={ROAD_PAINT} />
    <DirectionArrow x={RAIL_AXIS + RAIL_HALF_WIDTH / 2} z={-25.5} angle={-Math.PI / 2} scale={1.16} />
  </>;
}

// The transverse lesson gates are independent of where the center lines join.
const dividerJoins = {
  2: pathPoint(RAIL_APPROACH, RAIL_PAINT_START).x,
  3: SPEED_JUNCTION.z + SPEED_FORK_DEPTH,
  4: EXAM_ROUTE.find(stage => stage.lesson === 10 && stage.bays).points.at(-1).x,
};

function IntersectionPaint() {
  const { x, z } = INTERSECTION_CENTER;
  const stopWidth = INTERSECTION_HALF_WIDTH - .35;
  return <>
    {EXAM_ROUTE.filter(stage => stage.pass).map(stage => {
      const stop = intersectionStopPoint(stage);
      const crosswalk = intersectionCrosswalk(stage);
      const arrow = pathPoint(stage, stage.stopAt - 2.5);
      const entry = pathPoint(stage, stage.stopAt - 5.5);
      const lateral = stopWidth / 2;
      const entryLine = stage.northSouth
        ? { ...entry, x: x - Math.sin(entry.angle) * lateral }
        : { ...entry, z: z + Math.cos(entry.angle) * lateral };
      const stopLine = stage.northSouth
        ? { ...stop, x: x - Math.sin(stop.angle) * lateral }
        : { ...stop, z: z + Math.cos(stop.angle) * lateral };
      const stopAt = stage.northSouth ? stop.z : stop.x;
      const joinAt = dividerJoins[stage.pass] ?? entry.z;
      const midpoint = (joinAt + stopAt) / 2;
      const axisX = stage.northSouth ? x : midpoint;
      const axisZ = stage.northSouth ? midpoint : z;
      return <React.Fragment key={stage.pass}>
        <Zebra name={`intersection-crosswalk-${stage.pass}`} {...crosswalk} />
        <TransverseMark name={`intersection-stop-${stage.pass}`} point={stopLine} thickness={.2} width={stopWidth} />
        {stage.pass !== 4 && <TransverseMark name={`intersection-entry-${stage.pass}`}
          point={entryLine} width={stopWidth} color={ENTRY_PAINT} />}
        <Box position={[axisX, .029, axisZ]} size={[Math.abs(joinAt - stopAt), .012, .15]}
          rotation={[0, -stop.angle, 0]} color="#efc650" />
        <DirectionArrow {...arrow} name={`intersection-arrow-${stage.pass}`} turn={stage.direction} scale={1.08} />
      </React.Fragment>;
    })}
    {INTERSECTION_MANDATORY_SIGNS.map(sign => <RoadsideSign key={sign.id} {...sign} kind={sign.direction} />)}
  </>;
}

function StartApproach({ texture }) {
  const start = EXAM_ROUTE[0];
  const gate = pathPoint(start, start.entryAt);
  const hill = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'hill');
  const hillFoot = hill.points[0].x;
  const pedestrian = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'pedestrian');
  const firstPaintX = START_APPROACH.points[0].x + 1;
  return <>
    <RoadStrip stage={START_APPROACH} surface texture={texture} color={EXAM_ASPHALT} />
    <TransverseMark name="start-line" thickness={.2} point={gate} width={TRACK_ENTRY_WIDTH} color={ROAD_PAINT} />
    <RoadLabel text="XUẤT PHÁT" x={gate.x - 1.36} z={gate.z} rotation={-gate.angle - Math.PI / 2} width={6.25} length={1.4} />
    {Array.from({ length: Math.floor((hillFoot - firstPaintX) / 4) }, (_, i) => firstPaintX + 1 + i * 4)
      .filter(x => Math.abs(x - gate.x) > 3 && (x + .9 < pedestrian.points[0].x || x - .9 > pedestrian.points.at(-1).x) && x < hillFoot - 3)
      .map(x => <Box key={x} position={[x, .026, gate.z]} size={[1.8, .012, .15]} color={ROAD_PAINT} />)}
    {[-1, 1].map(side =>
      <DirectionArrow key={side} x={gate.x + 4} z={gate.z + side * 1.62} angle={gate.angle} scale={1.17} />)}
    <FlowerBed x={-70.5} z={73.2} radius={2.1} seed={24} />
  </>;
}

export function RoadLabel({ text, x, z, rotation = 0, width = 1.8, length = 1.8, ink = ROAD_PAINT }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.height = 128;
    canvas.width = Math.round(canvas.height * width / length);
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.fillText(text, canvas.width / 2, 65, canvas.width - 12);
    const label = new THREE.CanvasTexture(canvas);
    label.colorSpace = THREE.SRGBColorSpace;
    return label;
  }, [text, width, length, ink]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group name={`road-label:${text}`} position={[x, 0.036, z]} rotation-y={rotation}>
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[width, length]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  </group>;
}

function CourseKerbs() {
  const kerbs = useRef(null);
  const edgeLines = useRef(null);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    ROAD_KERBS.forEach(({ x, z, angle, halfLength, color: paint }, index) => {
      transform.position.set(x, .085, z);
      transform.rotation.y = -angle;
      transform.scale.x = 2 * halfLength / CURB_SIZE[0];
      transform.updateMatrix();
      kerbs.current.setMatrixAt(index, transform.matrix);
      kerbs.current.setColorAt(index, color.set(paint));
      const line = ROAD_EDGE_LINES[index];
      transform.position.set(line.x, .026, line.z);
      transform.rotation.y = -line.angle;
      transform.scale.x = 2 * line.halfLength / CURB_SIZE[0];
      transform.updateMatrix();
      edgeLines.current.setMatrixAt(index, transform.matrix);
    });
    kerbs.current.instanceMatrix.needsUpdate = true;
    kerbs.current.instanceColor.needsUpdate = true;
    edgeLines.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <>
    <instancedMesh ref={kerbs} args={[undefined, undefined, ROAD_KERBS.length]} receiveShadow>
      <boxGeometry args={CURB_SIZE} />
      <meshStandardMaterial roughness={.85} />
    </instancedMesh>
    <instancedMesh name="road-edge-lines" ref={edgeLines} args={[undefined, undefined, ROAD_KERBS.length]} receiveShadow>
      <boxGeometry args={[CURB_SIZE[0], .008, EDGE_WIDTH]} />
      <meshStandardMaterial color={ROAD_PAINT} roughness={.91} />
    </instancedMesh>
  </>;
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

function Zebra({ x, z, angle = 0, width = 7.35, depth = 3, count = Math.floor(width + .4), name }) {
  return <group name={name} position={[x, 0.024, z]} rotation-y={-angle}>
    {Array.from({ length: count }, (_, i) => <Box key={i}
      position={[0, 0, i - (count - 1) / 2]}
      size={[depth, 0.012, .60]} color="#f3efe3" />)}
  </group>;
}

function RoadsideSign({ id, x, z, rotation, kind = 'pedestrian', value }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (kind === 'minimum' || kind === 'maximum') {
      const minimum = kind === 'minimum';
      ctx.beginPath();
      ctx.arc(80, 80, 72, 0, Math.PI * 2);
      ctx.fillStyle = minimum ? '#2168ad' : '#fff9eb';
      ctx.fill();
      ctx.strokeStyle = minimum ? '#fff9eb' : '#bb302a';
      ctx.lineWidth = minimum ? 6 : 13;
      ctx.stroke();
      ctx.fillStyle = minimum ? '#fff9eb' : '#252f34';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 70px sans-serif';
      ctx.fillText(String(value), 80, 83);
      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      return map;
    }
    if (['straight', 'left', 'right', 'parking'].includes(kind)) {
      ctx.fillStyle = '#2168ad';
      ctx.beginPath();
      if (kind !== 'parking') ctx.arc(80, 80, 74, 0, Math.PI * 2);
      else ctx.rect(8, 8, 144, 144);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#fff9eb';
      ctx.stroke();
      ctx.fillStyle = '#fff9eb';
      if (kind === 'straight') {
        ctx.beginPath();
        [[80, 32], [112, 75], [91, 75], [91, 126], [69, 126], [69, 75], [48, 75]].forEach(([px, py], index) =>
          index ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
        ctx.closePath();
        ctx.fill();
      } else if (kind === 'parking') {
        ctx.textAlign = 'center';
        ctx.font = '700 91px sans-serif';
        ctx.fillText('P', 80, value ? 97 : 107);
        if (value) {
          ctx.font = '700 24px sans-serif';
          ctx.fillText(value, 80, 130);
        }
      } else {
        if (kind === 'right') { ctx.translate(160, 0); ctx.scale(-1, 1); }
        ctx.beginPath();
        [[34, 62], [72, 35], [72, 51], [89, 51], [106, 63], [110, 83], [110, 124],
          [89, 124], [89, 85], [86, 75], [72, 73], [72, 89]].forEach(([px, py], index) =>
          index ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
        ctx.closePath();
        ctx.fill();
      }
      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      return map;
    }
    ctx.fillStyle = '#ffd855';
    ctx.beginPath();
    ctx.moveTo(80, 19);
    ctx.lineTo(145, 132);
    ctx.lineTo(15, 132);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b6322c';
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    ctx.stroke();
    if (kind === 'signals') {
      ctx.fillStyle = '#242c32';
      ctx.fillRect(69, 60, 22, 62);
      ['#ef392c', '#ffd21f', '#18bf60'].forEach((color, i) => {
        ctx.beginPath();
        ctx.arc(80, 71 + i * 20, 8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });
    } else if (kind === 'junction') {
      ctx.fillStyle = '#222';
      ctx.fillRect(73, 56, 14, 65);
      ctx.fillRect(51, 83, 58, 14);
    } else if (kind === 'uphill' || kind === 'downhill') {
      const uphill = kind === 'uphill';
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.moveTo(39, 121);
      ctx.lineTo(uphill ? 106 : 54, 92);
      ctx.lineTo(121, 121);
      ctx.fill();
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.translate(80, 92);
      ctx.rotate(uphill ? -.4 : .4);
      ctx.fillText('10%', 0, 0);
    } else if (kind === 'rail') {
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
      for (let x = 50; x < 118; x += 13) ctx.fillRect(x, 119, 7, 5);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [kind, value]);
  useEffect(() => () => texture.dispose(), [texture]);
  const size = kind === 'parking' ? .72 : ['stop', 'minimum', 'maximum', 'left', 'right', 'straight'].includes(kind) ? .78 : 1.02;
  return <group name={id} position={[x, 1.85, z]} rotation-y={rotation}>
    <Box position={[0, -.92, -0.055]} size={[0.085, 1.86, 0.085]} color="#586864" />
    <mesh position={[0, 0, 0.008]}>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={texture} roughness={0.72} transparent alphaTest={0.5} side={THREE.DoubleSide} />
    </mesh>
    {kind === 'rail' && <group name="rail-crossbuck" position={[0, -.51, .027]}>
      {[-1, 1].map(side => <group key={side} rotation-z={side * Math.PI / 4}>
        <Box position={[0, 0, 0]} size={[.52, .075, .027]} color="#f6f3e9" />
        {[-1, 1].map(end => <Box key={end} position={[end * .22, 0, .016]}
          size={[.08, .075, .006]} color="#b6322c" />)}
      </group>)}
    </group>}
  </group>;
}

function PedestrianPaint({ course }) {
  const { x, depth, center, sign } = pedestrianCrossing({ course });
  const { stop } = course;
  return <>
    <TransverseMark name="pedestrian-entry-line" point={{ x: stop.judgeFrom, z: center, angle: 0 }} width={HILL_PAINT_WIDTH} color={ENTRY_PAINT} />
    <RoadsideSign id="pedestrian-warning" {...sign} />
    <Box name="pedestrian-stop-line" position={[stop.x, .031, center]} size={[.2, .012, TRACK_ENTRY_WIDTH]} color={ROAD_PAINT} />
    <Zebra name="pedestrian-crosswalk" x={x} z={center} width={TRACK_ENTRY_WIDTH} depth={depth} />
    <RoadLabel text="DỪNG" x={stop.x - 1.24} z={center} rotation={-Math.PI / 2} width={3.8} length={1.08} />
  </>;
}

function PedestrianCourse({ stage }) {
  return <>
    <PedestrianPaint course={stage.course} />
    <RoadsideSign {...crossingWarningSignPosition(stage.course)} kind="stop" />
  </>;
}

function ParkingMouthFillets({ stage, asphalt }) {
  const shapes = useMemo(() => [-1, 1].map(side => {
    const shape = new THREE.Shape();
    const edge = side < 0 ? stage.apron.top : stage.apron.bottom;
    const mouth = parkingMouthCurve(stage, side, 0);
    shape.moveTo(stage.mouth, -edge);
    shape.lineTo(stage.mouth - .4, -edge);
    shape.lineTo(stage.mouth - .4, -mouth.z);
    for (let index = 0; index <= 12; index++) {
      const point = parkingMouthCurve(stage, side, Math.PI * index / 24);
      shape.lineTo(point.x, -point.z);
    }
    shape.closePath();
    return shape;
  }), [stage]);
  return <mesh position-y={.021} rotation-x={-Math.PI / 2} receiveShadow>
    <shapeGeometry args={[shapes]} />
    <meshStandardMaterial color={EXAM_ASPHALT} map={asphalt} roughness={.98} />
  </mesh>;
}

function ExamCourseMarkings({ stage, asphalt, inactive }) {
  const { course, frame, entry, exit, bays, mouth, apron } = stage;
  const gates = { entry, exit, top: -8.8, bottom: -1.4 };
  const vertical = stage.lesson === 7;
  if (inactive) return null;
  return <group>
    <group position={[frame.x, 0, frame.z]} rotation-y={-frame.angle} scale-z={frame.mirrored ? -1 : 1}>
      <group position-z={5.1}>
        {bays ? <>
          {vertical && <ParkingMouthFillets stage={stage} asphalt={asphalt} />}
          {vertical && <Area zone={{ left: Math.min(mouth - .75, entry - PARKING_MOUTH_OVERLAP), right: entry + .02, ...apron }}
            color={EXAM_ASPHALT} texture={asphalt} opacity={1} y={.02} />}
          <Area zone={{ left: entry, right: exit, top: apron?.top ?? -4.83, bottom: apron?.bottom ?? .75 }}
            color={EXAM_ASPHALT} texture={asphalt} opacity={1} y={.016} />
          {parkingKerbs(stage).map(({ x, z, angle, length, inside, color, paintInset = .32 }) => <React.Fragment key={x + ',' + z}>
            <Box position={[x, .09, z]} rotation={[0, -angle, 0]} size={[length, .16, .23]} color={color} />
            <Box position={[x - Math.sin(angle) * inside * paintInset, .031, z + Math.cos(angle) * inside * paintInset]}
              rotation={[0, -angle, 0]} size={[length + .10, .009, EDGE_WIDTH]} color={ROAD_PAINT} />
          </React.Fragment>)}
          {!vertical && <Box position={[(entry + exit) / 2, .025, -6.9]}
            size={[exit - entry, .013, .15]} color="#efc650" />}
          {bays.map(bay => <React.Fragment key={bay.bay}>
            {vertical ? <>
              <Area zone={{ left: bay.zone.left - .32, right: bay.zone.right + .32, top: apron.bottom - .01, bottom: bay.zone.bottom + .35 }}
                color={EXAM_ASPHALT} texture={asphalt} opacity={1} y={.017} />
              <Box position={[(bay.zone.left + bay.zone.right) / 2, .032, bay.zone.bottom - .3]}
                size={[bay.zone.right - bay.zone.left, .010, .12]} color={ENTRY_PAINT} />
            </> : <Area zone={{ left: bay.zone.left - .28, right: bay.zone.right + .28,
              top: bay.zone.top - .08, bottom: bay.zone.bottom + .43 }}
              color={EXAM_ASPHALT} texture={asphalt} opacity={1} y={.017} />}
            {!vertical && <>
              <Box name="parallel-bay-entry" position={[(bay.zone.left + bay.zone.right) / 2, .032, bay.zone.top]}
                size={[bay.zone.right - bay.zone.left, .013, .11]} color="#efc650" />
              <Box name="parallel-rear-marker" position={[bay.zone.left + .35, .032, (bay.zone.top + bay.zone.bottom) / 2]}
                size={[.095, .013, bay.zone.bottom - bay.zone.top]} color="#efc650" />
              <RoadLabel text="B" x={(bay.zone.left + bay.zone.right) / 2} z={bay.zone.top - 1.02}
                rotation={-Math.PI / 2} width={.95} length={.95} />
              <DirectionArrow x={bay.zone.right - 1} z={bay.zone.top - 2.35} angle={0} turn="straight-right" scale={1.09} />
            </>}
          </React.Fragment>)}
          {vertical && <Box name={`vertical-parking-entry-${stage.site}`} position={[stage.entryMark ?? entry + 1.4, .032, (apron.top + apron.bottom) / 2]}
            size={[.14, .014, apron.bottom - apron.top]} color={ENTRY_PAINT} />}
        </> : course.stop?.type === 'pedestrian' ? <PedestrianCourse stage={stage} />
          : <CourseMarkings course={{ ...course, gates }} guides={false} asphalt={asphalt} />}
      </group>
    </group>
  </group>;
}

const YARD_BEDS = [[-78, -62, 0.92], [-42, -63, 1.15], [-27.2, -62, 1.12], [-36, 19, 1.1], [-53, 19, 1.2],
  [11, -29, 1.15], [11, -47, 1.04], [39, -50, 1.36], [65, -60, 1.2], [32, 53, 1.2], [-33, 59, 1.15]];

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
      <circleGeometry args={[0.10, 24]} />
      <meshBasicMaterial color={light?.color === color ? color === 'red' ? '#ff3b31' : color === 'amber' ? '#ffbd26' : '#65ff8d' : '#46544f'} />
    </mesh>)}
    <Sign text={String(light.seconds).padStart(2, '0')} position={[0, 3.15, 0.08]} width={0.96} height={0.57} post={false} fontSize={132}
      color="#202829" ink={light.color === 'red' ? '#ff796a' : light.color === 'amber' ? '#ffd358' : '#9bffae'} />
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

const ExamYard = memo(function ExamYard({ northSouth, eastWest, seconds, eastSeconds, weather, scenery, profile }) {
  const asphalt = useMemo(asphaltTexture, []);
  const grass = useMemo(grassTexture, []);
  useEffect(() => () => { asphalt.dispose(); grass.dispose(); }, [asphalt, grass]);
  const lights = [{ color: northSouth, seconds }, { color: eastWest, seconds: eastSeconds }];
  const { left, right, top, bottom } = EXAM_BOUNDS;
  const center = (left + right) / 2;
  const middle = (top + bottom) / 2;
  return <>
    <YardLighting weather={weather} fullYard scale={profile.scale} />
    <group scale={[profile.scale, 1, profile.scale]}>
    <Surroundings scenery={scenery} fullYard />
    <Box position={[center, -0.28, middle]} size={[right - left + 67, 0.45, bottom - top + 67]} color="#668052" />
    <mesh renderOrder={-3} position={[center, -0.05, middle]} rotation-x={-Math.PI / 2} receiveShadow>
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
    <WheelTrackGuidance texture={asphalt} />
    <ParkingSigns profile={profile} />
    {ROAD_JOINTS.map((stage, index) => <RoadStrip key={index} stage={stage} surface color={EXAM_ASPHALT} texture={asphalt} height={.015 + index * .00012} />)}
    <CourseKerbs />
    <mesh renderOrder={-2} position={[INTERSECTION_CENTER.x, -.012, INTERSECTION_CENTER.z]} receiveShadow>
      <boxGeometry args={[11.3, .05, 11.3]} />
      <meshStandardMaterial map={asphalt} color={EXAM_ASPHALT} roughness={0.97} depthWrite={false} />
    </mesh>
    <IntersectionPaint />
    {WARNING_SIGNS.map(sign => <RoadsideSign key={sign.kind + sign.x + ',' + sign.z} {...sign} />)}
    {SPEED_SIGNS.map(sign => <Sign key={sign.id} position={[sign.x, 1.5, sign.z]} rotation={sign.rotation}
      width={2.55} height={.48} fontSize={47} text={sign.text} color="#215687" ink="#fff" />)}
    <CurveEntryPavement asphalt={asphalt} />
    <CurveApproachMarkings />
    <VerticalParkingLabel parking={B_VERTICAL_PARKING} />
    <VerticalParkingLabel parking={B2_PARKING_ROADS[1]} />
    <VerticalParkingLabel parking={C1_PARKING_ROADS[1]} />
    <RoadsideSign {...B2_PARKING_SIGN} kind="parking" value={B2_PARKING_SIGN.text} />
    <VerticalParkingExit />
    <RoadsideSign {...C1_PARKING_SIGN} kind="parking" value={C1_PARKING_SIGN.text} />
    <RailApproach />
    <FinishParking />
    <SpeedApproach />
    <SpeedJunctionPaint asphalt={asphalt} />
    <SpeedExitMarkings parallelParking={profile.id === "B"} />
    {TRAFFIC_POSTS.map(([x, z, rotation, axis]) => <TrafficPost key={x + ',' + z} x={INTERSECTION_CENTER.x + x}
      z={INTERSECTION_CENTER.z + z} rotation={rotation} light={lights[axis]} />)}
    {INTERSECTION_CURBS.map(({ x, z, halfSize }) => <group key={x + ',' + z}>
      <Box position={[x, 0.06, z]} size={[halfSize * 2, 0.12, halfSize * 2]} color="#a8a393" />
      <FlowerBed x={x} z={z} radius={halfSize * 0.79} />
    </group>)}
    {C1_YARD_ROADS.map((stage, i) => <React.Fragment key={i}>
      {!stage.apron && <RoadStrip stage={stage.pavement ?? stage} surface color={EXAM_ASPHALT} texture={asphalt} height={.004 + i * .0004} />}
      {stage.course && <ExamCourseMarkings stage={stage} asphalt={asphalt} />}
      {stage.kind === 'corners' && <TransverseMark name="z-entry-C1" stage={stage} at={.9} width={2 * roadHalfWidthAt(stage.pavement, .9) - .10} color={ENTRY_PAINT} />}
      {stage.kind === 'curves' && <CurveEntranceMarkings stage={stage} licence="C1" />}
    </React.Fragment>)}
    {EXAM_ROUTE.map((stage, index) => <React.Fragment key={index}>
      {stage.kind !== 'finish' && !stage.apron && <RoadStrip stage={stage === FINISH_APPROACH ? FINISH_ROAD : stage.pavement ?? stage}
        surface color={EXAM_ASPHALT} texture={asphalt} height={0.006 + index * 0.00025} />}
      {stage.kind === 'corners' && <TransverseMark name="z-entry-B" stage={stage} at={.9} width={2 * roadHalfWidthAt(stage.pavement, .9) - .10} color={ENTRY_PAINT} />}
      {stage.kind === 'curves' && <CurveEntranceMarkings stage={stage} licence="B" />}
      {stage.course?.id === 'ghep-ngang' && profile.id === 'B' && <DirectionArrow {...pathPoint(stage, 3.1)} />}
      {stage.course && <ExamCourseMarkings stage={stage} asphalt={asphalt}
        inactive={profile.id === 'C1' && stage.course.id === 'ghep-ngang'} />}
      {stage.kind === 'speed' && profile.id === 'B' && <SpeedLanePaint stage={stage} profile={profile} />}
      {stage.kind === 'finish' && <FinishMarkings stage={stage} />}
      {['link', 'curves', 'corners', 'finish'].includes(stage.kind) && Array.from({ length: Math.floor(stage.length / 18) }, (_, i) => {
        const at = 9 + i * 18;
        if (stage === B_CURVE_EXIT || stage === VERTICAL_PARKING_APPROACH || stage === VERTICAL_PARKING_EXIT || stage === RAIL_APPROACH
          || stage === SPEED_APPROACH || stage === SPEED_EXIT || stage === FINISH_APPROACH || stage.kind === 'finish'
          || (stage === WHEEL_TRACK_APPROACH)) return null;
        if (stage.kind === 'curves' || stage.kind === 'link' && (stage.lesson === 6 || stage.lesson === 8 && stage.hazard && i === 0)) return null;
        if (stage.kind === 'link' && stage.lesson === 7 && !stage.hazard && stage.length - at < 16) return null;
        const { x, z, angle } = pathPoint(stage, at);
        if (Math.hypot(x - INTERSECTION_CENTER.x, z - INTERSECTION_CENTER.z) < 11) return null;
        return <DirectionArrow key={i} x={x} z={z} angle={angle} />;
      })}
    </React.Fragment>)}
    </group>
    {profile.id === 'C1' && <SpeedLanePaint stage={profile.route.find(stage => stage.kind === 'speed')} profile={profile} />}
  </>;
});

export function Yard({ course, guides, fullYard, lights, weather, scenery, profile }) {
  if (!fullYard) return <PracticeYard course={course} guides={guides} weather={weather} scenery={scenery} />;
  return <ExamYard northSouth={lights[0].color} eastWest={lights[1].color} seconds={lights[0].seconds} eastSeconds={lights[1].seconds} weather={weather} scenery={scenery} profile={profile} />;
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
    {course.stop?.type === 'pedestrian' && [-1, 1].map(side =>
      <group key={side} position-z={course.start.z}>
        <Box position={[center, .02, side * (ROAD_HALF_WIDTH - EDGE_INSET)]}
          size={[length, .01, EDGE_WIDTH]} color={ROAD_PAINT} />
        {curbBands(0, length).map(band => <Box key={band.start}
          position={[left + band.start + band.length / 2, .08, side * (ROAD_HALF_WIDTH + .21)]}
          size={[band.length, CURB_SIZE[1], CURB_SIZE[2]]} color={band.color} />)}
      </group>)}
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
    {course.stop?.type !== 'pedestrian' && Array.from({ length: Math.floor((length - 3) / 4) }, (_, i) => left + 5 + i * 4).map(x => <Box key={x}
      position={[x, 0.007, -8.75]} size={[1.65, 0.012, 0.105]} color="#c9b57a" />)}
    {[15.2, 16.0, 16.8].map(x => <Cone key={x} x={x} z={-3.55} />)}
    <CourseMarkings course={course} guides={guides} asphalt={asphalt} />
  </>;
}
