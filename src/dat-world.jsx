import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DAT_BUILDING_DEPTH, DAT_BUILDING_WIDTH, DAT_POLE_WIDTH, DAT_RAIL_LENGTH, DAT_RAIL_WIDTH,
  datPoint, datRoadWidth, datTrunkAt,
} from './dat.js';
import { DatFlora } from './dat-flora.jsx';
import { frontierBiome } from './dat-frontier.js';
import { datJunctionClear, datPaintPlan } from './dat-paint.js';
import { DAT_TRUNK_LANES, datSurfacePoint } from './dat-geometry.js';
import { locationOnPath } from './exam-layout.js';
import { DAT_KERB_HEIGHT, DAT_SIDEWALK_WIDTH, DAT_SIGNAL_POST, datSignal } from './dat-streets.js';
import { DAT_SCENERY_CHUNK, datChunk, datChunkKey } from './dat-road-lab.js';
import { asphaltTexture, Box, grassTexture, Sign, Tree } from './yard.jsx';
import { Exterior } from './vehicle-model.jsx';
import { DatEnvironment } from './dat-weather.jsx';
import { WalkerModel } from './dat-people.jsx';
import { RoadTrafficBody, TwoWheelerBody } from './dat-vehicles.jsx';
import { DELIVERY_APRON, DELIVERY_BAY } from './dat-delivery.js';

function surfaceGeometry(road, heightAt, left, right, lift) {
  const segments = Math.ceil(road.length / .8);
  const across = Math.max(6, Math.ceil((right(0) - left(0)) / 1.1));
  const vertices = [], indices = [], uv = [];
  for (let row = 0; row <= segments; row++) {
    const at = road.length * row / segments;
    const low = left(at), high = right(at);
    for (let col = 0; col <= across; col++) {
      const { x, z } = datSurfacePoint(road, at, low + (high - low) * col / across);
      vertices.push(x, heightAt(x, z) + (typeof lift === 'function' ? lift(x, z) : lift), z);
      uv.push(x / 13, z / 13);
      if (row && col) {
        const current = row * (across + 1) + col;
        const previous = current - across - 1;
        indices.push(previous - 1, previous, current - 1, previous, current, current - 1);
      }
    }
  }
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  mesh.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

const constant = value => () => value;
const getHeight = (route, point, lift = 0) => route.heightAt(point.x, point.z) + lift;

function Surface({ road, route, left, right, lift = .014, color, texture, roughness = .97 }) {
  const geometry = useMemo(() => surfaceGeometry(road, route.heightAt, left, right, lift), [road, route, left, right, lift]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial color={color} map={texture} roughness={roughness} side={THREE.DoubleSide} />
  </mesh>;
}

// Linear tints compensate for the green albedo of the shared grass texture.
const terrainTints = {
  desert: new THREE.Color().setRGB(4.9, 1.85, 1.35),
  steppe: new THREE.Color().setRGB(1.18, 1.62, .75),
  highlands: new THREE.Color('#b7c9ae'),
  plains: new THREE.Color('#c1cfac'),
  city: new THREE.Color('#b2c7a9'),
};

function Terrain({ route, texture, snow }) {
  const { left, right, top, bottom } = route.bounds;
  const geometry = useMemo(() => {
    const cell = Math.max(3, (right - left) / 600, (bottom - top) / 250);
    const ground = new THREE.PlaneGeometry(right - left + 30, bottom - top + 30,
      Math.ceil((right - left) / cell), Math.ceil((bottom - top) / cell));
    ground.rotateX(-Math.PI / 2);
    ground.translate((left + right) / 2, 0, (top + bottom) / 2);
    const points = ground.attributes.position;
    // Concentrate samples in the visible area. The outer terrain is behind fog.
    const refine = (v, mid, extent) => {
      const t = (v - mid) / extent;
      return mid + extent * t * (.22 + .78 * t * t);
    };
    for (let i = 0; i < points.count; i++) {
      let x = points.getX(i), z = points.getZ(i);
      if (route.reliefAt) {
        x = refine(x, (left + right) / 2, (right - left + 30) / 2);
        z = refine(z, (top + bottom) / 2, (bottom - top + 30) / 2);
      }
      const clearance = route.reliefAt && route.pavement({ x, z }) ? .34 : .095;
      points.setXYZ(i, x, (route.terrainAt ?? route.heightAt)(x, z) - clearance, z);
    }
    if (route.sectors) {
      const colors = new THREE.BufferAttribute(new Float32Array(points.count * 3), 3);
      const tint = new THREE.Color();
      const palette = route.sectors.map(({ route: part }) => terrainTints[part.biome ?? part.scenery] ?? terrainTints.plains);
      const regions = new Map();
      for (let i = 0; i < points.count; i++) {
        const x = points.getX(i), z = points.getZ(i);
        const index = Math.max(0, route.sectors.findLastIndex(sector => x >= sector.x));
        const blend = THREE.MathUtils.smoothstep(x - route.sectors[index].x, 0, 65);
        tint.copy(palette[Math.max(0, index - 1)]).lerp(palette[index], blend);
        if (route.exploration || route.continuous) {
          const distance = Math.max(-520 - x, -520 - z, z - 1160);
          if (distance > 0) {
            const key = Math.floor(x / 800) + ',' + Math.floor(z / 800);
            if (!regions.has(key)) regions.set(key, terrainTints[frontierBiome(route.seed, x, z, route.regions)]);
            tint.lerp(regions.get(key), Math.min(1, distance / 80));
          }
        }
        tint.multiplyScalar(1 + .085 * Math.sin(.065 * x + Math.sin(.04 * z)) * Math.cos(.09 * z));
        colors.setXYZ(i, tint.r, tint.g, tint.b);
      }
      ground.setAttribute('color', colors);
    }
    ground.computeVertexNormals();
    return ground;
  }, [route, left, right, top, bottom]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial key={snow ? 'snow' : 'grass'} vertexColors={!snow && !!route.sectors}
      color={snow ? '#d9e2e1' : route.sectors ? '#ffffff' : route.scenery === 'highlands' ? '#b7c9ae' : '#c1cfac'}
      map={snow ? null : texture} roughness={1} />
  </mesh>;
}

function RoadPaint({ route }) {
  const pavement = route.pavement;
  const plan = useMemo(() => datPaintPlan(route, pavement), [route, pavement]);
  const geometry = useMemo(() => {
    const vertices = [], indices = [], colors = [];
    const color = new THREE.Color();
    for (const line of plan.lines) {
      const { road, a, b, fromOffset, toOffset, width, color: ink } = line;
      const start = vertices.length / 3;
      const lift = road === route.main ? .037 : .061;
      color.set(ink);
      for (const [at, offset] of [[a, fromOffset], [b, toOffset]]) {
        for (const side of [-1, 1]) {
          const p = datSurfacePoint(road, at, offset + side * width / 2);
          vertices.push(p.x, getHeight(route, p, lift), p.z);
          colors.push(color.r, color.g, color.b);
        }
      }
      indices.push(start, start + 2, start + 1, start + 1, start + 2, start + 3);
    }
    return new THREE.BufferGeometry()
      .setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
      .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      .setIndex(indices);
  }, [route, plan]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <>
    <mesh geometry={geometry}><meshBasicMaterial vertexColors side={THREE.DoubleSide} /></mesh>
    <RoadArrows route={route} arrows={plan.arrows} />
    <BikeLanePaint route={route} pavement={pavement} />
    {route.junctions.flatMap(junction => [-1, 1].map(direction => {
      const at = direction < 0 ? junction.crossingAt : junction.reverseCrossingAt;
      const stopAt = direction < 0 ? junction.stopAt : junction.reverseStopAt;
      const p = datPoint(route.main, at);
      const width = datRoadWidth(route, at);
      const stopWidth = datRoadWidth(route, stopAt);
      const stop = datPoint(route.main, stopAt, -direction * stopWidth / 2);
      const stripes = Math.floor((width - .32) / .64);
      return <group key={`${junction.at}:${direction}`}>
        <group position={[p.x, getHeight(route, p, .054), p.z]} rotation-y={-p.angle}>
          {Array.from({ length: stripes * 2 + 1 }, (_, i) =>
            <Box key={i} position={[0, 0, (i - stripes) * .64]} size={[2.15, .014, .32]} color="#f2f0df" />)}
        </group>
        <group position={[stop.x, getHeight(route, stop, .054), stop.z]} rotation-y={-stop.angle}>
          <Box position={[0, 0, 0]} size={[.21, .015, stopWidth - .28]} color="#f2f0df" />
        </group>
      </group>;
    }))}
  </>;
}

function RoadArrows({ route, arrows }) {
  const ref = useRef(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-.13, -1.65);
    shape.lineTo(.13, -1.65);
    shape.lineTo(.13, .62);
    shape.lineTo(.5, .62);
    shape.lineTo(0, 1.65);
    shape.lineTo(-.5, .62);
    shape.lineTo(-.13, .62);
    shape.closePath();
    return new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const marker = new THREE.Object3D();
    arrows.forEach((point, index) => {
      marker.position.set(point.x, getHeight(route, point, .072), point.z);
      marker.rotation.y = point.yaw;
      marker.updateMatrix();
      ref.current.setMatrixAt(index, marker.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [arrows, route]);
  return arrows.length ? <instancedMesh ref={ref} args={[geometry, undefined, arrows.length]}>
    <meshBasicMaterial color="#f0eee2" side={THREE.DoubleSide} />
  </instancedMesh> : null;
}

function BikeLanePaint({ route, pavement }) {
  const mesh = useRef(null);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#eeeede';
    ctx.font = 'bold 26px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('XE', 48, 65);
    ctx.fillText('MÁY', 48, 106);
    ctx.beginPath();
    ctx.moveTo(48, 136);
    ctx.lineTo(35, 158);
    ctx.lineTo(43, 158);
    ctx.lineTo(43, 177);
    ctx.lineTo(53, 177);
    ctx.lineTo(53, 158);
    ctx.lineTo(61, 158);
    ctx.closePath();
    ctx.fill();
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const marks = useMemo(() => {
    const points = [];
    for (let at = 24; at < route.main.length - 10; at += 54) {
      if (!datTrunkAt(route, at) || !datJunctionClear(route, at, 1.6) || route.sideRoads.some(road =>
        Math.abs(at - road.at) < 9 || Math.abs(at - road.rejoins) < 9)) continue;
      for (const side of [-1, 1]) {
        const offset = side * DAT_TRUNK_LANES.motorcycleCentre;
        if ([-1.6, 0, 1.6].some(delta => pavement(datPoint(route.main, at + delta, offset),
          { ignore: route.main, margin: .35 }))) continue;
        points.push({ ...datPoint(route.main, at, offset), side });
      }
    }
    return points;
  }, [route, pavement]);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const decal = new THREE.Object3D();
    marks.forEach((p, i) => {
      decal.position.set(p.x, getHeight(route, p, .056), p.z);
      decal.rotation.set(-Math.PI / 2, 0, -p.angle - p.side * Math.PI / 2, 'YXZ');
      decal.updateMatrix();
      mesh.current.setMatrixAt(i, decal.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [route, marks]);
  return marks.length ? <instancedMesh ref={mesh} args={[undefined, undefined, marks.length]}>
    <planeGeometry args={[1.55, 3.1]} /><meshStandardMaterial map={texture} transparent alphaTest={.45} depthWrite={false} />
  </instancedMesh> : null;
}

const CITY_PALETTES = [
  ['#e5a077', '#f9d4a6', '#ad5945'],
  ['#739fcb', '#d1e5f5', '#426591'],
  ['#6ba88f', '#c5e3c3', '#376757'],
  ['#dec06b', '#fff0ba', '#957840'],
  ['#c8837a', '#f8cfc4', '#804d55'],
  ['#a59dbc', '#e4dceb', '#615778'],
];

function cityFacade(index, floors) {
  const [wall, trim, accent] = CITY_PALETTES[index % CITY_PALETTES.length];
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const ground = 198;
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = trim;
  ctx.fillRect(0, 4, 128, 8);
  ctx.fillRect(3, 0, 6, ground);
  ctx.fillRect(119, 0, 6, ground);
  const storey = (ground - 18) / floors;
  for (let floor = 0; floor < floors; floor++) {
    const y = 14 + storey * floor;
    const height = storey * .68;
    const columns = index % 3 === 0 ? [23, 75] : [15, 52, 89];
    const width = columns.length === 2 ? 30 : 24;
    for (const x of columns) {
      ctx.fillStyle = trim;
      ctx.fillRect(x - 3, y - 2, width + 6, height + 4);
      ctx.fillStyle = '#284a62';
      ctx.fillRect(x, y, width, height);
      ctx.fillStyle = '#4c8198';
      ctx.fillRect(x + 2, y + 2, width * .4, height * .84);
      ctx.fillStyle = accent;
      ctx.fillRect(x + width / 2 - 1, y, 2, height);
      ctx.fillRect(x, y + height * .45, width, 1.5);
      if ((floor + index) % 3 === 0) {
        ctx.fillStyle = '#476948';
        ctx.fillRect(x - 2, y + height, width + 4, 4);
      }
    }
    ctx.fillStyle = accent;
    ctx.fillRect(0, y + storey - 5, 128, 3);
  }
  ctx.fillStyle = accent;
  ctx.fillRect(0, ground, 128, 58);
  ctx.fillStyle = '#293f4a';
  ctx.fillRect(13, 218, 66, 35);
  ctx.fillRect(93, 217, 22, 39);
  ctx.fillStyle = '#497284';
  ctx.fillRect(16, 220, 59, 26);
  ctx.fillStyle = trim;
  ctx.fillRect(8, 203, 111, 10);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Building({ height, index, city }) {
  const floors = Math.max(1, Math.round((height - 2.8) / 2.5));
  const facade = useMemo(() => city ? cityFacade(index, floors) : null, [city, floors, index]);
  useEffect(() => () => facade?.dispose(), [facade]);
  const [wall, trim, accent] = city ? CITY_PALETTES[index % CITY_PALETTES.length] : ['#d4b993', '#bba98c', '#a75440'];
  return <>
    <mesh position={[0, height / 2, 0]} receiveShadow>
      <boxGeometry args={[DAT_BUILDING_WIDTH, height, DAT_BUILDING_DEPTH]} />
      {city ? ['side', 'side', 'roof', 'wall', 'front', 'back'].map((face, i) =>
        <meshStandardMaterial key={face + i} attach={`material-${i}`}
          color={i === 2 ? trim : i === 3 ? wall : '#ffffff'}
          map={i === 2 || i === 3 ? null : facade} roughness={.86} />)
        : <meshStandardMaterial color={wall} roughness={.86} />}
    </mesh>
    <Box position={[0, height + .15, 0]} size={[DAT_BUILDING_WIDTH + .4, .3, DAT_BUILDING_DEPTH + .4]} color={accent} />
    {city ? <>
      <Box position={[0, height + .41, 0]} size={[DAT_BUILDING_WIDTH * (index % 2 ? .86 : .57), .24, DAT_BUILDING_DEPTH * .79]} color={trim} />
      {[-1, 1].map(side => <Box key={side} position={[0, height * .22, side * (DAT_BUILDING_DEPTH / 2 + .16)]}
        size={[DAT_BUILDING_WIDTH * .82, .16, .42]} color={accent} />)}
    </> : <>
      {[-1, 1].map(side => <Box key={side} position={[-1.25, 1.8, side * (DAT_BUILDING_DEPTH / 2 + .01)]}
        size={[3.3, .93, .035]} color="#4d6c76" />)}
      <Box position={[2.2, .99, 3.52]} size={[1.28, 1.98, .035]} color="#566259" />
    </>}
  </>;
}

const VILLAGE_WALLS = ['#e3c799', '#d9d1b1', '#b8cabc', '#dbb6a3', '#c3b9a3'];
const VILLAGE_ROOFS = ['#9a493b', '#6f443d', '#a6533e', '#505d58'];

function VillageHouse({ width, depth, height, index }) {
  const roof = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-.5, 0);
    shape.lineTo(0, 1);
    shape.lineTo(.5, 0);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
  }, []);
  useEffect(() => () => roof.dispose(), [roof]);
  const front = depth / 2;
  return <>
    <Box position={[0, height / 2, 0]} size={[width, height, depth]} color={VILLAGE_WALLS[index % VILLAGE_WALLS.length]} />
    <mesh geometry={roof} position={[0, height, -front - .28]} scale={[width + .55, 1.3, depth + .56]} receiveShadow>
      <meshStandardMaterial color={VILLAGE_ROOFS[index % VILLAGE_ROOFS.length]} roughness={.88} />
    </mesh>
    <Box position={[0, .99, front + .025]} size={[1.2, 1.98, .05]} color="#5c483a" />
    <Box position={[0, .09, front + .28]} size={[1.6, .18, .56]} color="#afaa91" />
    {(height > 4 ? [1.6, 3.7] : [1.6]).flatMap(y => [-1, 1].map(side => <Box key={`${y}:${side}`}
      position={[side * width * .28, y, front + .03]} size={[1.22, .88, .045]} color="#486469" />))}
  </>;
}

function MountainRidges({ route }) {
  const profile = useMemo(() => [[0, 1], [.18, .87], [.48, .72], [.76, .45], [.96, .16], [1, 0]]
    .map(([height, radius]) => new THREE.Vector2(radius, height)), []);
  return route.ridges.map(({ x, z, height, radiusX, radiusZ, desert }, i) =>
    <mesh key={i} position={[x, route.heightAt(x, z) - .8, z]} scale={[radiusX, height, radiusZ]} receiveShadow>
      <latheGeometry args={[profile, 13, 0, Math.PI * 2]} />
      <meshStandardMaterial color={desert ? (i % 2 ? '#bc6943' : '#d18752') : i % 2 ? '#617d58' : '#789466'} flatShading />
    </mesh>);
}

function VillagePowerLines({ route }) {
  const geometry = useMemo(() => {
    const positions = [];
    const poles = route.powerPoles;
    for (let i = 1; i < poles.length; i++) {
      const a = poles[i - 1], b = poles[i];
      if (b.at - a.at > 52) continue;
      const ya = getHeight(route, a, 6.1), yb = getHeight(route, b, 6.1);
      for (const lateral of [-.48, 0, .48]) {
        const point = t => [
          a.x + (b.x - a.x) * t - Math.sin(a.angle) * lateral,
          ya + (yb - ya) * t - .85 * 4 * t * (1 - t),
          a.z + (b.z - a.z) * t + Math.cos(a.angle) * lateral,
        ];
        for (let s = 0; s < 12; s++) positions.push(...point(s / 12), ...point((s + 1) / 12));
      }
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  }, [route]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <lineSegments geometry={geometry}><lineBasicMaterial color="#333a36" /></lineSegments>;
}

function Scenery({ route }) {
  const plains = route.scenery === 'plains';
  const villageWidth = route.village && datRoadWidth(route, route.village.at);
  return <>
    {route.powerPoles.length > 1 && <VillagePowerLines route={route} />}
    {plains && route.biome !== 'steppe' && <RiceFields route={route} />}
    {route.bridges.map(bridge => <group key={bridge.at} position={[bridge.x, bridge.waterY, bridge.z]} rotation-y={-bridge.angle}>
      <Box position={[0, -.04, 0]} size={[18, .08, 95]} color="#3d7e8c" roughness={.28} />
      <Box position={[0, getHeight(route, bridge) - bridge.waterY - .23, 0]}
        size={[16.4, .42, datRoadWidth(route, bridge.at) * 2 + .64]} color="#939998" />
      {[-1, 1].map(side => <Box key={side} position={[side * 6.3, getHeight(route, bridge) - bridge.waterY - .92, 0]}
        size={[.65, 1.55, datRoadWidth(route, bridge.at) * 2 + .6]} color="#868e88" />)}
    </group>)}
    {route.village && <group position={[route.village.x, getHeight(route, route.village), route.village.z]}
      rotation-y={-route.village.angle}>
      <Box position={[0, 4.42, 0]} size={[.62, .56, villageWidth * 2 + 1.8]} color="#d5b18a" />
      <Box position={[0, 4.8, 0]} size={[1.08, .27, villageWidth * 2 + 2.35]} color="#914737" />
      <Sign text={route.id === 'bui-xa' ? 'BÙI XÁ' : 'CỔNG LÀNG'} position={[-.344, 4.42, 0]} rotation={-Math.PI / 2} width={3.05} height={.45}
        color="#6e382c" ink="#ffe2ac" post={false} />
    </group>}
  </>;
}

function RiceFields({ route }) {
  const mesh = useRef(null);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    const shades = ['#91a760', '#819b51', '#9cac64', '#6e943f', '#88a55b', '#a9b879'];
    route.fields.forEach((field, index) => {
      const y = getHeight(route, field);
      transform.position.set(field.x, y - .05, field.z);
      transform.rotation.y = -field.angle;
      transform.scale.set(field.length, .14, field.width);
      transform.updateMatrix();
      mesh.current.setMatrixAt(index * 8, transform.matrix);
      mesh.current.setColorAt(index * 8, color.set(field.corn ? '#877743' : shades[field.hue]));
      for (let row = 0; row < 7; row++) {
        const offset = (row - 3) * field.width / 8;
        transform.position.set(field.x - Math.sin(field.angle) * offset, y + (field.corn ? .19 : .028),
          field.z + Math.cos(field.angle) * offset);
        transform.scale.set(field.length - .35, field.corn ? .38 : .035, field.corn ? .52 : .23);
        transform.updateMatrix();
        mesh.current.setMatrixAt(index * 8 + 1 + row, transform.matrix);
        mesh.current.setColorAt(index * 8 + 1 + row, color.set(field.corn ? '#587238' : '#607d38'));
      }
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [route]);
  return <instancedMesh ref={mesh} args={[undefined, undefined, route.fields.length * 8]} receiveShadow>
    <boxGeometry /><meshStandardMaterial />
  </instancedMesh>;
}

function Terrace({ object, ground }) {
  return <group position={[object.x, ground, object.z]} rotation-y={-object.angle}>
    {Array.from({ length: object.tiers }, (_, i) => {
      const length = 22 - i * 2.1;
      const width = 17 - i * 2.8;
      const centre = -i * .72;
      return <group key={i} position={[0, i * object.rise, centre]}>
        <Box position={[0, object.rise / 2, 0]} size={[length, object.rise, width]} color="#8b7950" />
        <Box position={[0, object.rise, 0]} size={[length - .1, .09, width - .1]} color={i % 2 ? '#a3ad50' : '#759245'} />
        {[.35, .76, 1.17].map(inset => <Box key={inset} position={[0, object.rise + .058, width / 2 - inset]}
          size={[length - .35, .025, .13]} color="#4d713f" />)}
      </group>;
    })}
  </group>;
}

function DatSidewalks({ route }) {
  const curbs = useRef(null);
  const sidewalks = useRef(null);
  const tiles = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    const colors = ['#ded3c2', '#cbbcac', '#e6dbcb'];
    ctx.fillStyle = '#8c8073';
    ctx.fillRect(0, 0, 96, 96);
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < 3; column++) {
        ctx.fillStyle = colors[(row * 2 + column) % colors.length];
        ctx.fillRect(column * 32 + 1, row * 32 + 1, 30, 30);
      }
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => tiles.dispose(), [tiles]);
  useLayoutEffect(() => {
    if (!curbs.current || !sidewalks.current) return;
    const transform = new THREE.Object3D();
    route.kerbs.forEach((p, index) => {
      transform.position.set(p.x, getHeight(route, p, DAT_KERB_HEIGHT / 2), p.z);
      transform.rotation.y = -p.angle;
      transform.scale.set(p.length, DAT_KERB_HEIGHT, .28);
      transform.updateMatrix();
      curbs.current.setMatrixAt(index, transform.matrix);
      const { x, z } = p.sidewalk;
      transform.position.set(x, route.heightAt(x, z) + DAT_KERB_HEIGHT / 2 - .017, z);
      transform.scale.set(p.length, DAT_KERB_HEIGHT, DAT_SIDEWALK_WIDTH);
      transform.updateMatrix();
      sidewalks.current.setMatrixAt(index, transform.matrix);
    });
    curbs.current.instanceMatrix.needsUpdate = true;
    sidewalks.current.instanceMatrix.needsUpdate = true;
    curbs.current.computeBoundingSphere();
    sidewalks.current.computeBoundingSphere();
  }, [route]);
  if (!route.kerbs.length) return null;
  return <>
    <instancedMesh ref={curbs} args={[undefined, undefined, route.kerbs.length]} receiveShadow>
      <boxGeometry /><meshStandardMaterial color="#d0d0c0" />
    </instancedMesh>
    <instancedMesh ref={sidewalks} args={[undefined, undefined, route.kerbs.length]} receiveShadow>
      <boxGeometry /><meshStandardMaterial map={tiles} roughness={.88} />
    </instancedMesh>
  </>;
}

function BranchGuardrails({ route }) {
  const beams = useRef(null);
  const posts = useRef(null);
  const rails = route.branchRails;
  const supports = useMemo(() => rails.filter(rail => rail.post), [rails]);
  useLayoutEffect(() => {
    if (!beams.current || !posts.current) return;
    const part = new THREE.Object3D();
    rails.forEach((rail, i) => {
      part.position.set(rail.x, 0, rail.z);
      const rise = getHeight(route, rail.b) - getHeight(route, rail.a);
      part.position.y = (getHeight(route, rail.a) + getHeight(route, rail.b)) / 2 + .61;
      part.rotation.set(0, -rail.angle, Math.atan2(rise, rail.length), 'YXZ');
      part.scale.set(Math.hypot(rail.length, rise), .2, .17);
      part.updateMatrix();
      beams.current.setMatrixAt(i, part.matrix);
    });
    supports.forEach((rail, i) => {
      part.position.set(rail.x, getHeight(route, rail) + .32, rail.z);
      part.rotation.set(0, -rail.angle, 0);
      part.scale.set(.12, .64, .14);
      part.updateMatrix();
      posts.current.setMatrixAt(i, part.matrix);
    });
    for (const { current } of [beams, posts]) {
      current.instanceMatrix.needsUpdate = true;
      current.computeBoundingSphere();
    }
  }, [route, rails, supports]);
  return rails.length ? <>
    <instancedMesh ref={beams} args={[undefined, undefined, rails.length]} receiveShadow>
      <boxGeometry /><meshStandardMaterial color="#b6c4bf" metalness={.28} roughness={.59} />
    </instancedMesh>
    <instancedMesh ref={posts} args={[undefined, undefined, supports.length]} receiveShadow>
      <boxGeometry /><meshStandardMaterial color="#788984" />
    </instancedMesh>
  </> : null;
}

const LIGHT_COLORS = { red: '#ff3230', yellow: '#ffc12e', green: '#33ed77' };
const LIGHTS = Object.keys(LIGHT_COLORS);

function DatTrafficLight({ point, route, junction, session }) {
  const bulbs = useRef([]);
  useFrame(() => {
    const color = datSignal(junction, session.current.datClock)[point.axis];
    bulbs.current.forEach((bulb, i) => { bulb.emissiveIntensity = LIGHTS[i] === color ? 2 : .025; });
  });
  return <group position={[point.x, getHeight(route, point), point.z]} rotation-y={-point.angle - point.turn}>
    <Box position={[0, 1.58, 0]} size={[DAT_SIGNAL_POST, 3.16, DAT_SIGNAL_POST]} color="#546269" />
    <Box position={[0, 3.33, .02]} size={[.48, 1.22, .34]} color="#242c31" />
    {LIGHTS.map((name, i) => <mesh key={name} position={[0, 3.72 - i * .38, .212]}>
      <circleGeometry args={[.158, 24]} />
      <meshStandardMaterial ref={bulb => { if (bulb) bulbs.current[i] = bulb; }}
        color="#242c31" emissive={LIGHT_COLORS[name]} emissiveIntensity={.025} />
    </mesh>)}
  </group>;
}

function DatPedestrian({ route, person, session, index }) {
  const walker = useRef(null);
  const state = () => session.current.datWalkers.get(person);
  useFrame(() => {
    if (!walker.current) return;
    const p = state()?.pose;
    walker.current.visible = Boolean(p);
    if (!p) return;
    walker.current.position.set(p.x, getHeight(route, p, person.cross ? .018 : .13), p.z);
    walker.current.rotation.y = -Math.PI / 2 - p.angle;
  });
  return <group ref={walker} visible={false}>
    <WalkerModel color={person.color} index={index} state={state} />
  </group>;
}

function DatCityLife({ route, session }) {
  return [...route.junctions, ...route.villageWalking].map((junction, junctionIndex) => <React.Fragment key={`${junction.at}:${junctionIndex}`}>
    {junction.lights.map(point => <DatTrafficLight key={point.turn} point={point} route={route} junction={junction} session={session} />)}
    {junction.people.map((person, i) => <DatPedestrian key={i} route={route} person={person}
      session={session} index={junctionIndex * 3 + i} />)}
  </React.Fragment>);
}

function DatTrafficVehicle({ bot, route, session }) {
  const root = useRef(null);
  const body = useRef(null);
  const rider = useRef(null);
  const frontWheels = useRef([]);
  const spinningWheels = useRef([]);
  const signals = useRef({});
  useFrame(() => {
    if (!root.current || !body.current) return;
    const car = session.current;
    root.current.visible = bot.visible && Math.hypot(bot.x - car.x, bot.z - car.z) < 160;
    if (!root.current.visible) return;
    const ground = route.heightAt(bot.x, bot.z);
    const wheelbase = bot.vehicle.wheelbase;
    const frontX = bot.x - Math.sin(bot.yaw) * wheelbase;
    const frontZ = bot.z - Math.cos(bot.yaw) * wheelbase;
    const pitch = Math.atan2(route.heightAt(frontX, frontZ) - ground, wheelbase);
    const { bump, crash } = bot;
    const fade = bump ? bump.remaining / .65 : 0;
    const lean = bump ? -bump.side * bump.strength * Math.sin(fade * Math.PI) * fade * .19 : 0;
    const bodyRoll = crash ? crash.bike.roll : lean;
    body.current.position.set(bot.x, ground + (crash ? Math.abs(Math.sin(bodyRoll)) * .19 : 0), bot.z);
    body.current.rotation.set(crash ? 0 : pitch, bot.yaw, bodyRoll, 'YXZ');
    if (rider.current) {
      if (crash) {
        const fallen = crash.rider;
        const height = route.heightAt(fallen.x, fallen.z) + crash.lift + Math.abs(Math.sin(fallen.roll)) * .18;
        rider.current.position.set(fallen.x, height, fallen.z);
        rider.current.rotation.set(0, fallen.yaw, fallen.roll, 'YXZ');
      } else {
        rider.current.position.copy(body.current.position);
        rider.current.rotation.copy(body.current.rotation);
      }
    }
    for (const wheel of spinningWheels.current) if (wheel) wheel.rotation.x = -bot.travel / bot.vehicle.wheelRadius;
    if (signals.current.left) signals.current.left.visible = false;
    if (signals.current.right) signals.current.right.visible = false;
  });
  return <group ref={root} visible={false}>
    {bot.vehicle.kind === 'car' ? <group ref={body}>
      {bot.vehicle.existing ? <Exterior vehicle={bot.vehicle} frontWheels={frontWheels}
        spinningWheels={spinningWheels} signals={signals} decal="" />
        : <RoadTrafficBody vehicle={bot.vehicle} wheelRefs={spinningWheels} />}
    </group> : <TwoWheelerBody bot={bot} bodyRef={body} riderRef={rider} wheelRefs={spinningWheels} />}
  </group>;
}

function SpeedSign({ text, position, angle }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#b92629';
    ctx.beginPath(); ctx.arc(64, 64, 63, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffdf2';
    ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#18201e';
    ctx.font = 'bold 56px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 67);
    return new THREE.CanvasTexture(canvas);
  }, [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={position} rotation-y={-angle}>
    <Box position={[0, -.72, -.06]} size={[.085, 1.63, .085]} color="#4f534b" />
    <mesh><circleGeometry args={[.47, 32]} /><meshBasicMaterial map={texture} transparent alphaTest={.45} /></mesh>
  </group>;
}

function WarningSign({ code, position, angle }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(80, 12);
    ctx.lineTo(150, 138);
    ctx.lineTo(10, 138);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#fbd451';
    ctx.fill();
    ctx.strokeStyle = '#be3027';
    ctx.lineWidth = 11;
    ctx.stroke();
    if (code === 'W.209') {
      ctx.fillStyle = '#1d2422';
      ctx.fillRect(65, 56, 30, 64);
      ['#ef5a46', '#f9c83f', '#46a76a'].forEach((paint, i) => {
        ctx.fillStyle = paint;
        ctx.beginPath();
        ctx.arc(80, 68 + 20 * i, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.beginPath();
      ctx.moveTo(39, 114);
      ctx.quadraticCurveTo(57, 113, 62, 94);
      ctx.quadraticCurveTo(70, 70, 79, 94);
      ctx.quadraticCurveTo(84, 107, 90, 99);
      ctx.quadraticCurveTo(100, 81, 109, 104);
      ctx.quadraticCurveTo(114, 114, 121, 114);
      ctx.strokeStyle = '#1d2422';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [code]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group name={code} position={position} rotation-y={-angle}>
    <Box position={[0, -.76, -.06]} size={[.085, 1.78, .085]} color="#596562" />
    <mesh><planeGeometry args={[.92, .92]} /><meshBasicMaterial map={texture} transparent alphaTest={.45} /></mesh>
  </group>;
}

function RoadsideObjects({ route, objects = route.objects }) {
  return objects.map((object, index) => {
    const { x, z, angle, kind } = object;
    const y = getHeight(route, object);
    if (kind === 'traffic') return null;
    if (kind === 'village-pond' || kind === 'village-well') {
      const well = kind === 'village-well';
      return <group key={index} position={[x, y, z]}>
        <mesh position={[0, well ? .36 : .02, 0]} receiveShadow>
          <cylinderGeometry args={[object.radius, object.radius, well ? .72 : .14, well ? 20 : 34]} />
          <meshStandardMaterial color={well ? '#ada994' : '#928460'} roughness={.96} />
        </mesh>
        <mesh position={[0, well ? .725 : .11, 0]} rotation-x={-Math.PI / 2} scale={[1, well ? 1 : .91, 1]} receiveShadow>
          <circleGeometry args={[object.radius - (well ? .22 : .7), 34]} />
          <meshStandardMaterial color={well ? '#27494b' : '#427e79'} roughness={.28} />
        </mesh>
      </group>;
    }
    if (kind === 'village-banyan') return <group key={index} position={[x, y, z]}>
      <Box position={[0, 1.45, 0]} size={[1.25, 2.9, 1.2]} color="#654e37" />
      {[-1, 0, 1].map((side, i) => <mesh key={side} position={[side * 1.65, 4.2 + Number(side === 0), i % 2 ? .8 : -.7]}
        scale={[3.1, 1.9, 2.75]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={side === 0 ? '#446f33' : '#557e3d'} flatShading />
      </mesh>)}
    </group>;
    if (kind === 'delivery-building') return <group key={index} position={[x, y, z]}>
      <Box position={[0, 1.8, 0]} size={[9, 3.6, 7]} color={object.market ? '#cdad7a' : '#a7b4b0'} />
      <Box position={[0, 3.65, 0]} size={[9.35, .22, 7.35]} color={object.market ? '#a44937' : '#45625a'} />
      <Box position={[0, 1.15, -3.51]} size={[3.6, 2.3, .06]} color="#36433e" />
      {object.market && <Box position={[0, 2.57, -3.95]} size={[8, .14, 1.4]} color="#a44937" />}
    </group>;
    if (kind === 'terrace') return <Terrace key={index} object={object} ground={y} />;
    if (kind === 'village-post') return <group key={index} position={[x, y, z]} rotation-y={-angle}>
      <Box position={[0, 2.19, 0]} size={[.57, 4.38, .57]} color="#c39a73" />
      <Box position={[0, .22, 0]} size={[.73, .44, .73]} color="#8b7663" />
    </group>;
    if (kind === 'bridge-rail') return <group key={index} position={[x, y, z]} rotation-y={-angle}>
      <Box position={[0, .81, 0]} size={[17, .19, .21]} color="#b4c3c0" />
      <Box position={[0, .43, 0]} size={[17, .12, .16]} color="#869996" />
      {[-8.2, -4.1, 0, 4.1, 8.2].map(at => <Box key={at} position={[at, .4, 0]} size={[.17, .8, .23]} color="#758986" />)}
    </group>;
    if (kind === 'rail') return <Box key={index} position={[x, y + .57, z]}
      rotation={[0, -angle, 0]} size={[DAT_RAIL_LENGTH, .19, DAT_RAIL_WIDTH]} color="#aebdb9" />;
    if (kind === 'sign' && object.style === 'speed') return <SpeedSign key={index} text={object.text} angle={angle} position={[x, y + object.height, z]} />;
    if (kind === 'sign' && object.style?.startsWith('W.')) return <WarningSign key={index}
      code={object.style} angle={angle} position={[x, y + object.height, z]} />;
    if (kind === 'sign' && object.style === 'place-name') return <Sign key={index} text={object.text}
      position={[x, y + object.height, z]} rotation={-angle} width={2.65} height={.48}
      color="#174a80" ink="#fffdf1" />;
    if (kind === 'sign' && object.style === 'street-name') return <group key={index} position={[x, y, z]} rotation-y={-angle}>
      <Box position={[0, 1.24, 0]} size={[.085, 2.48, .085]} color="#596562" />
      <Sign text={object.text} position={[0, 2.48, .055]} width={2.65} height={.38}
        color="#174a80" ink="#fffdf1" post={false} />
      <Sign text={object.secondary} position={[0, 2.03, -.055]} rotation={Math.PI / 2} width={2.45} height={.37}
        color="#174a80" ink="#fffdf1" post={false} />
    </group>;
    if (object.cactus) return <group key={index} position={[x, y - .12, z]} scale={object.scale} rotation-y={object.seed}>
      <Box position={[0, 1.35, 0]} size={[.34, 2.7, .34]} color="#527855" />
      {[-1, 1].map(side => <group key={side} position={[0, 1.15 + side * .23, 0]}>
        <Box position={[side * .33, 0, 0]} size={[.65, .21, .21]} color="#62885b" />
        <Box position={[side * .58, .37, 0]} size={[.21, .9, .21]} color="#62885b" />
      </group>)}
    </group>;
    if (kind === 'utility-pole') return <group key={index} position={[x, y, z]} rotation-y={-angle}>
      <Box position={[0, 3.16, 0]} size={[.26, 6.32, .26]} color="#99968b" />
      <Box position={[0, 5.94, 0]} size={[.16, .12, 1.2]} color="#4f5149" />
      {[-.48, 0, .48].map(side => <Box key={side} position={[0, 6.03, side]} size={[.13, .18, .13]} color="#dbd8c5" />)}
    </group>;
    if (kind === 'pole') return <group key={index} position={[x, y, z]}>
      <Box position={[0, 2.3, 0]} size={[DAT_POLE_WIDTH, 4.6, DAT_POLE_WIDTH]} color="#687773" />
      <Box position={[0, 4.6, 0]} size={[.43, .14, .59]} color="#e8e4cf" />
    </group>;
    return <group key={index} position={[x, y - .14, z]} rotation-y={-angle}>
      {kind === 'building' ? object.villageHouse ? <VillageHouse {...object} />
        : <Building city={object.city} height={object.height} index={object.index} />
        : <Tree x={0} z={0} scale={object.scale} seed={object.seed} />}
    </group>;
  });
}

function DeliveryMarkings({ route }) {
  const apron = DELIVERY_APRON;
  const bay = DELIVERY_BAY;
  const bayMidX = (bay.left + bay.right) / 2;
  const bayMidZ = (bay.top + bay.bottom) / 2;
  return <>
    <Box position={[(apron.left + apron.right) / 2, .005, (apron.top + apron.bottom) / 2]}
      size={[apron.right - apron.left, .04, apron.bottom - apron.top]} color="#747b78" />
    <Surface road={route.main} route={route} left={constant(1.69)} right={constant(1.91)} lift={.056} color="#48cbea" />
    {[bay.top, bay.bottom].map(z => <Box key={z} position={[bayMidX, .065, z]}
      size={[bay.right - bay.left, .025, .14]} color="#ffe081" />)}
    <Box position={[bay.left, .065, bayMidZ]} size={[.14, .025, bay.bottom - bay.top]} color="#ffe081" />
    <Sign text="Ô GIAO HÀNG" position={[bay.left, 1.35, bay.bottom + 2]} width={2.25} height={.55}
      color="#3e6550" ink="#fff4df" />
  </>;
}

function ExplorationScenery({ route, session }) {
  const [chunk, setChunk] = useState(() => ({ x: datChunk(session.current.x), z: datChunk(session.current.z) }));
  const currentChunk = useRef(chunk);
  useFrame(() => {
    const next = { x: datChunk(session.current.x), z: datChunk(session.current.z) };
    if (next.x === currentChunk.current.x && next.z === currentChunk.current.z) return;
    currentChunk.current = next;
    setChunk(next);
  });
  const objectsByChunk = useMemo(() => {
    const groups = new Map();
    for (const object of route.objects) {
      const id = datChunkKey(datChunk(object.x), datChunk(object.z));
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(object);
    }
    return groups;
  }, [route]);
  const neighborhood = Array.from({ length: 25 }, (_, i) =>
    datChunkKey(chunk.x - 2 + i % 5, chunk.z - 2 + Math.floor(i / 5)));
  const left = (chunk.x - 2) * DAT_SCENERY_CHUNK;
  const right = (chunk.x + 3) * DAT_SCENERY_CHUNK;
  return <>
    {neighborhood.map(id => objectsByChunk.has(id) &&
      <RoadsideObjects key={id} route={route} objects={objectsByChunk.get(id)} />)}
    {route.sectors.map(sector => sector.x + sector.route.bounds.right >= left && sector.x + sector.route.bounds.left <= right &&
      <group key={sector.at} position={[sector.x, 0, sector.z]}><Scenery route={sector.route} /></group>)}
  </>;
}

// Keep rendering local even when the saved corridor is kilometres away.
function useLocalWorld(source, session) {
  const [center, setCenter] = useState(() => ({ x: session.current.x, z: session.current.z }));
  useFrame(() => {
    if (!source.continuous && !source.exploration) return;
    const { x, z } = session.current;
    if (Math.abs(center.x - x) > 170 || Math.abs(center.z - z) > 170) setCenter({ x, z });
  });
  return useMemo(() => {
    if (!source.continuous && !source.exploration) return source;
    const { x, z } = center;
    const near = p => Math.abs(p.x - x) <= 550 && Math.abs(p.z - z) <= 550;
    const sideRoads = source.sideRoads.filter(road => road.points.some((p, i) => {
      if (near(p)) return true;
      if (!i) return false;
      const prev = road.points[i - 1];
      return Math.min(p.x, prev.x) <= x + 550 && Math.max(p.x, prev.x) >= x - 550
        && Math.min(p.z, prev.z) <= z + 550 && Math.max(p.z, prev.z) >= z - 550;
    }));
    return { ...source, sideRoads, branchRails: source.branchRails.filter(near),
      bounds: { left: x - 590, right: x + 590, top: z - 590, bottom: z + 590 } };
  }, [source, center]);
}

export const DatWorld = memo(function DatWorld({ route: source, weather, session }) {
  const route = useLocalWorld(source, session);
  const texture = useMemo(asphaltTexture, []);
  const grass = useMemo(grassTexture, []);
  useEffect(() => () => { texture.dispose(); grass.dispose(); }, [texture, grass]);
  const left = useMemo(() => at => -datRoadWidth(route, at), [route]);
  const right = useMemo(() => at => datRoadWidth(route, at), [route]);
  const trailLift = useMemo(() => (x, z) => {
    const point = locationOnPath(route.main, { x, z });
    const clear = Math.max(0, Math.min(1, (point.distance - datRoadWidth(route, point.at)) / .55));
    return -.11 + clear * .115;
  }, [route]);
  const { left: x0, right: x1, top: z0, bottom: z1 } = route.bounds;
  const asphalt = weather === 'rain' ? '#78878f' : weather === 'snow' ? '#b7c2ce' : '#b2bbbe';
  return <>
    <DatEnvironment weather={weather} session={session} route={route} />
    <mesh position={[(x0 + x1) / 2, -3, (z0 + z1) / 2]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[x1 - x0 + 150, z1 - z0 + 120]} />
      <meshStandardMaterial color={weather === 'snow' ? '#d9e2e1' : '#7f975b'} roughness={1} />
    </mesh>
    {(source.continuous || source.exploration) && <DatFlora route={source} session={session} />}
    <Terrain route={route} texture={grass} snow={weather === 'snow'} />
    <MountainRidges route={route} />
    <DatSidewalks route={route} />
    <BranchGuardrails route={route} />
    <Surface road={route.main} route={route} left={left} right={right} texture={texture}
      color={asphalt}
      roughness={weather === 'rain' ? .58 : .97} />
    {route.sideRoads.map((branch, i) => <Surface key={i} road={branch} route={route} left={constant(-branch.width)} right={constant(branch.width)}
      color={branch.kind === 'trail' ? '#a98b60' : asphalt} texture={branch.kind === 'trail' ? undefined : texture}
      roughness={weather === 'rain' ? .58 : .97} lift={branch.kind === 'trail' ? trailLift : .024} />)}
    <RoadPaint route={route} />
    {route.delivery && <DeliveryMarkings route={route} />}
    {route.exploration || route.continuous ? <ExplorationScenery route={route} session={session} /> : <>
      {route.sectors ? route.sectors.map(sector => <group key={sector.at} position={[sector.x, 0, sector.z]}>
        <Scenery route={sector.route} />
      </group>) : <Scenery route={route} />}
      <RoadsideObjects route={route} />
    </>}
    <DatCityLife route={route} session={session} />
    {session.current.datTraffic.map((bot, index) => <DatTrafficVehicle key={index} route={route} bot={bot} session={session} />)}
    {!route.exploration && !route.continuous && (() => {
      const p = datPoint(route.main, route.finishAt);
      return <Box position={[p.x, getHeight(route, p, .053), p.z]} size={[.3, .018, right(route.finishAt) * 2]}
        rotation={[0, -p.angle, 0]} color="#fff1cc" />;
    })()}
  </>;
});
