import React, { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { asphaltTexture, Box, RoadLabel, RoadStrip, Sign, Tree, YardLighting } from './yard.jsx';
import {
  DEFAULT_ROAD_LAYOUT, ROAD_BUILDING_DEPTH, ROAD_BUILDING_WIDTH, ROAD_EDGE, ROAD_KERB_HEIGHT, ROAD_KERB_WIDTH,
  ROAD_LIMIT, ROAD_START, ROAD_STOP, rightEdge,
} from './road-layout.js';

const BAY_POINTS = [ROAD_STOP.entry, ROAD_STOP.start, ROAD_STOP.end, ROAD_STOP.exit];

function Bay({ texture, layout }) {
  const { point: roadPoint, bay: STOP_BAY } = layout;
  const points = BAY_POINTS.map(at => roadPoint(at, (rightEdge(at) + ROAD_EDGE) / 2));
  return <>
    {points.slice(1).map((p, i) => {
      const before = points[i];
      const edgeStart = rightEdge(BAY_POINTS[i]);
      const edgeEnd = rightEdge(BAY_POINTS[i + 1]);
      const from = roadPoint(BAY_POINTS[i]);
      const to = roadPoint(BAY_POINTS[i + 1]);
      const x = (from.x + to.x) / 2;
      // The bay is on a straight segment. The tapered ends fill the space between the lane and shoulder.
      return <mesh key={p.x} position={[x, 0.012, from.z + ROAD_EDGE]} rotation-x={-Math.PI / 2} receiveShadow>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array([
            before.x - x, 0, 0, p.x - x, -(edgeEnd - ROAD_EDGE), 0, p.x - x, 0, 0,
            before.x - x, 0, 0, before.x - x, -(edgeStart - ROAD_EDGE), 0, p.x - x, -(edgeEnd - ROAD_EDGE), 0,
          ]), 3]} />
          <bufferAttribute attach="attributes-uv" args={[new Float32Array([0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1]), 2]} />
          <bufferAttribute attach="attributes-normal" args={[new Float32Array(Array.from({ length: 6 }, () => [0, 0, 1]).flat()), 3]} />
        </bufferGeometry>
        <meshStandardMaterial map={texture} color="#8b9698" />
      </mesh>;
    })}
    {[-1, 1].map(side => <Box key={side} position={[(STOP_BAY.left + STOP_BAY.right) / 2, .023, side < 0 ? STOP_BAY.top : STOP_BAY.bottom]}
      size={[STOP_BAY.right - STOP_BAY.left, .009, .12]} color="#eee7d2" />)}
    {[STOP_BAY.left, STOP_BAY.right].map(x => <Box key={x} position={[x, .023, (STOP_BAY.top + STOP_BAY.bottom) / 2]}
      size={[.12, .009, STOP_BAY.bottom - STOP_BAY.top]} color="#eee7d2" />)}
    <RoadLabel text="P" x={(STOP_BAY.right + STOP_BAY.left) / 2} z={(STOP_BAY.top + STOP_BAY.bottom) / 2} rotation={Math.PI / 2} />
  </>;
}

const RoadScenery = memo(function RoadScenery({ scenery, layout }) {
  const city = scenery === 'city';
  const hills = scenery === 'highlands';
  return <>
    {layout.trees.map(({ x, z, scale }, index) => <Tree key={index} x={x} z={z} seed={20 + index} scale={scale} />)}
    {layout.buildings.map(({ x, z }, index) => {
      const height = city ? 6 + index % 3 * 3 : 3.1;
      if (hills) return <mesh key={index} position={[x, -1.2, z + (z < 0 ? -15 : 18)]} scale={[15, 6 + index % 3 * 2.5, 13]}>
        <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#758971" />
      </mesh>;
      return <group key={index} position={[x, 0, z]}>
        <Box position={[0, height / 2, 0]} size={[ROAD_BUILDING_WIDTH, height, ROAD_BUILDING_DEPTH]} color={city ? ['#7faac7', '#d7a47c', '#7eb8a2', '#dec47b'][index % 4] : index % 2 ? '#aeb6a1' : '#d1be9b'} />
        <Box position={[0, height + .15, 0]} size={[8.7, .3, 5.85]} color={city ? '#78837b' : '#95564a'} />
        {[-2.6, 0, 2.6].map(window => <Box key={window}
          position={[window, height * .62, index % 2 ? 2.67 : -2.67]} size={[1.37, 1.08, .07]} color="#5c7478" />)}
      </group>;
    })}
  </>;
});

function RoadKerbs({ kerbs }) {
  const mesh = useRef(null);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    kerbs.forEach(({ x, z, angle, length }, i) => {
      transform.position.set(x, ROAD_KERB_HEIGHT / 2, z);
      transform.rotation.y = -angle;
      transform.scale.set(length, ROAD_KERB_HEIGHT, ROAD_KERB_WIDTH);
      transform.updateMatrix();
      mesh.current.setMatrixAt(i, transform.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [kerbs]);
  return <instancedMesh ref={mesh} args={[undefined, undefined, kerbs.length]} receiveShadow>
    <boxGeometry /><meshStandardMaterial color="#c4bfb0" />
  </instancedMesh>;
}

export const RoadWorld = memo(function RoadWorld({ weather, scenery, layout = DEFAULT_ROAD_LAYOUT }) {
  const asphalt = useMemo(asphaltTexture, []);
  useEffect(() => () => asphalt.dispose(), [asphalt]);
  const start = layout.point(ROAD_START);
  const [limit, parking] = layout.signs;
  const marks = useMemo(() => Array.from({ length: Math.floor(layout.main.length / 7) },
    (_, i) => layout.point(3 + i * 7)), [layout]);
  return <>
    <YardLighting weather={weather} fullYard />
    <Box position={[228, -.23, -.5]} size={[680, .44, 265]} color="#798c51" />
    <RoadStrip stage={layout.main} halfWidth={ROAD_EDGE} texture={asphalt} color="#9da7a6" />
    <RoadKerbs kerbs={layout.kerbs} />
    {[-ROAD_EDGE + .12, ROAD_EDGE - .12].map(side =>
      <RoadStrip key={side} stage={layout.main} center={side} halfWidth={.048} height={.018} color="#deded0" />)}
    {marks.map(({ x, z, angle }) => <Box key={x} position={[x, .022, z]} size={[2.55, .01, .1]}
      rotation={[0, -angle, 0]} color="#e7c969" />)}
    <Box position={[start.x, .023, start.z + ROAD_EDGE / 2]} size={[.15, .01, ROAD_EDGE - .28]} color="#eae4d1" />
    <Sign text={'TỐC ĐỘ ' + ROAD_LIMIT} position={[limit.x, 1.09, limit.z]} rotation={-Math.PI / 2} width={1.85} height={.68} />
    <Sign text="Ô DỪNG XE" position={[parking.x, 1.12, parking.z]} rotation={-Math.PI / 2} width={1.92} height={.68}
      color="#456479" ink="#f6f3e1" />
    <Bay texture={asphalt} layout={layout} />
    <RoadScenery scenery={scenery} layout={layout} />
  </>;
});
