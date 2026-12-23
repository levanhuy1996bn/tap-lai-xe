import {coat} from './snow-cover.js';
import {markCrowns,seasonPart} from './map-season.js';
import React,{useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Bake the trunk, shaded foliage and sunlit upper leaves into a single draw call.
function canopy(variant){
  const shapes=[],crowns=[];
  let offset=0;
  const flower=variant===3;
  const tones=flower?['#993d62','#e96e92','#ffabc0']:variant===2?
    ['#24615d','#399878','#8fca65']:['#246043','#59a557','#b1d95c'];
  function part(geometry,tint){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    const colors=new Float32Array(g.attributes.position.count*3);
    const color=new THREE.Color(tint);
    // Bake cool lower facets and warm crown highlights into the shared mesh.
    const {position,normal}=g.attributes;
    const tone=new THREE.Color();
    for(let i=0;i<position.count;i++){
      const top=THREE.MathUtils.smoothstep(position.getY(i),2,5);
      const face=normal.getY(i);
      tone.copy(color);
      tone.r*=.72+.42*top+.12*face;
      tone.g*=.83+.24*top+.09*face;
      tone.b*=1.15-.26*top;
      tone.toArray(colors,i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    shapes.push(g);
    offset+=position.count;
  }
  part(new THREE.CylinderGeometry(.095,.19,3.4,7).translate(0,1.7,0),'#765040');
  for(let i=0;i<6;i++){
    const angle=i*2.4+variant;
    const x=Math.cos(angle)*.83,z=Math.sin(angle)*.78,y=2.65+i*.28;
    const crown=new THREE.IcosahedronGeometry(1,1);
    const points=crown.attributes.position;
    for(let k=0;k<points.count;k++){
      const v=new THREE.Vector3().fromBufferAttribute(points,k);
      v.multiplyScalar(1+.115*Math.sin(v.x*8+v.z*5+i)*Math.cos(v.y*7));
      points.setXYZ(k,v.x,v.y,v.z);
    }
    crown.computeVertexNormals();
    const start=offset;
    part(crown.scale(1.1,.94,1.05).translate(x,y,z),tones[i%2]);
    part(new THREE.IcosahedronGeometry(1,0).scale(.92,.68,.93).translate(x,y+.48,z),tones[i<3?1:2]);
    crowns.push(seasonPart(start,offset-start,x,y,z,i+variant*10));
  }
  const geometry=mergeGeometries(shapes);
  markCrowns(geometry,crowns);
  return geometry;
}
const groves=new Map();
import {direction,breeze,gust} from './tree-wind.js';
export {breeze,gust};
function sway(shader){
  coat(shader);
  shader.uniforms.direction=direction;
  shader.uniforms.breeze=breeze;
  shader.uniforms.gust=gust;
  shader.vertexShader='uniform float breeze,gust; uniform vec2 direction;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase = breeze + dot(modelMatrix[3].xz,vec2(.37,.21));
    float flex=gust*smoothstep(1.5,6.,position.y);
    vec2 drift=direction*flex*(.11+.063*sin(phase)+.023*sin(phase*2.37));
    transformed+=vec3(drift.x,0.,drift.y)*mat3(modelMatrix);
  `);
}
export function StreetTree({seed=0,scale=1}){
  const variant=Math.abs(Math.floor(seed))%9;
  const key=variant===3?3:variant%2?2:0;
  if(!groves.has(key))groves.set(key,canopy(key));
  return <mesh geometry={groves.get(key)} scale={scale} rotation-y={seed} castShadow receiveShadow>
    <meshToonMaterial vertexColors onBeforeCompile={sway}/>
  </mesh>;
}

export function Lamp({evening}){
  return <>
    <mesh position={[0,4.6,0]} castShadow>
      <boxGeometry args={[.48,.15,.68]}/>
      <meshStandardMaterial color="#f1e7cf" emissive={evening?'#ffcd75':'#000'}/>
    </mesh>
    {evening&&<sprite position={[0,4.52,0]} scale={[3.8,3.8,1]}>
      <spriteMaterial map={halo()} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={.54}/>
    </sprite>}
  </>;
}

let glow;
function halo(){
  if(glow)return glow;
  const c=document.createElement('canvas');
  c.width=c.height=64;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff7ce');g.addColorStop(.26,'#ffb44b66');g.addColorStop(1,'#ffb44b00');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  glow=new THREE.CanvasTexture(c);
  glow.colorSpace=THREE.SRGBColorSpace;
  return glow;
}

export function TileRoof({width,depth,height,color}){
  const geometry=useMemo(()=>{
    const w=width+.54,d=depth+.54;
    const parts=[new THREE.CylinderGeometry(.1,.1,d+.12,8).rotateX(Math.PI/2).translate(0,1.35,0)];
    // A single gable replaces overlapping coplanar strips and their shadow seams.
    const shape=new THREE.Shape();
    shape.moveTo(-w/2,-.045);
    shape.lineTo(-w/2,.085);
    shape.lineTo(0,1.385);
    shape.lineTo(w/2,.085);
    shape.lineTo(w/2,-.045);
    shape.closePath();
    parts.push(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}).translate(0,0,-d/2));
    return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g));
  },[width,depth]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} position={[0,height,0]} castShadow><meshStandardMaterial color={color} onBeforeCompile={coat} roughness={.84}/></mesh>;
}

export function Shutters({position,evening}){
  return <group position={position}>
    <mesh><boxGeometry args={[1.4,1.08,.09]}/><meshStandardMaterial color="#fff0c4"/></mesh>
    <mesh position={[0,0,.06]}><boxGeometry args={[1.21,.9,.05]}/>
      <meshStandardMaterial color="#3e6775" emissive={evening?'#ffc169':'#000'}/>
    </mesh>
    {[-.79,0,.79].map(x=><mesh key={x} position={[x,0,.09]}>
      <boxGeometry args={[x ? .25 : .055,1,.07]}/><meshStandardMaterial color="#446a60"/>
    </mesh>)}
  </group>;
}
