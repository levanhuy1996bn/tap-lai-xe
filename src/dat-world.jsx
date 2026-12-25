import {later} from './later.js';
import {landscape as scenicRegion,bank as shoreline} from './game/landscapes.js';
import {apronRadius,signs as nationalSigns} from './game/intercity.js';
import {lots,activeLots} from './game/courtyard.js';
import {useScenery,Scenery as ModelBatch} from './atlas-models.jsx';
import {coat} from './snow-cover.js';
import {Contacts} from './contact-shadows.jsx';
import {incomingRoad,trafficRadius} from './game/scenery-detail.js';
import {paintWear} from './sen-pavement.js';
import {yardGeometry} from './harbor-model.js';
import {enclosedNave} from './game/church-view.js';
import Christmas from './christmas.jsx';
import {plaza,showroom,residence} from './game/city-christmas.js';
import StreetHome from './street-home.jsx';
import FuelStation from './fuel-station.jsx';
import {passVehicle} from './highland-scenery.js';
import {staticModel} from './static-model.js';
import {ahead,nextCell,batchCells} from './game/streaming.js';
import Infrastructure from './infrastructure.jsx';
import {terrainGrid,terrainDetail} from './game/terrain-grid.js';
import {terrainWindow,TILE,STEP} from './game/terrain-window.js';
import Neighbors from './neighbors.jsx';
import CityLot from './city-lot.jsx';
import {homePad} from './game/homes.js';
import {branch as bankBranch} from './game/bank.js';
import {parkBounds} from "./game/mill-map.js";
import MillScene,{RiceShelf} from './mill-scene.jsx';
import {StreetTree,Lamp,TileRoof,Shutters} from './dat-art.jsx';
import {Attendant,RoadsideLot,ShowroomFront} from './roadside-life.jsx';
import { OutdoorLife, WaitingArea } from './street-life.jsx';
import RegionalLot from './regional-lot.jsx';
import DiscoveryScenery from './discovery-scenery.jsx';
import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DAT_BUILDING_DEPTH, DAT_BUILDING_WIDTH, DAT_POLE_WIDTH, DAT_RAIL_LENGTH, DAT_RAIL_WIDTH,
  datPoint, datRoadWidth, datTrunkAt, datHighway,
} from './dat.js';
import { landscapeAt } from './dat-landscape.js';
import { datHour,streetLightLevel } from './dat-clock.js';
import { DatFlora } from './dat-flora.jsx';
import { frontierBiome } from './dat-frontier.js';
import { datJunctionClear, datPaintPlan } from './dat-paint.js';
import { DAT_TRUNK_LANES, datSurfacePoint } from './dat-geometry.js';
import { locationOnPath } from './exam-layout.js';
import { DAT_KERB_HEIGHT, DAT_SIDEWALK_WIDTH, DAT_SIGNAL_POST, datSignal, signalSeconds } from './dat-streets.js';
import { sceneCell, sceneIndex, visibleItems, sceneWindow, streetGroups, roadBatches, roadRange } from './game/scenery-window.js';
import { asphaltTexture, Box, grassTexture, Sign } from './yard.jsx';
import { Exterior } from './vehicle-model.jsx';
import {roadFinish} from './road-finish.js';
import { DatEnvironment } from './dat-weather.jsx';
import { WalkerModel } from './dat-people.jsx';
import { RoadTrafficBody, TwoWheelerBody } from './dat-vehicles.jsx';
import { DELIVERY_APRON, DELIVERY_BAY } from './dat-delivery.js';
const RegionalWorld=later(()=>import('./regional-world.jsx'));
const Wildlife=later(()=>import('./wildlife.jsx'));
const Festival=later(()=>import('./festival.jsx'));
const SkyLoop=later(()=>import('./sky-loop.jsx'));
const Churches=later(()=>import('./churches.jsx'));
const HaiVan=later(()=>import('./hai-van.jsx'));
const CloudPass=later(()=>import('./cloud-pass.jsx'));
const Expressway=later(()=>import('./expressway.jsx'));
const Ferry=later(()=>import('./ferry.jsx'));
const Airport=later(()=>import('./airport.jsx'));
const Railway=later(()=>import('./railway.jsx'));
const Resort=later(()=>import('./resort.jsx'));
const AquaPark=later(()=>import('./aqua-park.jsx'));
const LotusAvenue=later(()=>import('./lotus-avenue.jsx'));
const SnowPark=later(()=>import('./snow-park.jsx'));
const Park=later(()=>import('./park.jsx'));
const VillageScene=later(()=>import('./village-scene.jsx'));
const LakeDistrict=later(()=>import('./lake-district.jsx'),'LakeDistrict');

function surfaceGeometry(road, route, left, right, lift) {
  const {heightAt}=route;
  const segments = Math.ceil(road.length / (road.scenic?1.65:.8));
  const across = road.scenic?3:Math.max(6, Math.ceil((right(0) - left(0)) / 1.1));
  const count=(segments+1)*(across+1);
  const vertices=new Float32Array(count*3),uv=new Float32Array(count*2),lanes=new Float32Array(count*4);
  const indices=count>=65536?new Uint32Array(segments*across*6):new Uint16Array(segments*across*6);
  let offset=0;
  for (let row = 0; row <= segments; row++) {
    const at = road.length * row / segments;
    const low = left(at), high = right(at);
    const half=(high-low)*.5;
    const trunk=road===route.main&&datTrunkAt(route,at);
    const divided=road===route.main&&datHighway(route,at);
    const inner=trunk?DAT_TRUNK_LANES.carCentres[0]:divided?1.775:half*.5;
    const outer=trunk?DAT_TRUNK_LANES.carCentres[1]:divided?5.375:inner;
    for (let col = 0; col <= across; col++) {
      const { x, z } = datSurfacePoint(road, at, low + (high - low) * col / across);
      const current = row * (across + 1) + col;
      vertices[current*3]=x;
      vertices[current*3+1]=heightAt(x,z)+(typeof lift==='function'?lift(x,z):lift);
      vertices[current*3+2]=z;
      uv[current*2]=x/13;
      uv[current*2+1]=z/13;
      // Interpolate signed offsets across the crown, even on a three-strip bend.
      lanes[current*4]=low+(high-low)*col/across;
      lanes[current*4+1]=half;
      lanes[current*4+2]=inner;
      lanes[current*4+3]=outer;
      if (row && col) {
        const previous = current - across - 1;
        indices[offset++]=previous-1;
        indices[offset++]=previous;
        indices[offset++]=current-1;
        indices[offset++]=previous;
        indices[offset++]=current;
        indices[offset++]=current-1;
      }
    }
  }
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  mesh.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  mesh.setAttribute('roadProfile',new THREE.BufferAttribute(lanes,4));
  mesh.setIndex(new THREE.BufferAttribute(indices,1));
  mesh.computeVertexNormals();
  return mesh;
}

// The route object changes with every streamed window, but roads and ground that
// both windows cover stay the same. Keep the window a mesh was built from, so
// crossing into the next one only builds what is new.
// Leave a margin: side streets near the edge of a window may still be missing.
function covers(route, [left, right, top, bottom]) {
  if (!route.corridor) return false;
  const b = route.bounds;
  return left > b.left + 170 && right < b.right - 170 && top > b.top + 170 && bottom < b.bottom - 170;
}
function useStableRoute(route, bounds) {
  const kept = useRef(null);
  const previous = kept.current;
  if (route.corridor && previous?.bounds === bounds && previous.route.corridor === route.corridor && previous.route.exploration === route.exploration)
    return previous.route;
  kept.current = covers(route, bounds) ? { route, bounds } : null;
  return route;
}
const roadBounds = new WeakMap();
function boundsOf(road) {
  if (!roadBounds.has(road)) {
    const xs = road.points.map(p => p.x), zs = road.points.map(p => p.z);
    roadBounds.set(road, [Math.min(...xs) - 12, Math.max(...xs) + 12, Math.min(...zs) - 12, Math.max(...zs) + 12]);
  }
  return roadBounds.get(road);
}

const constant = value => () => value;
const getHeight = (route, point, lift = 0) => route.heightAt(point.x, point.z) + lift;

function RoadRange({geometry,session}){
  const batches=useMemo(()=>roadBatches(geometry.attributes.position.array,geometry.index.array),[geometry]);
  const last=useRef(null);
  useFrame(()=>{
    const {x,z}=session.current.onFoot??session.current;
    const prev=last.current;
    if(prev?.geometry===geometry&&Math.abs(prev.x-x)<20&&Math.abs(prev.z-z)<20)return;
    last.current={geometry,x,z};
    const range=roadRange(batches,x,z);
    geometry.setDrawRange(range.start,range.count);
  },-1);
  return null;
}

function Surface({ session,finish,road, route, left, right, lift = .014, color, texture, roughness = .97 }) {
  const geometry = useMemo(() => surfaceGeometry(road, route, left ?? constant(-road.width), right ?? constant(road.width), lift), [road, route, left, right, lift]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    {session&&<RoadRange session={session} geometry={geometry}/>}
    <meshStandardMaterial key={finish?.key??'plain'} {...(finish?{onBeforeCompile:finish.compile,customProgramCacheKey:()=>finish.key}:{})} color={color} map={texture} roughness={roughness} side={THREE.DoubleSide} />
  </mesh>;
}

// Linear tints compensate for the green albedo of the shared grass texture.
const terrainTints = {
  coast: new THREE.Color().setRGB(4.8,2.4,2.05),
  industry: new THREE.Color().setRGB(1.4,.95,1.7),
  desert: new THREE.Color().setRGB(4.9, 1.85, 1.35),
  steppe: new THREE.Color().setRGB(1.18, 1.62, .75),
  highlands: new THREE.Color('#b7c9ae'),
  plains: new THREE.Color('#c1cfac'),
  city: new THREE.Color('#b2c7a9'),
};

const StreamingTerrain = memo(function StreamingTerrain({route, texture, snow, session}) {
  const [tiles,setTiles] = useState(() => terrainWindow(session.current.onFoot??session.current).tiles.map(t=>terrainDetail(t)));
  const target = useRef(null);
  useFrame(() => {
    const car = session.current.onFoot ?? session.current;
    if (target.current?.col !== Math.floor(car.x/STEP) || target.current.row !== Math.floor(car.z/STEP)) {
      target.current = terrainWindow(car);
    }
    const view = target.current;
    if (view.ready) return;
    const loaded=new Map(tiles.map(t=>[t.key,t]));
    const missing=view.tiles.filter(t=>!loaded.has(t.key));
    const kept=view.tiles.filter(t=>loaded.has(t.key)).map(t=>terrainDetail(t,loaded.get(t.key)));
    if(!missing.length){
      view.ready=true;
      if(kept.length!==tiles.length||kept.some(t=>t!==loaded.get(t.key)))setTiles(kept);
      return;
    }
    // Teleports need the near ground immediately. Spread the rest over frames.
    // On large jumps, prioritise the ground under the camera. Avoid creating
    // the entire far ring in the same frame as a new regional model.
    const count=Math.max(1,missing.filter(t=>t.distance<95).length);
    const q=ahead(car);
    const priority=t=>Math.hypot(t.left+TILE/2-q.x,t.top+TILE/2-q.z);
    missing.sort((a,b)=>Number(b.distance<200)-Number(a.distance<200)||priority(a)-priority(b));
    setTiles(kept.concat(missing.slice(0,count).map(t=>terrainDetail(t))));
  });
  return tiles.map(tile => <Terrain key={tile.key} tile={tile} route={route} texture={texture} snow={snow}/>);
});

const Terrain=memo(function Terrain({ route: source, texture, snow, tile }) {
  const area = useMemo(() => tile ? [tile.left, tile.right, tile.top, tile.bottom] : null, [tile]);
  const stable = useStableRoute(source, area);
  const route = tile ? stable : source;
  const { left, right, top, bottom } = tile ?? route.bounds;
  const geometry = useMemo(() => {
    const cell = Math.max(3, (right - left) / 600, (bottom - top) / 250);
    const ground = tile ? terrainGrid(tile.far) : new THREE.PlaneGeometry(right - left + 30, bottom - top + 30,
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
      if (tile) {
        ground.attributes.uv.setXY(i, x/1296, -z/1152);
      } else if (route.reliefAt) {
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
        const region=route.national&&scenicRegion({x,z},410);
        if(region){
          const q=region.local({x,z}),water=shoreline(region,q.x,q.f);
          const sand=region.sea&&water<3;
          const tone=sand?terrainTints.desert:terrainTints.highlands;
          tint.lerp(tone,1-THREE.MathUtils.smoothstep(Math.hypot(x-region.x,z-region.z),275,410));
        }
        // Sample in world metres, including shared tile edges at both resolutions.
        if(route.pass&&x>0&&x<2170&&z< -930&&z> -1660){
          const blendEdge=THREE.MathUtils.smoothstep(Math.min(x,2170-x,-930-z,z+1660),0,48);
          const moisture=Math.sin(x*.21+z*.14)+Math.cos(z*.28-x*.11);
          const shade=THREE.MathUtils.smoothstep(moisture,-1.4,1.3)*blendEdge;
          tint.r*=1+.16*blendEdge-.58*shade;
          tint.g*=1-.19*shade;
          tint.b*=1+.28*shade;
        }
        tint.multiplyScalar(1 + .085 * Math.sin(.065 * x + Math.sin(.04 * z)) * Math.cos(.09 * z));
        colors.setXYZ(i, tint.r, tint.g, tint.b);
      }
      ground.setAttribute('color', colors);
    }
    ground.computeVertexNormals();
    return ground;
  }, [route, left, right, top, bottom, tile]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial onBeforeCompile={coat} key={snow ? 'snow' : 'grass'} vertexColors={!snow && !!route.sectors}
      color={snow ? '#d9e2e1' : route.sectors ? '#ffffff' : route.scenery === 'highlands' ? '#b7c9ae' : '#c1cfac'}
      map={snow ? null : texture} roughness={1} />
  </mesh>;
});

const RoadPaint = memo(function RoadPaint({ route, road, session }) {
  const pavement = route.pavement;
  const {geometry,arrows} = useMemo(() => {
    const plan=datPaintPlan(route,pavement,road);
    if(session)plan.lines.sort((u,v)=>u.a-v.a);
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
    const geometry=new THREE.BufferGeometry()
      .setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
      .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      .setIndex(indices);
    return {geometry,arrows:plan.arrows};
  }, [route,pavement,road,session]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const paint = <mesh geometry={geometry}><meshBasicMaterial onBeforeCompile={paintWear} vertexColors side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-2} /></mesh>;
  if (road !== route.main) return paint;
  return <>
    {paint}
    {session&&<RoadRange geometry={geometry} session={session}/>}
    <RoadArrows route={route} arrows={arrows} />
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
            <Box key={i} position={[0, 0, (i - stripes) * .64]} size={[2.15, .014, .36]} color={i%3===0?"#e1dfcc":"#f2f0df"} />)}
        </group>
        <group position={[stop.x, getHeight(route, stop, .054), stop.z]} rotation-y={-stop.angle}>
          <Box position={[0, 0, 0]} size={[.21, .015, stopWidth - .28]} color="#f2f0df" />
        </group>
      </group>;
    }))}
  </>;
});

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

function cityFacade(index, floors, evening) {
  const [wall, trim, accent] = CITY_PALETTES[index % CITY_PALETTES.length];
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.scale(1.5,1.5);
  const light = evening ? canvas.cloneNode().getContext('2d') : null;
  light?.scale(1.5,1.5);
  if (light) {
    light.fillStyle = '#000';
    light.fillRect(0,0,128,256);
    light.fillStyle = '#fff';
  }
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
      const lit = evening && (index+floor+x)%4 !== 0;
      if (lit) {
        light.fillRect(x,y,width,height);
        light.clearRect(x+width/2-1,y,2,height);
        light.clearRect(x,y+height*.45,width,1.5);
      }
      ctx.fillStyle = lit ? '#ffb460' : '#284a62';
      ctx.fillRect(x, y, width, height);
      ctx.fillStyle = lit ? '#fff4b4' : '#6aa5b2';
      ctx.fillRect(x + 2, y + 2, width * .4, height * .84);
      ctx.fillStyle = accent;
      ctx.fillRect(x + width / 2 - 1, y, 2, height);
      ctx.fillRect(x, y + height * .45, width, 1.5);
      if ((floor + index) % 3 === 0) {
        for(let n=0;n<7;n++){
          ctx.fillStyle=n%2?'#52995f':'#8fbf61';
          ctx.beginPath();ctx.arc(x+n*width/6,y+height-1,3,0,Math.PI*2);ctx.fill();
          ctx.fillStyle=n%2?'#ff7b84':'#ffda6d';
          ctx.fillRect(x+n*width/6,y+height-3,2,2);
        }
        ctx.fillStyle='#a65341';
        ctx.fillRect(x-2,y+height,width+4,3);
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
  ctx.fillStyle = evening ? '#ffc772' : '#497284';
  ctx.fillRect(16, 220, 59, 26);
  light?.fillRect(16,220,59,26);
  ctx.fillStyle = trim;
  ctx.fillRect(8, 203, 111, 10);
  for(let i=0;i<12;i++){
    ctx.fillStyle=i%2?'#fff0c4':accent;
    ctx.fillRect(4+i*10,216,10,5);
  }
  ctx.fillStyle='#203843';
  for(const x of [34,55,104])ctx.fillRect(x,221,1.5,26);
  if(index%3!==2){
    ctx.fillStyle=['#80432c','#146454','#953f42'][Math.floor(index/3)%3];
    ctx.fillRect(6,197,116,20);
    if (light) {
      light.fillStyle='#777';
      light.fillRect(6,197,116,20);
    }
    ctx.fillStyle='#fff5d6';
    ctx.textAlign='center';
    ctx.font='bold 12px sans-serif';
    ctx.fillText(['CÀ PHÊ MÂY','TIỆM SÁCH','BÁNH MÌ','TRÀ SEN','PHỞ NHÀ','TIỆM HOA'][(index+Math.floor(index/3))%6],64,212,110);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const glow=light?new THREE.CanvasTexture(light.canvas):null;
  texture.anisotropy=4;
  if(glow)glow.anisotropy=4;
  return {texture,glow};
}

const Evening = React.createContext(false);
const WindowLevel=React.createContext(0);
const LightScenery = React.createContext(false);
function Factory({ height, index }) {
  const paint = ['#3374a0','#ba5745','#327d7a'][index%3];
  return <>
    <Box position={[0,height/2,0]} size={[8.5,height,7]} color="#c4d2d6" />
    <Box position={[0,height,0]} size={[8.7,.38,7.2]} color={paint} />
    {[-1,1].map(side => <group key={side} rotation-y={side<0?Math.PI:0}>
      <Box position={[0,1.54,3.51]} size={[5.2,3.08,.06]} color="#506275" />
      <Box position={[0,3.19,3.55]} size={[7.8,.29,.17]} color={paint} />
      {height>5 && <Box position={[0,height-.98,3.51]} size={[7.6,.9,.06]} color="#497387" />}
    </group>)}
    {index%3===0 && <group position={[2.7,height+2,1]}>
      <mesh><cylinderGeometry args={[.52,.8,4.5,12]} /><meshToonMaterial color="#a74b3d" /></mesh>
      <mesh position={[0,1.55,0]}><cylinderGeometry args={[.6,.66,.65,12]} /><meshToonMaterial color="#ffefd5" /></mesh>
    </group>}
  </>;
}

// Use a single draw call for the block. End walls sample upper floors only,
// so the shop sign appears on the street frontage, never around the corner.
const shopBlock=new THREE.BoxGeometry(DAT_BUILDING_WIDTH,1,DAT_BUILDING_DEPTH);
const uv=shopBlock.attributes.uv;
for(let i=0;i<8;i++)uv.setY(i,.24+.76*uv.getY(i));
for(let i=8;i<16;i++)uv.setXY(i,.04,.975);

// Painting a shopfront takes milliseconds. Streets repeat the same fronts, so
// share the textures instead of repainting them whenever a block streams in.
const facades = new Map();
function sharedFacade(index, floors, evening) {
  const key = index + '/' + floors + '/' + evening;
  if (!facades.has(key)) facades.set(key, Object.assign(cityFacade(index, floors, evening), { uses: 0 }));
  return facades.get(key);
}
function trimFacades() {
  if (facades.size <= 96) return;
  for (const [key, facade] of facades) {
    if (facade.uses) continue;
    facade.texture.dispose();
    facade.glow?.dispose();
    facades.delete(key);
    if (facades.size <= 72) return;
  }
}

function Building({ height, index, city }) {
  const reduced=React.useContext(LightScenery);
  const evening=React.useContext(WindowLevel)>index%4;
  const floors = Math.max(1, Math.round((height - 2.8) / 2.5));
  const facade = useMemo(() => city ? sharedFacade(index, floors, evening) : null, [city, floors, index, evening]);
  useEffect(() => {
    if (!facade) return;
    facade.uses++;
    return () => { facade.uses--; trimFacades(); };
  }, [facade]);
  const [wall, trim, accent] = city ? CITY_PALETTES[index % CITY_PALETTES.length] : ['#d4b993', '#bba98c', '#a75440'];
  return <>
    <mesh geometry={shopBlock} position={[0,height/2,0]} scale-y={height} castShadow receiveShadow>
      {city ? <meshStandardMaterial key={String(evening)} map={facade.texture} roughness={.86}
        emissive={evening?'#ffb35e':'#000000'} emissiveMap={facade.glow} emissiveIntensity={.76}/>
        : <meshToonMaterial color={wall}/>}
    </mesh>
    <Box position={[0, height + .15, 0]} size={[DAT_BUILDING_WIDTH + .4, .3, DAT_BUILDING_DEPTH + .4]} color={accent} />
    {city ? !reduced && <>
      <Box position={[0, height + .41, 0]} size={[DAT_BUILDING_WIDTH * (index % 2 ? .86 : .57), .24, DAT_BUILDING_DEPTH * .79]} color={trim} />
      {[-1, 1].map(side => <Box key={side} position={[0, height * .22, side * (DAT_BUILDING_DEPTH / 2 + .16)]}
        size={[DAT_BUILDING_WIDTH * .82, .16, .42]} color={accent} />)}
    </> : <>
      {[-1, 1].map(side => <Box key={side} position={[-1.25, 1.8, side * (DAT_BUILDING_DEPTH / 2 + .01)]}
        size={[3.3, .93, .035]} color={evening ? '#ffdb87' : '#4d6c76'} />)}
      <Box position={[2.2, .99, 3.52]} size={[1.28, 1.98, .035]} color="#566259" />
    </>}
  </>;
}

const VILLAGE_WALLS = ['#ffda96', '#fff2cc', '#9ddbcf', '#ffb59a', '#b9cdef'];
const VILLAGE_ROOFS = ['#cc5742', '#83485a', '#dc7147', '#456285'];

function VillageHouse({ width, depth, height, index }) {
  const evening = React.useContext(Evening);
  const front = depth / 2;
  return <>
    <Box position={[0, height / 2, 0]} size={[width, height, depth]} color={VILLAGE_WALLS[index % VILLAGE_WALLS.length]} />
    <TileRoof width={width} height={height} depth={depth} color={VILLAGE_ROOFS[index % VILLAGE_ROOFS.length]}/>
    <Box position={[0, .99, front + .025]} size={[1.2, 1.98, .05]} color="#5c483a" />
    <Box position={[0, .09, front + .28]} size={[1.6, .18, .56]} color="#afaa91" />
    {(height > 4 ? [1.6, 3.7] : [1.6]).flatMap(y => [-1, 1].map(side => <Shutters key={`${y}:${side}`}
      position={[side * width * .28, y, front + .03]} evening={evening} />))}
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

function Bay({ route }) {
  const span = route.main.points.at(-1).x;
  const time = useMemo(()=>({value:0}),[]);
  useFrame((_,dt)=>{ time.value += dt; });
  return <mesh position={[span/2,-.51,110]} rotation-x={-Math.PI/2}>
    <planeGeometry args={[span-26,206]} />
    <meshStandardMaterial color="#35bccd" roughness={.26} onBeforeCompile={shader=>{
      shader.uniforms.waveTime=time;
      shader.fragmentShader='uniform float waveTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p = (vViewPosition * mat3(viewMatrix)).xz;
        float wave = sin(p.x*1.2 + waveTime + sin(p.y)) + sin(4.*p.y + waveTime*1.3 + sin(p.x*.8));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018,.18,.37), smoothstep(0.,100.,length(p)));
        diffuseColor.rgb += .42*smoothstep(1.79,1.93,wave);
      `);
    }} />
  </mesh>;
}

function Harbor({ route }) {
  const anchors = useMemo(()=>{
    const spots=[];
    for(const sector of route.sectors) {
      if (!sector.route.bay) continue;
      for(let x=50;x<sector.route.main.points.at(-1).x-28;x+=66) {
        for(let z=55;z<140;z+=12) {
          const p={x:x+sector.x,z:z+sector.z};
          if (sector.route.bay(x,z)<8 || route.pavement(p,{margin:6})) continue;
          spots.push({...p,tower:x===50 || x===314});
          break;
        }
      }
    }
    return spots;
  },[route]);
  return anchors.map(({x,z,tower}) => <group key={x} position={[x,-.55,z]}>
    {tower ? <>
      <mesh><cylinderGeometry args={[4,5,2,9]} /><meshToonMaterial color="#706967" /></mesh>
      <mesh position={[0,6,0]}><cylinderGeometry args={[1.35,2.25,11,12]} /><meshToonMaterial color="#fff4df" /></mesh>
      {[4,9].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[2.34-y*.08,2.51-y*.08,2,12]} /><meshToonMaterial color="#d94537" /></mesh>)}
      <mesh position={[0,12,0]}><cylinderGeometry args={[1.3,1.3,1.6,12]} /><meshBasicMaterial color="#ffe188" /></mesh>
      <mesh position={[0,13.5,0]}><coneGeometry args={[2,1.8,12]} /><meshToonMaterial color="#36445d" /></mesh>
    </> : <>
      <Box size={[5,1.5,1.8]} color="#a64830" />
      <Box position={[0,3,0]} size={[.1,6,.1]} color="#554938" />
      <mesh position={[1,3.55,0]} rotation-z={.28}>
        <coneGeometry args={[1.6,4.7,3]} /><meshToonMaterial color="#fff4da" />
      </mesh>
    </>}
  </group>);
}

function Scenery({ route }) {
  const plains = route.scenery === 'plains';
  const villageWidth = route.village && datRoadWidth(route, route.village.at);
  return <>
    {route.bay && <Bay route={route} />}
    {route.powerPoles.length > 1 && <VillagePowerLines route={route} />}
    {plains && !route.bay && route.biome !== 'steppe' && <RiceFields route={route} />}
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

function DatSidewalks({ route,area }) {
  const indexed=useMemo(()=>route.exploration||route.continuous?sceneIndex(route.kerbs):null,[route]);
  const kerbs=useMemo(()=>area&&indexed?visibleItems(indexed,area):route.kerbs,[area,indexed,route]);
  // Bevel the top shoulders while retaining flat end faces between modules.
  const kerbGeometry = useMemo(() => {
    const geometry = new THREE.BoxGeometry(1, 1, 1, 1, 2, 1);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      if (vertices.getY(i) === 0) vertices.setY(i, .31);
      else if (vertices.getY(i) > 0) vertices.setZ(i, vertices.getZ(i) * .81);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => kerbGeometry.dispose(), [kerbGeometry]);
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
    // Baked grout bevel and exposed mineral flecks, independent of frame rate.
    for(let i=0;i<96;i+=32){
      ctx.fillStyle='#ffffff50';ctx.fillRect(1,i+1,94,1);
      ctx.fillStyle='#44352742';ctx.fillRect(1,i+30,94,1);
    }
    for(let i=1;i<3300;i++){
      ctx.fillStyle=i%3?'#563c271a':'#fffaeb50';
      ctx.fillRect(48+47*Math.sin(i*17.4),48+47*Math.cos(i*9.7),1,1);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.anisotropy=4;
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => tiles.dispose(), [tiles]);
  useLayoutEffect(() => {
    if (!curbs.current || !sidewalks.current) return;
    const transform = new THREE.Object3D();
    const village=new THREE.Color('#e4c29f'),city=new THREE.Color('#e0ebf2');
    function placeStrip(mesh,index,strip,width,start,end,offset){
      const {x,z,angle,length}=strip;
      const dx=Math.cos(angle)*length/2,dz=Math.sin(angle)*length/2;
      const a=route.heightAt(x-dx,z-dz)+start+offset;
      const b=route.heightAt(x+dx,z+dz)+end+offset;
      // Shear the top along the local X axis, keeping both ends vertical.
      const depth=Math.max(start,end);
      transform.position.set(x,(a+b-depth)/2,z);
      transform.rotation.y=-angle;
      transform.scale.set(length,depth,width);
      transform.updateMatrix();
      transform.matrix.elements[1]=b-a;
      mesh.setMatrixAt(index,transform.matrix);
    }
    kerbs.forEach((p,index)=>{
      const start=p.startHeight??(p.lowered ? .035:DAT_KERB_HEIGHT);
      const end=p.endHeight??start;
      placeStrip(curbs.current,index,p,.28,start,end,0);
      placeStrip(sidewalks.current,index,p.sidewalk,DAT_SIDEWALK_WIDTH,start,end,-.009);
      curbs.current.setColorAt(index,new THREE.Color(p.lowered?'#cfb48a':'#e0e1dc').multiplyScalar(.88+.11*Math.sin(p.x*43+p.z)));
      sidewalks.current.setColorAt(index,p.village?village:city);
    });
    if(curbs.current.instanceColor)curbs.current.instanceColor.needsUpdate=true;
    curbs.current.instanceMatrix.needsUpdate = true;
    sidewalks.current.instanceMatrix.needsUpdate = true;
    if (sidewalks.current.instanceColor) sidewalks.current.instanceColor.needsUpdate = true;
    curbs.current.computeBoundingSphere();
    sidewalks.current.computeBoundingSphere();
  }, [route,kerbs]);
  if (!kerbs.length) return null;
  return <>
    <instancedMesh ref={curbs} args={[kerbGeometry, undefined, kerbs.length]} receiveShadow>
      <meshStandardMaterial color="#c4c3bb" roughness={.94} flatShading />
    </instancedMesh>
    <instancedMesh ref={sidewalks} args={[undefined, undefined, kerbs.length]} receiveShadow>
      <boxGeometry /><meshStandardMaterial map={tiles} roughness={.88} />
    </instancedMesh>
  </>;
}

const BranchGuardrails = memo(function BranchGuardrails({ route, rails }) {
  const beams = useRef(null);
  const posts = useRef(null);

  const supports = useMemo(() => rails.filter(rail => rail.post), [rails]);
  useLayoutEffect(() => {
    if (!beams.current || !posts.current) return;
    const part = new THREE.Object3D();
    rails.forEach((rail, i) => {
      part.position.set(rail.x, 0, rail.z);
      const a = getHeight(route, rail.a), b = getHeight(route, rail.b);
      const rise = b - a;
      part.position.y = (a + b) / 2 + .61;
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
});

const LIGHT_COLORS = { red: '#ff3230', yellow: '#ffc12e', green: '#33ed77' };
const LIGHTS = Object.keys(LIGHT_COLORS);

function DatTrafficLight({ point, route, junction, session }) {
  const bulbs = useRef([]);
  const [display,setDisplay]=useState(null);
  useFrame(() => {
    const signal=datSignal(junction,session.current.datClock);
    const color=signal[point.axis];
    const seconds=signalSeconds(signal.phase,point.axis);
    if(display?.seconds!==seconds||display.color!==color)setDisplay({seconds,color});
    bulbs.current.forEach((bulb, i) => { bulb.emissiveIntensity = LIGHTS[i] === color ? 2 : .025; });
  });
  return <group position={[point.x, getHeight(route, point), point.z]} rotation-y={-point.angle - point.turn}>
    <Box position={[0, 1.58, 0]} size={[DAT_SIGNAL_POST, 3.16, DAT_SIGNAL_POST]} color="#546269" />
    <Box position={[0, 3.33, .02]} size={[.48, 1.22, .34]} color="#242c31" />
    {display && <Sign position={[0,4.24,.18]} text={String(display.seconds).padStart(2,'0')}
      width={.94} height={.56} post={false} fontSize={142} color="#142128" ink={LIGHT_COLORS[display.color]}/>}
    {LIGHTS.map((name, i) => <mesh key={name} position={[0, 3.72 - i * .38, .212]}>
      <circleGeometry args={[.158, 24]} />
      <meshStandardMaterial ref={bulb => { if (bulb) bulbs.current[i] = bulb; }}
        toneMapped={false} color="#242c31" emissive={LIGHT_COLORS[name]} emissiveIntensity={.025} />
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
    const hit = state()?.reaction;
    walker.current.rotation.set(0, -Math.PI / 2 - p.angle, 0);
    if (hit?.lean) {
      walker.current.rotateOnWorldAxis(new THREE.Vector3(hit.normal.z, 0, -hit.normal.x), hit.lean);
    }
  });
  return <group ref={walker} visible={false}>
    <WalkerModel festive color={person.color} index={index} state={state} />
  </group>;
}

import {Beacon} from './road-effects.jsx';
function Checkpoint({route,junction,officer,session}){
  const command=useRef(),pose=useRef({});
  useFrame(()=>{
    if(!command.current)return;
    const order=session.current.police;
    const active=!!(order?.active&&order.checkpoint===junction);
    command.current.visible=active;
    pose.current.waving=active;
  });
  const at=junction.at-14;
  const p=datPoint(route.main,at,datRoadWidth(route,at)+1.2);
  return <group position={[p.x,getHeight(route,p,.12),p.z]} rotation-y={-p.angle}>
    <Box position={[0,2,0]} size={[.12,4,.12]} color="#5c6a70"/>
    <Box position={[0,4,-.64]} size={[.12,.12,1.4]} color="#64777d"/>
    <Box position={[0,3.82,-1.2]} size={[.56,.26,.25]} color="#e3e7e6"/>
    <Box position={[-.29,3.82,-1.2]} size={[.08,.17,.18]} color="#17252d"/>
    {officer&&<group position={[-1,0,0]} rotation-y={.8}>
      <WalkerModel festive index={2} color="#dfc081" state={()=>pose.current}/>
      <Box position={[0,1.16,0]} size={[.38,.075,.25]} color="#e4ff60"/>
      <Box position={[0,.98,0]} size={[.37,.08,.26]} color="#43302a"/>
      <Box position={[0,1.72,-.19]} size={[.075,.075,.018]} color="#d53124"/>
      <group ref={command} visible={false}>
        <Sign position={[0,2.38,0]} rotation={Math.PI} text="DỪNG XE" width={1.6} height={.52} fontSize={90}
          post={false} color="#bf231b" ink="#ffffff"/>
      </group>
      {[-1.6,1.6].map(z=><group key={z} position={[z*.7,0,z*.7]}>
        <mesh position-y={.33}><coneGeometry args={[.18,.65,10]}/><meshStandardMaterial color="#ff6818"/></mesh>
        <mesh position-y={.31}><cylinderGeometry args={[.092,.121,.1,10]}/><meshBasicMaterial color="#fff"/></mesh>
      </group>)}
      <Box position={[0,1.71,0]} size={[.36,.12,.38]} color="#ceae75"/>
      <Box position={[0,1.65,-.13]} size={[.34,.04,.31]} color="#263237"/>
      <Sign position={[1,1,0]} text="CSGT" width={1.1} height={.5} color="#215486" ink="#ffffff"/>
    </group>}
  </group>;
}
function DatCityLife({ route, session, area }) {
  const groups = useMemo(() => streetGroups(route), [route]);
  return groups.filter(group=>!area||area.intersects(group)).map(({junction,index:junctionIndex}) => <React.Fragment key={`${junction.at}:${junctionIndex}`}>
    {route.exploration&&junctionIndex<route.junctions.length&&<Checkpoint route={route} session={session} junction={junction} officer={junctionIndex%2===0}/>}
    {junction.lights.map(point => <DatTrafficLight key={point.turn} point={point} route={route} junction={junction} session={session} />)}
    {junction.people.map((person, i) => <DatPedestrian key={i} route={route} person={person}
      session={session} index={junctionIndex * 3 + i} />)}
  </React.Fragment>);
}

function PassTraffic({bot,route,session}){
  const root=useRef();
  useFrame(()=>{
    const car=session.current,focus=car.onFoot??car;
    const mesh=root.current;
    mesh.visible=bot.visible&&(bot.x-focus.x)**2+(bot.z-focus.z)**2<160**2;
    if(!mesh.visible)return;
    const y=route.heightAt(bot.x,bot.z),length=bot.vehicle.wheelbase;
    const front=route.heightAt(bot.x-Math.sin(bot.yaw)*length,bot.z-Math.cos(bot.yaw)*length);
    mesh.position.set(bot.x,y,bot.z);
    mesh.rotation.set(Math.atan2(front-y,length),bot.yaw,0,'YXZ');
  });
  return <mesh ref={root} visible={false} geometry={passVehicle(bot.vehicle)} dispose={null}>
    <meshLambertMaterial vertexColors/>
  </mesh>;
}

function DatTrafficVehicle({ bot, route, session }) {
  const distant=useRef(),detail=useRef(),lamps=useRef([]);
  const root = useRef(null);
  const body = useRef(null);
  const rider = useRef(null);
  const lights = useRef(null);
  const frontWheels = useRef([]);
  const spinningWheels = useRef([]);
  const signals = useRef({});
  useFrame(() => {
    if (!root.current || !body.current) return;
    const car = session.current;
    const focus = car.onFoot ?? car;
    const radius=trafficRadius(focus,bot,car.trafficQuality==='low');
    root.current.visible = bot.visible && (bot.x-focus.x)**2+(bot.z-focus.z)**2 < radius*radius;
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
    if (lights.current) {
      const hour = datHour(car);
      lights.current.visible = hour < 6 || hour >=18 || ['rain','fog','snow'].includes(car.drivingWeather);
    }
    const flash = car.datClock % .8 < .4;
    if(distant.current){
      const far=Math.hypot(bot.x-focus.x,bot.z-focus.z)>(car.trafficQuality==='low'?38:66)+(distant.current.visible?0:7);
      distant.current.visible=far;
      detail.current.visible=!far;
      if(far)for(let i=0;i<4;i++){
        const side=i%2?1:-1,indicator=flash&&Math.sign(bot.indicator??bot.laneShift??0)===side;
        const lamp=lamps.current[i];
        lamp.visible=indicator||i<2&&!!bot.braking;
        if(lamp.visible)lamp.material.color.set(indicator?'#ffad28':'#ff2520');
      }
    }
    if(signals.current.beaconA&&signals.current.beaconB){
      const phase=car.datClock%.8<.4;
      signals.current.beaconA.material.color.set(phase?'#ff3828':'#691f22');
      signals.current.beaconB.material.color.set(phase?'#19386b':'#328cff');
    }
    if (signals.current.brake) signals.current.brake.visible = !!bot.braking;
    if (signals.current.left) signals.current.left.visible = flash && (bot.indicator ?? bot.laneShift) < 0;
    if (signals.current.right) signals.current.right.visible = flash && (bot.indicator ?? bot.laneShift) > 0;
  });
  return <group ref={root} visible={false}>
    {bot.vehicle.kind === 'car' ? <group ref={body}>
      <group ref={lights} visible={false}>
        {[-1,1].map(side=><group key={side} position-x={side*bot.vehicle.body.halfWidth*.68}>
          <mesh position={[0,.72,bot.vehicle.body.front-.06]}>
            <boxGeometry args={[.24,.09,.05]}/><meshBasicMaterial color="#fffbd5" toneMapped={false}/>
          </mesh>
          <mesh position={[0,.72,bot.vehicle.body.rear+.07]}>
            <boxGeometry args={[.2,.08,.05]}/><meshBasicMaterial color="#ff3027" toneMapped={false}/>
          </mesh>
        </group>)}
      </group>
      {bot.patrol&&<>
        <Beacon height={bot.vehicle.id==='xforce'?1.7:1.57} flashing/>
        {[-1,1].map(side=><Sign key={side} text="CSGT" post={false} width={1.18} height={.29} fontSize={126}
          position={[side*(bot.vehicle.body.halfWidth+.025),.78,-1.35]} rotation={side*Math.PI/2} color="#174996" ink="#fff"/>)}
      </>}
      <group ref={distant} visible={false}>
        <mesh geometry={passVehicle(bot.vehicle)} dispose={null}><meshLambertMaterial vertexColors/></mesh>
        {[0,1,2,3].map(i=><mesh key={i} ref={m=>lamps.current[i]=m}
          position={[(i%2?1:-1)*bot.vehicle.body.halfWidth*.81,.86,i<2?bot.vehicle.body.rear+.068:bot.vehicle.body.front-.068]}>
          <boxGeometry args={[.25,.15,.042]}/><meshBasicMaterial toneMapped={false}/>
        </mesh>)}
      </group>
      <group ref={detail}>
      {bot.vehicle.existing ? <Exterior vehicle={bot.vehicle} frontWheels={frontWheels}
        spinningWheels={spinningWheels} signals={signals} decal="" />
        : <RoadTrafficBody vehicle={bot.vehicle} signals={signals} wheelRefs={spinningWheels} />}
      </group>
    </group> : <TwoWheelerBody bot={bot} bodyRef={body} riderRef={rider} wheelRefs={spinningWheels} />}
  </group>;
}

function TownSign({exit,position,angle}){
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=256;canvas.height=160;
    const g=canvas.getContext('2d');
    g.fillStyle='#0951a2';g.fillRect(0,0,256,160);
    g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(6,6,244,148);
    g.fillStyle='#fff';
    g.beginPath();
    const skyline=[[22,117],[22,87],[42,71],[62,87],[62,57],[77,57],[77,35],[98,35],[98,71],[108,71],[108,50],[119,21],[130,50],[130,83],[150,65],[168,81],[168,49],[190,49],[190,90],[210,72],[234,90],[234,117]];
    skyline.forEach(([x,y])=>g.lineTo(x,y));g.fill();
    if(exit){
      g.beginPath();g.moveTo(16,145);g.lineTo(240,15);
      g.lineWidth=18;g.strokeStyle='#fff';g.stroke();
      g.lineWidth=13;g.strokeStyle='#da242d';g.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    return map;
  },[exit]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <group position={position} rotation-y={-angle}>
    <Box position={[0,-.98,-.06]} size={[.085,1.96,.085]} color="#686e70"/>
    <Box position={[0,0,-.035]} size={[1.64,1.04,.06]} color="#929ba0"/>
    <mesh><planeGeometry args={[1.6,1]}/><meshBasicMaterial map={texture}/></mesh>
  </group>;
}

function SpeedSign({ text, position, angle }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#cf2028';
    ctx.beginPath(); ctx.arc(64, 64, 63, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffdf2';
    ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#18201e';
    ctx.font = 'bold 56px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 67);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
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

// Batch paving, threshold and woven mats with a single shared unit cube.
function HouseDetails({sites}){
  const batch=useMemo(()=>{
    const houses=sites.filter(site=>site.lot);
    if(!houses.length)return null;
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({roughness:.92}),houses.length*10);
    const pose=new THREE.Object3D(),color=new THREE.Color();
    let i=0;
    for(const {lot,y} of houses){
      const {x,z,c,s,angle,variant,frontage,scale:[w,,d]}=lot;
      function slab(offset,h,width,depth,tint){
        pose.position.set(x-s*offset,y+h,z+c*offset);
        pose.rotation.y=angle;
        pose.scale.set(width,.018,depth);
        pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);
        mesh.setColorAt(i++,color.set(tint));
      }
      const tint=['#954331','#275f68','#996428','#4c6450','#67485a'][variant%5];
      slab(-.68*d,.198,2.1*w,1.45*d,tint);
      slab(-.68*d,.202,1.94*w,1.29*d,'#ecd9ac');
      slab(-.68*d,.206,1.83*w,1.19*d,tint);
      if(!frontage)continue;
      const start=3.85*d,span=frontage-start,walk=Math.min(1.52,span);
      slab(frontage-walk/2,.16,8.8*w,walk,'#c4b7a4');
      slab(frontage-.06,.17,8.8*w,.1,'#e1daca');
      for(let j=0;j<5&&span-walk>.2;j++){
        const step=(span-walk)/5;
        slab(start+(j+.5)*step,.16,1.77*w,step-.03,j%2?'#c9b598':'#dbc8a9');
      }
    }
    mesh.count=i;
    mesh.receiveShadow=true;
    return mesh;
  },[sites]);
  useEffect(()=>()=>{if(batch){batch.dispose();batch.geometry.dispose();batch.material.dispose()}},[batch]);
  return batch?<primitive object={batch}/>:null;
}

// Paved shopfronts and parked motorbikes along the provincial town streets.
const bikeShapes = new Map();
function parkedBike(paint) {
  if (bikeShapes.has(paint)) return bikeShapes.get(paint);
  const { box, disk, add, finish } = staticModel();
  for (const z of [-.62, .6]) {
    disk('#1d2021', 0, .29, z, .29, .1, 0, Math.PI / 2);
    disk('#a4abab', 0, .29, z, .12, .13, 0, Math.PI / 2);
  }
  box(paint, 0, .56, .3, .27, .27, .78);
  box(paint, 0, .56, -.44, .3, .5, .16, -.32);
  box(paint, 0, .33, -.08, .3, .1, .55);
  box('#1c2224', 0, .76, .28, .27, .1, .78);
  box('#30393b', 0, .98, -.4, .64, .05, .06);
  box('#fff3c8', 0, .88, -.52, .16, .13, .09);
  box('#c8372d', 0, .64, .72, .18, .1, .06);
  add(new THREE.CylinderGeometry(1, 1, 1, 8), '#8d9698', .15, .3, .5, .045, .55, .045, Math.PI / 2);
  const geometry = finish();
  bikeShapes.set(paint, geometry);
  return geometry;
}
function TownStreet({ route }) {
  const batches = useMemo(() => {
    const lots = route.objects.filter(o => o.town && o.kind === 'building');
    if (!lots.length) return null;
    const pose = new THREE.Object3D(), color = new THREE.Color();
    const slabs = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ roughness: .93 }), lots.length * 2);
    lots.forEach((o, i) => {
      const y = getHeight(route, o);
      const place = (n, out, width, depth, lift, tint) => {
        const d = -o.side * out;
        pose.position.set(o.x - Math.sin(o.angle) * d, y + lift - .2, o.z + Math.cos(o.angle) * d);
        pose.rotation.y = -o.angle;
        pose.scale.set(width, .4, depth);
        pose.updateMatrix();
        slabs.setMatrixAt(n, pose.matrix);
        slabs.setColorAt(n, color.set(tint));
      };
      place(i * 2, 4.95, 12.05, 3.1, .035, o.index % 2 ? '#c2b4a0' : '#bba995');
      place(i * 2 + 1, 6.42, 12.05, .2, .085, '#e4dccb');
    });
    slabs.receiveShadow = true;
    const parked = route.objects.filter(o => o.parkedBike);
    const kinds = ['#b8322b', '#27496b', '#2c3331'].map((paint, k) => {
      const list = parked.filter((_, i) => i % 3 === k);
      if (!list.length) return null;
      const mesh = new THREE.InstancedMesh(parkedBike(paint), new THREE.MeshLambertMaterial({ vertexColors: true }), list.length);
      list.forEach((o, i) => {
        pose.position.set(o.x, getHeight(route, o) + .04, o.z);
        pose.rotation.y = o.yaw;
        pose.scale.setScalar(1);
        pose.updateMatrix();
        mesh.setMatrixAt(i, pose.matrix);
      });
      return mesh;
    }).filter(Boolean);
    for (const mesh of [slabs, ...kinds]) mesh.computeBoundingSphere();
    return { slabs, kinds };
  }, [route]);
  useEffect(() => () => {
    if (!batches) return;
    batches.slabs.geometry.dispose();
    for (const mesh of [batches.slabs, ...batches.kinds]) { mesh.material.dispose(); mesh.dispose(); }
  }, [batches]);
  // The parked bike shapes are shared by every town and outlive this street.
  return batches ? <>{[batches.slabs, ...batches.kinds].map((mesh, i) => <primitive key={i} object={mesh} dispose={null}/>)}</> : null;
}

const RoadsideObjects = memo(function RoadsideObjects({ route, objects = route.objects, models, reducedMotion }) {
  const replacements=useMemo(()=>{
    const sites=[],skip=new Set();
    const homes=models?lots(route):null;
    if(models)for(const obj of objects){
      const {x,z}=obj;
      const y=getHeight(route,obj)-.14;
      if(obj.kind==='tree'){
        const biome=route.sectors?landscapeAt(route,x,z):route.biome;
        const coastal=biome==='coast',pine=biome==='highlands';
        const seed=Math.abs(Math.sin(x*3.12+z*7.4));
        const scale=(obj.scale??1)*(.78+.11*seed);
        const evergreen=pine||coastal||seed>.42;
        const spread=scale*(pine?.73:coastal?1.21:1.04);
        const height=scale*(pine?1.32:1+.18*(1-seed));
        sites.push({kind:'Tree',x,y,z,evergreen,angle:obj.seed??0,scale:[spread,height,spread]});
      }else if(homes.has(obj)){
        const lot=homes.get(obj);
        sites.push({...lot,y,lot});
      }else continue;
      skip.add(obj);
    }
    return {sites,skip};
  },[objects,route,models]);
  React.useLayoutEffect(()=>{
    for(const {lot} of replacements.sites)if(lot)activeLots.add(lot);
    return ()=>{for(const {lot} of replacements.sites)if(lot)activeLots.delete(lot)};
  },[replacements]);
  const evening=React.useContext(Evening);
  const grove = useRef([]);
  const simple=React.useContext(LightScenery);
  const reduced = useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
  const nextWind=useRef(0);
  useFrame(({clock,camera})=>{
    if (simple || reduced || !route.exploration) return;
    if(clock.elapsedTime<nextWind.current&&nextWind.current-clock.elapsedTime<.05)return;
    nextWind.current=clock.elapsedTime+1/24;
    grove.current.forEach((node,i)=>{
      if (!node || Math.abs(camera.position.x-node.position.x)>65 || Math.abs(camera.position.z-node.position.z)>65) return;
      node.rotation.z=.018*Math.sin(clock.elapsedTime*1.6+i*.85);
    });
  });
  return <>
    <HouseDetails sites={replacements.sites}/>
    {replacements.sites.length>0&&<ModelBatch models={models} sites={replacements.sites} reducedMotion={reduced||reducedMotion}/>}
    {objects.map((object, index) => {
    if(replacements.skip.has(object))return null;
    const { x, z, angle, kind } = object;
    if(kind==='district'||kind==='airport-wall')return null;
    if (kind === 'traffic'||kind==='park-prop'||kind==='city-prop') return null;
    const y = getHeight(route, object);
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
    if(kind==='sign' && ['R.420','R.421'].includes(object.style))return <TownSign key={index}
      exit={object.style==='R.421'} position={[x,y+object.height,z]} angle={angle}/>;
    if (kind === 'sign' && object.style === 'speed') return <SpeedSign key={index} text={object.text} angle={angle} position={[x, y + object.height, z]} />;
    if (kind === 'sign' && object.style?.startsWith('W.')) return <WarningSign key={index}
      code={object.style} angle={angle} position={[x, y + object.height, z]} />;
    if (kind === 'sign' && object.style === 'place-name') return <Sign key={index} text={object.text}
      position={[x, y + object.height, z]} rotation={-angle} width={2.65} height={.48}
      color="#174a80" ink="#fffdf1" />;
    if (kind === 'sign' && object.style === 'street-name') return <group key={index} position={[x, y, z]} rotation-y={-angle}>
      <Box position={[0, 1.24, -.06]} size={[.085, 2.48, .085]} color="#596562" />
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
      <Lamp evening={evening}/>
    </group>;
    return <group key={index} ref={kind==='tree' ? node=>{grove.current[index]=node;} : undefined} position={[x, y - .14, z]} rotation-y={-angle}>
      {kind === 'building' ? route.sectors && !object.town && landscapeAt(route,x,z)==='industry' ? <Factory index={object.index} height={Math.max(4,object.height)} />
        : object.villageHouse ? <VillageHouse {...object} />
        : !object.city && object.height<5 ? <VillageHouse width={DAT_BUILDING_WIDTH} depth={DAT_BUILDING_DEPTH} height={object.height} index={object.index}/>
        : <Building city={object.city} height={object.height} index={object.index} />
        : <StreetTree scale={object.scale} seed={object.seed} />}
    </group>;
  })}</>;
});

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

function ContainerYard({yard}){
  const geometry=useMemo(yardGeometry,[]);
  return <group position={[yard.x,0,yard.z]}>
    <mesh geometry={geometry}><meshStandardMaterial vertexColors/></mesh>
    {[-1,1].map(d=><Sign key={d} position={[6.5,6,d*8]} rotation={d===1?Math.PI:0} width={10} height={1.35}
      color="#09475a" ink="#ffe8ac" text="BÃI CONTAINER  •  CT" post={false}/>)}
  </group>;
}

function ServiceStop({ place, route, session, reducedMotion }) {
  const { x,z,angle,direction,label,color,kind } = place;
  if(place.id==='vdo3:0:1'&&kind==='showroom')return <group position={[x,route.heightAt(x,z),z]} rotation-y={-angle+(direction>0?Math.PI:0)}>
    <group position-x={-3}><ShowroomFront place={place} session={session}/>
      <Christmas site={place} display={showroom} session={session} reducedMotion={reducedMotion}/></group>
  </group>;
  if(kind==='energy')return <FuelStation {...{place,route,session}}/>;
  if(place.regional)return <group position={[x,route.heightAt(x,z),z]} rotation-y={-angle+(direction>0?Math.PI:0)}>
    <RegionalLot place={place}/>
  </group>;
  const {depth,offset}=homePad(session.current.vehicle);
  if(place.plot&&!place.design)return <group position={[x,route.heightAt(x,z),z]} rotation-y={direction>0?Math.PI:0}>
    <Box position={[0,-.04,0]} size={[8,.18,7.4]} color="#b8b475"/>
    {[-3.9,3.9].map(a=>[-3.5,3.5].map(b=><Box key={a+','+b} position={[a,.38,b]} size={[.14,.76,.14]} color="#fff2c5"/>))}
    <Sign text={label} position={[-1,1.6,.8]} width={4.8} height={1} color="#225548" ink="#fff7d8"/>
  </group>;
  if(place.home)return <group position={[x,route.heightAt(x,z),z]} rotation-y={direction>0?Math.PI:0}>
    <Box position={[0,-.07,0]} size={[8,.24,7.4]} color="#b9afa0"/>
    <StreetHome place={place} session={session}/>
    <group position-x={-2}><Christmas site={place} display={residence} session={session} reducedMotion={reducedMotion}/></group>
    {place.design==='apartment'?<group>
      {[1,2,3,4].map(i=><group key={i} position={[-2,3.35+(i-1)*2.85,0]}>
        <Box position={[0,1.42,0]} size={[3.7,2.85,5.5]} color={i%2?'#efe2cd':'#d6e2e1'}/>
        <Box position={[0,.06,0]} size={[3.85,.14,6.1]} color="#374f61"/>
        <Shutters position={[0,1.55,2.8]} evening={false}/>
        {[-1.45,1.45].map(z=><Box key={z} position={[1.86,1.45,z]} size={[.08,1.6,1.65]} color="#335d75"/>)}
      </group>)}
    </group>:place.design==='modern'&&place.roof!==1?<Box position={[-2,3.42,0]} size={[4,.22,5.95]} color="#324f56"/>:<group position-x={-2}>
      {place.design==='duplex'&&<>
        {!place.residence?.stair&&<Box position={[0,4.78,0]} size={[3.7,2.9,5.5]} color="#fbebca"/>}
        <Shutters position={[0,4.85,2.8]} evening={false}/>
        <Box position={[0,3.43,2.92]} size={[3.85,.18,.86]} color="#684837"/>
      </>}
       {place.roof===0?<Box position={[0,6.3,0]} size={[4,.22,5.95]} color="#324f56"/>:
      <TileRoof width={3.7} depth={5.5} height={place.design==='duplex'?6.23:3.35} color="#b9422e"/>}
    </group> }
    {offset>0 && <Box position={[2,-.08,-offset]} size={[4,.24,depth+.2]} color="#b9afa0"/>}
    {[.15,3.85].map(dx=><Box key={dx} position={[dx,.075,-offset]} size={[.09,.025,depth-.24]} color="#fff7de"/>)}
    <Box position={[2,.075,.05-depth/2-offset]} size={[3.75,.025,.1]} color="#ffe06b"/>
  </group>;
  const service = kind === 'energy' || kind === 'garage';
  return <group position={[x,route.heightAt(x,z),z]} rotation-y={-angle+(direction>0 ? Math.PI : 0)}>
    {['shop','lot','market'].includes(kind)?<RoadsideLot session={session} place={place} route={route}/>:<>
    {['station','parking'].includes(kind) && <WaitingArea place={place} session={session}/>}
    {place.region && <DiscoveryScenery region={place.region}/>}
    <group position-z={place.region ? .98 : 0}>
    <Box position={[0,1.4,0]} size={[.18,2.8,.18]} color="#293f52" />
    <Box position={[0,2.94,0]} size={[2.36,.84,.18]} color={color} />
    {[0,Math.PI].map(turn => <Sign key={turn} text={label} rotation={turn} post={false}
      position={[0,2.94,turn ? -.12 : .12]} width={2.26} height={.74} color={color} ink="#fffaf0" />)}
    </group>
    {service && <>
      <Attendant session={session} place={place}/>
      {kind==='garage'&&<group position={[2.8,0,0]}>
        {[-1,1].map(i=><Box key={i} position={[i*1.45,1.5,0]} size={[.24,3,.46]} color="#1b999d"/>)}
        <Box position={[0,3,0]} size={[3.2,.58,.5]} color="#09565b"/>
        <Sign text="RỬA XE" post={false} position={[0,3,.27]} width={2.8} height={.49} color="#09565b" ink="#ffffff"/>
        {[-1,1].map(i=><mesh key={i} position={[i*1.06,1.38,0]}>
          <cylinderGeometry args={[.35,.35,2.44,10]}/><meshStandardMaterial color="#66d8d1"/>
        </mesh>)}
      </group>}
      <Box position={[0,.12,0]} size={[1.8,.24,1.16]} color="#ddd8c5" />
      <Box position={[0,1,0]} size={[1.18,1.6,.85]} color={color} />
      <Box position={[0,1.44,.44]} size={[.88,.4,.04]} color="#203748" />
      <Box position={[0,1.45,.47]} size={[.6,.09,.04]} color="#9fffc4" />
      <Box position={[0,2.28,0]} size={[2.48,.16,1.65]} color={color} />
      <mesh position={[0,2.17,.75]}><boxGeometry args={[2.3,.08,.09]} /><meshBasicMaterial color="#fff5ad" /></mesh>
    </>}
    </>}
  </group>;
}

function ExplorationScenery({ route, session, reduced, reducedMotion }) {
  const models=useScenery();
  const [housing,refreshHousing]=useState(route.housingVersion);
  const [level,setLevel]=useState(()=>Math.round(streetLightLevel(datHour(session.current))*4));
  const evening=level>=2;
  const [chunk, setChunk] = useState(() => {
    const p=session.current.onFoot??session.current;
    return {x:sceneCell(p.x),z:sceneCell(p.z)};
  });
  const currentChunk = useRef(chunk);
  useFrame(() => {
    const hour = datHour(session.current);
    if(housing!==route.housingVersion)refreshHousing(route.housingVersion);
    const next=Math.round(streetLightLevel(hour)*4);
    if(next!==level)setLevel(next);
    const focus = session.current.onFoot ?? session.current;
    const cell=nextCell(focus,currentChunk.current);
    if(cell===currentChunk.current)return;
    currentChunk.current=cell;
    setChunk(currentChunk.current);
  });
  const [objectsByChunk,railsByChunk]=useMemo(()=>[
    sceneIndex(route.objects),sceneIndex(route.branchRails)
  ],[route]);
  const area=useMemo(()=>sceneWindow(chunk.x,chunk.z),[chunk]);
  const {left,right}=area;
  // Mount nearby props first. The existing distance queue fills the outer cells.
  const [neighborhood,showCells]=useState(()=>[...area.ids].filter(id=>{
    const [x,z]=id.split(',').map(Number);
    return Math.max(Math.abs(x-chunk.x),Math.abs(z-chunk.z))<=1;
  }));
  useFrame(()=>{
    if(neighborhood.length===area.ids.size&&neighborhood.every(id=>area.ids.has(id)))return;
    showCells(batchCells(neighborhood,area,session.current.onFoot??session.current));
  });
  return <WindowLevel.Provider value={level}><LightScenery.Provider value={reduced}><Evening.Provider value={evening}>
    {route.national&&nationalSigns.filter(area.contains).map(p=>
      <group key={p.x+':'+p.z} position={[p.x,route.heightAt(p.x,p.z),p.z]} rotation-y={p.rotation}>
        {[-1.85,1.85].map(x=><Box key={x} position={[x,1.8,-.1]} size={[.105,3.6,.105]} color="#7a8386"/>)}
        <Sign post={false} text={p.text.toUpperCase()} position={[0,3.38,0]} width={5.15} height={1.07} fontSize={107} color={p.color} ink="#fff"/>
        <Sign post={false} text={p.restricted?'ĐÈO  ·  CẤM XE > 3,5 t':p.category.toUpperCase()+'   ·   '+p.limit+' km/h'} position={[0,2.47,0]} width={5.15} height={.72} fontSize={100} color="#ffdc84" ink="#112d36"/>
      </group>)}
    {route.seed==='vdo3'&&area.contains({x:-646,z:293})&&
      <Sign text="HÀ NỘI" position={[-646,route.heightAt(-646,293)+2.6,293]} rotation={Math.PI} width={3.6} height={1} color="#15538a" ink="#fff"/>}
    {route.seed==='vdo3'&&area.contains(bankBranch)&&<group position={[bankBranch.x,route.heightAt(bankBranch.x,-110),-110.25]}>
      <Box position={[0,1.65,0]} size={[6.96,3.3,.24]} color="#175569"/>
      <Sign text="NGÂN HÀNG AN BÌNH" position={[0,3,.25]} width={6.9} height={.72} post={false} color="#12546b" ink="#fff4be"/>
      <Box position={[-.8,1.5,.18]} size={[3.4,1.9,.18]} color="#9dd5e0"/>
      <Box position={[-.8,.92,.37]} size={[3.5,.15,.66]} color="#dbaf64"/>
      <Sign text="QUẦY 01" position={[-.8,2.12,.32]} width={2} height={.4} post={false}/>
      <Box position={[2,1,.4]} size={[1.22,2,.76]} color="#b6c3c6"/>
      <Sign text="ATM" position={[2,1.82,.81]} width={1.18} height={.35} post={false}/>
      <Box position={[2,1.3,.8]} size={[.84,.52,.1]} color="#163948"/>
      <Box position={[2,.86,.8]} size={[.62,.065,.1]} color="#24363b"/>
    </group>}
    {route.mill&&area.contains(route.mill.shop)&&<RiceShelf route={route}/>}
    {route.mill&&area.intersects(parkBounds)&&<MillScene route={route} session={session} night={evening} reducedMotion={reducedMotion}/>}
    {route.village&&area.contains(route.village)&&<VillageScene route={route}/>}
    <DatSidewalks route={route} area={area}/>
    {route.district && area.intersects({minX:-550,maxX:-180,minZ:200,maxZ:410}) && <LakeDistrict reducedMotion={reducedMotion} evening={evening} session={session} low={reduced}/>}
    {route.district&&area.intersects({minX:-440,maxX:-230,minZ:225,maxZ:275})&&
      <group position={[-415,0,250]}><Christmas site={route.district[0]} display={plaza} session={session} reducedMotion={reducedMotion}/></group>}
    {route.district&&area.intersects({minX:-531,maxX:-442,minZ:594,maxZ:687})&&<Resort session={session}/>}
    {route.district&&area.intersects({minX:-621,maxX:-532,minZ:624,maxZ:999})&&<Wildlife session={session} reducedMotion={reducedMotion}/>}
    {route.district&&area.intersects({minX:-582,maxX:-528,minZ:632,maxZ:852})&&<AquaPark session={session} reducedMotion={reducedMotion}/>}
    {route.district&&area.intersects({minX:-593,maxX:-529,minZ:360,maxZ:641})&&<LotusAvenue session={session} reducedMotion={reducedMotion}/>}
    {route.district&&area.intersects({minX:-619,maxX:-545,minZ:256,maxZ:384})&&<SnowPark session={session} reducedMotion={reducedMotion}/>}
    <DatCityLife route={route} session={session} area={area}/>
    {route.cityLots?.filter(area.contains)
      .map(p=><CityLot key={p.id} session={session} lot={p} route={route} evening={evening}/>)}
    {route.parks?.filter(area.contains)
      .map(p=><Park key={p.id} park={p} route={route} evening={evening}/>)}
    {route.containerYard&&area.contains(route.containerYard)&&<ContainerYard yard={route.containerYard}/>}
    {route.places?.filter(area.contains)
      .map(p => <ServiceStop reducedMotion={reducedMotion} key={p.id} place={p} route={route} session={session} />)}
    {neighborhood.map(id => railsByChunk.has(id) &&
      <BranchGuardrails key={id} route={route} rails={railsByChunk.get(id)} />)}
    {neighborhood.map(id => objectsByChunk.has(id) &&
      <RoadsideObjects key={id} models={models} reducedMotion={reducedMotion} route={route} objects={objectsByChunk.get(id)} />)}
    {route.sectors.map(sector => sector.x + sector.route.bounds.right >= left && sector.x + sector.route.bounds.left <= right &&
      <group key={sector.at} position={[sector.x, 0, sector.z]}><Scenery route={sector.route} /></group>)}
  </Evening.Provider></LightScenery.Provider></WindowLevel.Provider>;
}

// Keep rendering local even when the saved corridor is kilometres away.
function useLocalWorld(source, session) {
  const [center, setCenter] = useState(() => {
    const {x,z}=session.current.onFoot??session.current;
    return {x,z};
  });
  useFrame(() => {
    if (!source.continuous && !source.exploration) return;
    const { x, z } = session.current.onFoot ?? session.current;
    if (Math.abs(center.x - x) > 85 || Math.abs(center.z - z) > 85) {
      // ahead() returns the mutable car itself while stopped. Snapshot both axes.
      const next=ahead(session.current.onFoot??session.current);
      setCenter({x:next.x,z:next.z});
    }
  });
  return useMemo(() => {
    if (!source.continuous && !source.exploration) return source;
    const { x, z } = center;
    const near = p => Math.abs(p.x - x) <= 320 && Math.abs(p.z - z) <= 320;
    const sideRoads = source.sideRoads.filter(road => road.points.some((p, i) => {
      if (near(p)) return true;
      if (!i) return false;
      const prev = road.points[i - 1];
      return Math.min(p.x, prev.x) <= x + 320 && Math.max(p.x, prev.x) >= x - 320
        && Math.min(p.z, prev.z) <= z + 320 && Math.max(p.z, prev.z) >= z - 320;
    }));
    return { sideRoads };
  }, [source, center]);
}

// Keep the moving render window independent of the vehicle, terrain and main road.
function TurningArea({site,source,texture,asphalt}){
  const geometry=useMemo(()=>{
    const geo=new THREE.CircleGeometry(apronRadius,48).rotateX(-Math.PI/2);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i);
      pos.setY(i,source.heightAt(site.x+x,site.z+z)+.031);
      geo.attributes.uv.setXY(i,x/6,z/6);
    }
    geo.computeVertexNormals();
    return geo;
  },[site,source.heightAt]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <group position={[site.x,0,site.z]}>
    <mesh geometry={geometry} receiveShadow><meshStandardMaterial map={texture} color={asphalt}/></mesh>
    {site.id==='cm'&&<Sign text="ĐẤT MŨI  ·  QUAY ĐẦU" position={[0,source.heightAt(site.x,site.z+14)+1.9,14]}
      rotation={Math.PI} width={6} height={1.1} color="#125877" ink="#fff" fontSize={108}/>}
  </group>;
}

// Keys follow the road itself, not its place in the current window's list.
const roadIds = new WeakMap();
let lastRoad = 0;
function roadKey(road) {
  if (!roadIds.has(road)) roadIds.set(road, ++lastRoad);
  return roadIds.get(road);
}
const BranchPaint = memo(function BranchPaint({ route, road }) {
  return <RoadPaint route={useStableRoute(route, boundsOf(road))} road={road}/>;
});
const BranchSurface = memo(function BranchSurface({ route, road, ...props }) {
  return <Surface {...props} road={road} route={useStableRoute(route, boundsOf(road))}/>;
});

const LocalBranches = memo(function LocalBranches({finish,source, session, texture, asphalt, roughness}) {
  const local = useLocalWorld(source, session);
  const spine = source.corridor ?? source;
  const trailLift = useMemo(() => (x, z) => {
    const point = locationOnPath(spine.main, { x, z });
    const clear = Math.max(0, Math.min(1, (point.distance - datRoadWidth(spine, point.at)) / .55));
    return -.11 + clear * .115;
  }, [spine]);
  const [batch, setBatch] = useState(() => ({source, visible:local.sideRoads}));
  const visible = batch.source === source ? batch.visible : local.sideRoads;
  const pending = useMemo(() => {
    const wanted = new Set(local.sideRoads);
    const mounted = new Set(visible);
    return { kept:visible.filter(road => wanted.has(road)), added:local.sideRoads.filter(road => !mounted.has(road)) };
  }, [local, visible]);
  useFrame(() => {
    const {kept, added} = pending;
    if (batch.source === source && kept.length === visible.length && !added.length) return;
    // After a teleport there is no distance buffer, so show all roads immediately.
    const next = !kept.length || batch.source !== source ? local.sideRoads : added.length?kept.concat(incomingRoad(added,session.current.onFoot??session.current)):kept;
    setBatch({source, visible:next});
  });
  return <>
    {source.turnarounds?.filter(p=>visible.some(r=>r.national&&r.points.some(q=>Math.abs(q.x-p.x)<1&&Math.abs(q.z-p.z)<1)))
      .map(site=><TurningArea key={site.id} {...{site,source,texture,asphalt}}/>)}
    {visible.filter(branch=>branch.scenic!=='summit').map(branch => <React.Fragment key={roadKey(branch)}>
      {branch.kind !== 'trail' && <BranchPaint route={source} road={branch}/>}
      <BranchSurface finish={branch.kind==='trail'?null:finish} road={branch} route={source}
      color={branch.scenic==='brook'?'#d4cbbc':branch.kind === 'trail' ? '#a98b60' : asphalt} texture={branch.kind === 'trail' ? undefined : texture}
      roughness={branch.kind==='trail' ? .97:roughness} lift={branch.kind === 'trail' ? trailLift : .024} />
    </React.Fragment>)}
  </>;
});

export const DatWorld = memo(function DatWorld({ reducedMotion,roadReflection,reducedDetail, route: source, weather, session,quality='low',lights,inputs }) {
  const outside=useRef();
  useFrame(({camera})=>{outside.current.visible=!enclosedNave(session.current,camera.position)});
  const detailed=!reducedDetail&&quality!=='low';
  const finish=useMemo(()=>detailed?roadFinish(roadReflection):null,[detailed,roadReflection]);
  const route = source;
  const streamed=route.exploration||route.continuous?session:null;
  const texture = useMemo(asphaltTexture, []);
  const grass = useMemo(grassTexture, []);
  useEffect(() => () => { texture.dispose(); grass.dispose(); }, [texture, grass]);
  const spine = source.corridor ?? source;
  const left = useMemo(() => at => -datRoadWidth(spine, at), [spine]);
  const right = useMemo(() => at => datRoadWidth(spine, at), [spine]);
  const { left: x0, right: x1, top: z0, bottom: z1 } = route.bounds;
  // Quantized tint also shows the drying road on devices without the reflection shader.
  const [damp,setDamp]=useState(weather==='rain'?5:0);
  useFrame(()=>{
    const level=Math.round((session.current.roadWet??(weather==='rain'?1:0))*5);
    if(level!==damp)setDamp(level);
  });
  const asphalt=weather==='snow'&&!detailed?'#b7c2ce':['#b2bbbe','#a7b1b5','#9ba6ab','#8f9ca2','#849199','#78878f'][damp];
  const roughness=weather==='snow' ? .97:.97-.078*damp;
  return <>
    {route.churches&&<Churches weather={weather} reducedMotion={reducedMotion} sites={route.churches} session={session}/>}
    {source.townSites?.length>0&&<TownStreet route={source}/>}
    {source.national&&<RegionalWorld route={source} session={session} low={!detailed}/>}
    <DatEnvironment reducedMotion={reducedMotion} quality={quality} finish={finish} lights={lights} inputs={inputs} weather={weather} session={session} route={route} />
    <group ref={outside}>
    {route.haiVan&&<HaiVan route={route} session={session}/>}
    {route.pass&&<CloudPass session={session} route={route} low={reducedDetail||quality==='low'}/>}
    {source.district&&<><SkyLoop session={session} compact={quality==='low'}/><Festival session={session} compact={!detailed} reducedMotion={reducedMotion}/></>}
    {route.expressway&&<Expressway session={session}/>}
    {route.ports&&<Ferry session={session}/>}
    {route.airport&&<Airport session={session}/>}
    {route.infrastructure?.length>0&&<Infrastructure route={route} session={session}/>}
    {route.railway?.length>0&&<Railway route={route} session={session}/>}
    <mesh position={[(x0 + x1) / 2, -3, (z0 + z1) / 2]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[x1 - x0 + 150, z1 - z0 + 120]} />
      <meshStandardMaterial color={weather === 'snow' ? '#d9e2e1' : '#7f975b'} roughness={1} />
    </mesh>
    {(source.continuous || source.exploration) && <DatFlora reduced={reducedDetail||quality==='low'} route={source} session={session} />}
    {route.inBay && <Harbor route={route} />}
    {source.exploration || source.continuous
      ? <StreamingTerrain route={source} texture={grass} snow={weather === 'snow'&&!session.current.climate} session={session}/>
      : <Terrain route={route} texture={grass} snow={weather === 'snow'&&!session.current.climate} />}
    <MountainRidges route={route} />
    {!route.exploration&&!route.continuous&&<DatSidewalks route={route} />}
    {!route.exploration && !route.continuous && <BranchGuardrails route={route} rails={route.branchRails} />}
    <Surface session={streamed} finish={finish} road={route.main} route={source.corridor??source} left={left} right={right} texture={texture}
      color={asphalt}
      roughness={roughness} />
    <LocalBranches finish={finish} source={source} session={session} texture={texture} asphalt={asphalt} roughness={roughness}/>
    <RoadPaint session={streamed} route={route.corridor??route} road={route.main} />
    {route.delivery && <DeliveryMarkings route={route} />}
    {route.exploration || route.continuous ? <ExplorationScenery reducedMotion={reducedMotion} reduced={reducedDetail||quality==='low'} route={source} session={session} /> : <>
      {route.sectors ? route.sectors.map(sector => <group key={sector.at} position={[sector.x, 0, sector.z]}>
        <Scenery route={sector.route} />
      </group>) : <Scenery route={route} />}
      <RoadsideObjects route={route} />
    </>}
    {route.exploration && <><OutdoorLife route={route} session={session}/><Contacts session={session} route={route} low={quality==='low'}/><Neighbors session={session} low={quality==='low'}/></>}
    {!route.exploration&&!route.continuous&&<DatCityLife route={route} session={session} />}
    {session.current.blockCars?.map(bot => bot.passCar&&(quality==='low'||reducedDetail)?<PassTraffic key={bot.id} route={route} bot={bot} session={session}/>:<DatTrafficVehicle key={bot.id} route={route} bot={bot} session={session} />)}
    {session.current.datTraffic.map((bot, index) => <DatTrafficVehicle key={index} route={route} bot={bot} session={session} />)}
    {!route.exploration && !route.continuous && (() => {
      const p = datPoint(route.main, route.finishAt);
      return <Box position={[p.x, getHeight(route, p, .053), p.z]} size={[.3, .018, right(route.finishAt) * 2]}
        rotation={[0, -p.angle, 0]} color="#fff1cc" />;
    })()}
    </group>
  </>;
});
