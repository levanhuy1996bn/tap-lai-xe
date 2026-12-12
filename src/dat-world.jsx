import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DAT_BUILDING_DEPTH, DAT_BUILDING_WIDTH, DAT_POLE_WIDTH, DAT_RAIL_LENGTH, DAT_RAIL_WIDTH,
  datHighway, datPoint, datRoadWidth,
} from './dat.js';
import { locationOnPath } from './exam-layout.js';
import { DAT_KERB_HEIGHT, DAT_SIGNAL_POST, datSignal } from './dat-streets.js';
import { asphaltTexture, Box, grassTexture, Sign, Tree } from './yard.jsx';
import { Exterior } from './vehicle-model.jsx';
import { DatEnvironment } from './dat-weather.jsx';
import { WalkerModel } from './dat-people.jsx';
import { RoadTrafficBody, TwoWheelerBody } from './dat-vehicles.jsx';
import { DELIVERY_APRON, DELIVERY_BAY } from './dat-delivery.js';

function surfaceGeometry(road, heightAt, left, right, lift) {
  const segments = Math.ceil(road.length / 1.25);
  const across = 6;
  const vertices = [], indices = [], uv = [];
  for (let row = 0; row <= segments; row++) {
    const at = road.length * row / segments;
    const low = left(at), high = right(at);
    for (let col = 0; col <= across; col++) {
      const { x, z } = datPoint(road, at, low + (high - low) * col / across);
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

function Terrain({ route, texture, snow }) {
  const { left, right, top, bottom } = route.bounds;
  const geometry = useMemo(() => {
    const ground = new THREE.PlaneGeometry(right - left + 30, bottom - top + 30,
      Math.ceil((right - left) / 3), Math.ceil((bottom - top) / 3));
    ground.rotateX(-Math.PI / 2);
    ground.translate((left + right) / 2, 0, (top + bottom) / 2);
    const points = ground.attributes.position;
    for (let i = 0; i < points.count; i++) points.setY(i, (route.terrainAt ?? route.heightAt)(points.getX(i), points.getZ(i)) - .095);
    ground.computeVertexNormals();
    return ground;
  }, [route, left, right, top, bottom]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial key={snow ? 'snow' : 'grass'} color={snow ? '#d9e2e1' : route.scenery === 'highlands' ? '#b7c9ae' : '#c1cfac'}
      map={snow ? null : texture} roughness={1} />
  </mesh>;
}

function RoadPaint({ route }) {
  const mesh = useRef(null);
  const paint = useMemo(() => {
    const marks = [];
    for (let at = 5; at < route.main.length - 4; at += 7) {
      const highway = datHighway(route, at);
      if (route.sideRoads.some(road => Math.abs(at - road.at) < 5) ||
        route.junctions.some(junction => Math.abs(at - junction.crossingAt) < 3)) continue;
      for (const offset of highway ? [-3.55, -.15, .15, 3.55] : [0]) {
        const point = datPoint(route.main, at, offset);
        const drop = getHeight(route, datPoint(route.main, at + 1, offset)) - getHeight(route, datPoint(route.main, at - 1, offset));
        marks.push({ point, y: getHeight(route, point, .036), pitch: Math.atan(drop / 2),
          length: highway && Math.abs(offset) < 1 ? 7 : 2.8, color: Math.abs(offset) > 1 ? '#eeeede' : '#e9c761' });
      }
    }
    return marks;
  }, [route]);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    paint.forEach(({ point, y, pitch, length, color: ink }, index) => {
      transform.position.set(point.x, y, point.z);
      transform.rotation.set(0, -point.angle, pitch, 'YXZ');
      transform.scale.set(length, .014, .105);
      transform.updateMatrix();
      mesh.current.setMatrixAt(index, transform.matrix);
      mesh.current.setColorAt(index, color.set(ink));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [paint]);
  const junctions = [...new Set(route.sideRoads.filter(road => road.kind === 'street').map(road => road.at))];
  return <>
    <instancedMesh ref={mesh} args={[null, null, paint.length]} receiveShadow>
      <boxGeometry /><meshStandardMaterial />
    </instancedMesh>
    {junctions.map(at => {
      const p = datPoint(route.main, at - 6);
      const stop = datPoint(route.main, at - 8.2, datRoadWidth(route, at - 8.2) / 2);
      return <group key={at} position={[p.x, getHeight(route, p, .054), p.z]} rotation-y={-p.angle}>
        {Array.from({ length: 11 }, (_, i) => <Box key={i} position={[0, 0, (i - 5) * .64]} size={[2.15, .014, .32]} color="#f2f0df" />)}
        <Box position={[-2.2, getHeight(route, stop) - getHeight(route, p), datRoadWidth(route, at - 8.2) / 2]}
          size={[.21, .015, datRoadWidth(route, at - 8.2) - .24]} color="#f2f0df" />
      </group>;
    })}
  </>;
}

function Building({ height, index, city }) {
  const wall = ['#d4b993', '#b5c4bf', '#d5cbc0', '#b6a29b'][index % 4];
  const floors = city ? Math.floor(height / 2.5) - 1 : 1;
  return <>
    <Box position={[0, height / 2, 0]} size={[DAT_BUILDING_WIDTH, height, DAT_BUILDING_DEPTH]} color={wall} />
    <Box position={[0, height + .15, 0]} size={[DAT_BUILDING_WIDTH + .4, .3, DAT_BUILDING_DEPTH + .4]} color={city ? '#68827d' : '#a75440'} />
    {Array.from({ length: floors }, (_, level) => [-1, 1].map(side =>
      <Box key={level + ':' + side} position={[0, 1.8 + level * 2.5, side * 3.51]} size={[6.5, .93, .035]} color="#4d6c76" />))}
    <Box position={[2.2, .99, 3.52]} size={[1.28, 1.98, .035]} color="#566259" />
  </>;
}

function MountainRidges({ route }) {
  const profile = useMemo(() => [[0, 1], [.18, .87], [.48, .72], [.76, .45], [.96, .16], [1, 0]]
    .map(([height, radius]) => new THREE.Vector2(radius, height)), []);
  return route.ridges.map(({ x, z, height, radiusX, radiusZ }, i) =>
    <mesh key={i} position={[x, route.heightAt(x, z) - .8, z]} scale={[radiusX, height, radiusZ]} receiveShadow>
      <latheGeometry args={[profile, 13, 0, Math.PI * 2]} />
      <meshStandardMaterial color={i % 2 ? '#617d58' : '#789466'} flatShading />
    </mesh>);
}

function Scenery({ route }) {
  const { main } = route;
  const plains = route.scenery === 'plains';
  return <>
    <MountainRidges route={route} />
    {plains && <RiceFields route={route} />}
    {route.bridges.map(bridge => <group key={bridge.at} position={[bridge.x, bridge.waterY, bridge.z]} rotation-y={-bridge.angle}>
      <Box position={[0, -.04, 0]} size={[18, .08, 95]} color="#3d7e8c" roughness={.28} />
      <Box position={[0, getHeight(route, bridge) - bridge.waterY - .23, 0]}
        size={[16.4, .42, route.width * 2 + .64]} color="#939998" />
      {[-1, 1].map(side => <Box key={side} position={[side * 6.3, getHeight(route, bridge) - bridge.waterY - .92, 0]}
        size={[.65, 1.55, route.width * 2 + .6]} color="#868e88" />)}
    </group>)}
    {route.village && <group position={[route.village.x, getHeight(route, route.village), route.village.z]}
      rotation-y={-route.village.angle}>
      <Box position={[0, 4.42, 0]} size={[.62, .56, route.width * 2 + 1.8]} color="#d5b18a" />
      <Box position={[0, 4.8, 0]} size={[1.08, .27, route.width * 2 + 2.35]} color="#914737" />
      <Sign text="LÀNG BÌNH AN" position={[-.344, 4.42, 0]} rotation={-Math.PI / 2} width={3.05} height={.45}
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
      mesh.current.setColorAt(index * 8, color.set(shades[field.hue]));
      for (let row = 0; row < 7; row++) {
        const offset = (row - 3) * field.width / 8;
        transform.position.set(field.x - Math.sin(field.angle) * offset, y + .028, field.z + Math.cos(field.angle) * offset);
        transform.scale.set(field.length - .35, .035, .23);
        transform.updateMatrix();
        mesh.current.setMatrixAt(index * 8 + 1 + row, transform.matrix);
        mesh.current.setColorAt(index * 8 + 1 + row, color.set('#607d38'));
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
  useLayoutEffect(() => {
    if (!curbs.current || !sidewalks.current) return;
    const transform = new THREE.Object3D();
    route.kerbs.forEach((p, index) => {
      transform.position.set(p.x, getHeight(route, p, DAT_KERB_HEIGHT / 2), p.z);
      transform.rotation.y = -p.angle;
      transform.scale.set(p.length, DAT_KERB_HEIGHT, .28);
      transform.updateMatrix();
      curbs.current.setMatrixAt(index, transform.matrix);
      const x = p.x - p.side * Math.sin(p.angle) * .85;
      const z = p.z + p.side * Math.cos(p.angle) * .85;
      transform.position.set(x, route.heightAt(x, z) + DAT_KERB_HEIGHT / 2 - .017, z);
      transform.scale.set(p.length, DAT_KERB_HEIGHT, 1.56);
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
      <boxGeometry /><meshStandardMaterial color="#b5ada2" />
    </instancedMesh>
  </>;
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
  return route.junctions.map((junction, junctionIndex) => <React.Fragment key={junction.at}>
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

function RoadsideObjects({ route, objects = route.objects }) {
  return objects.map((object, index) => {
    const { x, z, angle, kind } = object;
    const y = getHeight(route, object);
    if (kind === 'traffic') return null;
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
    if (kind === 'sign') return <Sign key={index} text={object.text} position={[x, y + object.height, z]} rotation={-angle}
      width={object.stop ? .8 : 2.75} height={object.stop ? .58 : .68} fontSize={object.stop ? 42 : 66}
      color={object.stop ? '#a93d39' : object.style === 'warning' ? '#efcb70' : object.text.includes('CAO TỐC') ? '#246148' : '#395e71'}
      ink={object.style === 'warning' ? '#302616' : '#fff3d8'} />;
    if (kind === 'pole') return <group key={index} position={[x, y, z]}>
      <Box position={[0, 2.3, 0]} size={[DAT_POLE_WIDTH, 4.6, DAT_POLE_WIDTH]} color="#687773" />
      <Box position={[0, 4.6, 0]} size={[.43, .14, .59]} color="#e8e4cf" />
    </group>;
    return <group key={index} position={[x, y - .14, z]} rotation-y={-angle}>
      {kind === 'building' ? <Building city={object.city} height={object.height} index={object.index} />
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

const ROADSIDE_CHUNK_WIDTH = 180;
const roadsideChunk = x => Math.floor(x / ROADSIDE_CHUNK_WIDTH);

function ExplorationScenery({ route, session }) {
  const [chunk, setChunk] = useState(() => roadsideChunk(session.current.x));
  const currentChunk = useRef(chunk);
  useFrame(() => {
    const next = roadsideChunk(session.current.x);
    if (next === currentChunk.current) return;
    currentChunk.current = next;
    setChunk(next);
  });
  const objectsByChunk = useMemo(() => {
    const groups = new Map();
    for (const object of route.objects) {
      const id = roadsideChunk(object.x);
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(object);
    }
    return groups;
  }, [route]);
  const left = (chunk - 1) * ROADSIDE_CHUNK_WIDTH;
  const right = (chunk + 2) * ROADSIDE_CHUNK_WIDTH;
  return <>
    {[chunk - 1, chunk, chunk + 1].map(id => objectsByChunk.has(id) &&
      <RoadsideObjects key={id} route={route} objects={objectsByChunk.get(id)} />)}
    {route.sectors.map(sector => sector.x + sector.route.bounds.right >= left && sector.x + sector.route.bounds.left <= right &&
      <group key={sector.at} position={[sector.x, 0, sector.z]}><Scenery route={sector.route} /></group>)}
  </>;
}

export const DatWorld = memo(function DatWorld({ route, weather, session }) {
  const texture = useMemo(asphaltTexture, []);
  const grass = useMemo(grassTexture, []);
  useEffect(() => () => { texture.dispose(); grass.dispose(); }, [texture, grass]);
  const left = useMemo(() => at => -datRoadWidth(route, at), [route]);
  const right = useMemo(() => at => datRoadWidth(route, at), [route]);
  const leftLine = useMemo(() => [at => left(at) + .1, at => left(at) + .22], [left]);
  const rightLine = useMemo(() => [at => right(at) - .22, at => right(at) - .1], [right]);
  const trailLift = useMemo(() => (x, z) => {
    const point = locationOnPath(route.main, { x, z });
    const clear = Math.max(0, Math.min(1, (point.distance - datRoadWidth(route, point.at)) / .55));
    return -.11 + clear * .115;
  }, [route]);
  const { left: x0, right: x1, top: z0, bottom: z1 } = route.bounds;
  return <>
    <DatEnvironment weather={weather} session={session} route={route} />
    <mesh position={[(x0 + x1) / 2, -3, (z0 + z1) / 2]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[x1 - x0 + 150, z1 - z0 + 120]} />
      <meshStandardMaterial color={weather === 'snow' ? '#d9e2e1' : '#7f975b'} roughness={1} />
    </mesh>
    <Terrain route={route} texture={grass} snow={weather === 'snow'} />
    <DatSidewalks route={route} />
    <Surface road={route.main} route={route} left={left} right={right} texture={texture}
      color={weather === 'rain' ? '#78878f' : weather === 'snow' ? '#b7c2ce' : '#b2bbbe'}
      roughness={weather === 'rain' ? .58 : .97} />
    <Surface road={route.main} route={route} left={leftLine[0]} right={leftLine[1]} color="#eae9da" lift={.036} />
    <Surface road={route.main} route={route} left={rightLine[0]} right={rightLine[1]} color="#eae9da" lift={.036} />
    {route.sideRoads.map((branch, i) => <Surface key={i} road={branch} route={route} left={constant(-branch.width)} right={constant(branch.width)}
      color={branch.kind === 'trail' ? '#a98b60' : '#9fa8a6'} texture={branch.kind === 'trail' ? undefined : texture}
      lift={branch.kind === 'trail' ? trailLift : .045} />)}
    <RoadPaint route={route} />
    {route.delivery && <DeliveryMarkings route={route} />}
    {route.exploration ? <ExplorationScenery route={route} session={session} /> : <>
      {route.sectors ? route.sectors.map(sector => <group key={sector.at} position={[sector.x, 0, sector.z]}>
        <Scenery route={sector.route} />
      </group>) : <Scenery route={route} />}
      <RoadsideObjects route={route} />
    </>}
    <DatCityLife route={route} session={session} />
    {session.current.datTraffic.map((bot, index) => <DatTrafficVehicle key={index} route={route} bot={bot} session={session} />)}
    {(() => {
      const p = datPoint(route.main, route.finishAt);
      return <Box position={[p.x, getHeight(route, p, .053), p.z]} size={[.3, .018, right(route.finishAt) * 2]}
        rotation={[0, -p.angle, 0]} color="#fff1cc" />;
    })()}
  </>;
});
