import React,{useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Bake the trunk, shaded foliage and sunlit upper leaves into a single draw call.
function canopy(variant){
  const shapes=[];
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
    part(crown.scale(1.1,.94,1.05).translate(x,y,z),tones[i%2]);
    part(new THREE.IcosahedronGeometry(1,0).scale(.92,.68,.93).translate(x,y+.48,z),tones[i<3?1:2]);
  }
  return mergeGeometries(shapes);
}
const groves=new Map();
export const breeze={value:0},gust={value:1};
function sway(shader){
  shader.uniforms.breeze=breeze;
  shader.uniforms.gust=gust;
  shader.vertexShader='uniform float breeze,gust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase = breeze + dot(modelMatrix[3].xz,vec2(.37,.21));
    float flex=gust*smoothstep(1.5,6.,position.y);
    transformed.x += flex*(.105*sin(phase)+.038*sin(phase*2.37));
    transformed.z += flex*.035*cos(phase*.79);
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
    const angle=Math.atan2(1.3,w/2);
    for(const side of [-1,1]){
      const steps=Math.ceil(w/.85);
      for(let i=0;i<steps;i++){
        const t=(i+.5)/steps;
        parts.push(new THREE.BoxGeometry(Math.hypot(w/2,1.3)/steps+.07,.095,d)
          .rotateZ(-side*angle).translate(side*t*w/2,1.33-t*1.3,0));
      }
    }
    const shape=new THREE.Shape();
    shape.moveTo(-w/2,0);shape.lineTo(0,1.3);shape.lineTo(w/2,0);shape.closePath();
    parts.push(new THREE.ExtrudeGeometry(shape,{depth:d-.14,bevelEnabled:false}).translate(0,0,-d/2+.07));
    return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g));
  },[width,depth]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} position={[0,height,0]} castShadow receiveShadow><meshToonMaterial color={color}/></mesh>;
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
