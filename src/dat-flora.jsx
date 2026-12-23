import {markCrowns,seasonPart} from './map-season.js';
import {forestShapes} from './forest-shapes.js';
import {forestFloor,broadleaf} from './game/forest.js';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { landscapePatch, PATCH } from './dat-landscape.js';

function flowerGeometry() {
  const parts = [];
  const add = (shape, tint) => {
    const color = new THREE.Color(tint);
    const rgb = new Float32Array(shape.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i);
    shape.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
    parts.push(shape);
  };
  add(new THREE.CylinderGeometry(.009, .016, .79, 4, 1, true).translate(0, .395, 0), '#538331');
  for (let k = 0; k < 4; k++) {
    add(new THREE.OctahedronGeometry(1).scale(.058, .013, .18).rotateX(-.61)
      .translate(0, .34 + k * .084, .118).rotateY(k * 2.5), k % 2 ? '#91be33' : '#589837');
  }
  for (let k = 0; k < 7; k++) {
    add(new THREE.OctahedronGeometry(1).scale(.061, .023, .093).rotateX(-.32)
      .translate(0, .798, .077).rotateY(k * Math.PI * 2 / 7), '#ffffff');
  }
  add(new THREE.IcosahedronGeometry(.056).scale(1, .75, 1).translate(0, .814, 0), '#ffad11');
  return mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p));
}

function Instances({ items, geometry, material, shadow=false, depth, seasonal=false,bark=false }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const mesh = ref.current, m = new THREE.Object3D(), tint = new THREE.Color();
    items.forEach(({ x, y, z, scale, yaw, color }, i) => {
      m.position.set(x, y, z);
      m.rotation.y = yaw;
      m.scale.setScalar(scale);
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
      mesh.setColorAt(i, tint.set(bark?0xffffff:color));
    });
    mesh.count=items.length;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    if(seasonal)markCrowns(mesh,items.map(({x,y,z,scale},i)=>seasonPart(i,1,x,y+3.1*scale,z,x*17+z,!broadleaf({x,z}))));
  }, [items,geometry,material,bark,seasonal]);
  // Bucket capacity so crossing a patch rarely reallocates instance buffers.
  const capacity=2**Math.ceil(Math.log2(items.length));
  return <instancedMesh castShadow={shadow} customDepthMaterial={depth} ref={ref} args={[geometry, material, capacity]} />;
}

import {sway,breeze,direction,gust} from './tree-wind.js';
function assets(reduced) {
  const wind = { value: 0 };
  const petals = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  petals.onBeforeCompile = shader => {
    shader.uniforms.breeze = wind;
    Object.assign(shader.uniforms,{direction,gust});
    shader.vertexShader = 'uniform float breeze,gust; uniform vec2 direction;\n' + shader.vertexShader
      .replace('#include <color_vertex>', 'vColor = color.r > .98 && color.b > .98 ? instanceColor : color;')
      .replace('#include <begin_vertex>', `
        vec3 transformed = vec3(position);
        vec3 root = instanceMatrix[3].xyz;
        float wave = sin(breeze * 1.85 + root.x * .52 + root.z * .33)
                   + .35 * sin(breeze * 3.2 + root.z * 1.1);
        vec3 sway = vec3(direction.x,0.,direction.y)*.14*gust*(.7+.4*wave) * position.y * position.y;
        transformed += vec3(dot(instanceMatrix[0].xyz, sway), 0., dot(instanceMatrix[2].xyz, sway));
      `);
  };
  const pine = reduced&&mergeGeometries([0, 1, 2].map(k => new THREE.ConeGeometry(1.14 - k * .2, 2.8 - k * .3, 7)
    .translate(0, 1.6 + k * 1.08, 0)));
  const needles=new THREE.MeshLambertMaterial({flatShading:true});
  needles.onBeforeCompile=sway;
  const skyline=new THREE.ConeGeometry(1.22,4.85,5,1,true).translate(0,2.75,0);
  return { ...(reduced?{}:forestShapes()), skyline, needles, wind, petals, flower: reduced?null:flowerGeometry(), pine,
    trunk: new THREE.CylinderGeometry(.1, .16, 1.5, 6).translate(0, .75, 0),
    stone: new THREE.DodecahedronGeometry(1).scale(1.14, .71, .72).rotateZ(.22).translate(0, .34, 0),
    bole:!reduced&&new THREE.CylinderGeometry(.084,.18,3.4,5).translate(0,1.7,0),
    bark: new THREE.MeshLambertMaterial({ color: '#72503a' }),
    matte: new THREE.MeshLambertMaterial({ flatShading: true }) };
}

const cell = car => [Math.floor(car.x / PATCH), Math.floor(car.z / PATCH)];
export function DatFlora({ route, session, reduced }) {
  const shapes = useMemo(()=>assets(reduced),[reduced]);
  useEffect(() => () => Object.values(shapes).forEach(part => part?.dispose?.()), [shapes]);
  const [[cx, cz], setCell] = useState(() => cell(session.current.onFoot??session.current));
  useFrame(() => {
    const car = session.current;
    shapes.wind.value = breeze.value/1.46;
    const focus=car.onFoot??car;
    const x=Math.floor(focus.x/PATCH),z=Math.floor(focus.z/PATCH);
    if (cx !== x || cz !== z) setCell([x, z]);
  });
  const cache = useMemo(() => new Map(), [route]);
  const { flowers, pines, rocks, distant, broad, farBroad, grass, shrubs, bamboo } = useMemo(() => {
    const flowers = [], pines = [], rocks = [], distant = [], keep = new Set();
    const broad=[],farBroad=[],grass=[],shrubs=[],bamboo=[];
    const radius=reduced?3:4;
    for (let i = cx - radius; i <= cx + radius; i++) {
      for (let j = cz - radius; j <= cz + radius; j++) {
        const key = i + ',' + j;
        keep.add(key);
        const bloom=!reduced&&Math.abs(i-cx)<=2&&Math.abs(j-cz)<=2;
        let patch=cache.get(key);
        if(!patch||(bloom&&!patch.bloom)){
          patch={...landscapePatch(route,i,j,bloom),bloom};
          cache.set(key,patch);
        }
        if(bloom)flowers.push(...patch.flowers);
        else if(patch.bloom){patch.flowers=[];patch.bloom=false}
        if(!reduced&&Math.max(Math.abs(i-cx),Math.abs(j-cz))<=1){
          patch.floor??=forestFloor(route,i,j);
          grass.push(...patch.floor.grass);
          bamboo.push(...patch.floor.bamboo);
          shrubs.push(...patch.floor.shrubs);
        }else delete patch.floor;
        // Distant silhouettes do not need bark, stones or individual branches.
        if(Math.max(Math.abs(i-cx),Math.abs(j-cz))>(reduced?1:2)){
          for(const tree of patch.pines)(!reduced&&broadleaf(tree)?farBroad:distant).push(tree);
        }else{
          for(const tree of patch.pines)(!reduced&&broadleaf(tree)?broad:pines).push(tree);
          rocks.push(...patch.rocks);
        }
      }
    }
    for (const key of cache.keys()) if (!keep.has(key)) cache.delete(key);
    return { flowers, pines, rocks, distant, broad, farBroad, grass, shrubs, bamboo };
  }, [cx, cz, route, cache, reduced]);
  return <>
    {grass.length>0&&<Instances items={grass} geometry={shapes.grass} material={shapes.blades}/>}
    {shrubs.length>0&&<Instances items={shrubs} geometry={shapes.bush} material={shapes.canopy}/>}
    {bamboo.length>0&&<Instances items={bamboo} geometry={shapes.bamboo} material={shapes.canopy}/>}
    {farBroad.length>0&&<Instances seasonal items={farBroad} geometry={shapes.farBroad} material={shapes.needles}/>}
    {broad.length>0&&<>
      <Instances seasonal items={broad} shadow depth={shapes.depth} geometry={shapes.broad} material={shapes.canopy}/>
      <Instances items={broad} shadow geometry={shapes.bole} bark material={shapes.bark}/>
    </>}
    {flowers.length > 0 && <Instances items={flowers} geometry={shapes.flower} material={shapes.petals} />}
    {distant.length>0&&<Instances seasonal={reduced} items={distant} geometry={shapes.skyline} material={shapes.needles}/> }
    {pines.length > 0 && <>
      <Instances seasonal={reduced} items={pines} shadow={!reduced} depth={shapes.depth} geometry={shapes.layered??shapes.pine} material={shapes.canopy??shapes.needles} />
      <Instances items={pines} shadow={!reduced} geometry={shapes.trunk} bark material={shapes.bark} />
    </>}
    {rocks.length > 0 && <Instances items={rocks} geometry={shapes.stone} material={shapes.matte} />}
  </>;
}
