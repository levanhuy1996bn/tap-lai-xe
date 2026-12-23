import React,{useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Color,Object3D} from 'three';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {WalkerModel} from './dat-people.jsx';
import {RoadTrafficBody} from './dat-vehicles.jsx';
import {DAT_CARS} from './dat-vehicle-types.js';
import {campus,containers,silos} from './game/mill-map.js';
import {clocked} from './game/factory.js';

const blue='#164562',teal='#148684',cream='#ece8da',gold='#eea42f',glass='#456a7d',steel='#a4b6bf';
// Ground bounce and a soft footing on tall walls, evaluated per vertex.
// No extra depth pass, no screen-space history and no shading on road paint.
function yardLight(shader){
 shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
  #include <color_vertex>
  #ifdef USE_INSTANCING_COLOR
   float height=length(instanceMatrix[1].xyz);
   float base=instanceMatrix[3].y-.5*height;
   float wall=(1.-smoothstep(.2,1.,base))*smoothstep(2.,6.,height)*(1.-abs(normal.y));
   vColor.rgb*=mix(vec3(1.),mix(vec3(.71,.73,.76),vec3(1.03,1.02,1.),position.y+.5),wall);
  #endif
 `);
}
function Copies({rows,shape}){
 const ref=useRef();
 useLayoutEffect(()=>{
  const obj=new Object3D(),mesh=ref.current;
  rows.forEach(([color,x,y,z,w,h,d],i)=>{
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();
   mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new Color(color));
  });
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere();
 },[rows]);
 if(!rows.length)return null;
 return <instancedMesh ref={ref} args={[undefined,undefined,rows.length]} receiveShadow>
 {shape==='tube'?<cylinderGeometry args={[1,1,1,16]}/>:shape==='cone'?<coneGeometry args={[1,1,12]}/>:<boxGeometry/>}
 <meshStandardMaterial roughness={.68} onBeforeCompile={yardLight}/>
 </instancedMesh>
}

function fabric(lo,hi,night){
 const box=[],tube=[],cone=[];
 const add=(...a)=>box.push(a);
 const inside=x=>x>=lo&&x<hi;
 const buildings=campus.filter(([x])=>inside(x));
 const light=night?'#ffda87':glass;
 add('#94a2a4',(lo+hi)/2,.005,531,hi-lo,.02,210);
 for(const [x,z,w,d,name,h,s] of buildings){
  const front=z+s*d/2,office=h===42;
  const trim=name.includes('CÁCH LY')?'#bf5132':h>15?blue:teal;
  add(office?glass:cream,x,h/2,z,w,h,d);
  add(trim,x,h,z,w+1,.85,d+1);
  add(trim,x,1,z,w+.12,2,d+.12);
  if(office){
   for(let y=4;y<42;y+=3.6){
    add(cream,x,y,z,w+.6,.53,d+.6);
    for(let a=-17;a<18;a+=4)if((a+y)%3<1)add(light,x+a,y+1.6,front+.06,3,2,.16);
   }
   for(const a of [-1,1]){
    add(blue,x+a*18,22,z,5,44,d+1);
    add(gold,x+a*15,21,front+.32,.35,42,.4);
   }
   add(blue,x,39,front+.4,27,4,.6);
   add(blue,x,24,z,10,48,11);
   add(blue,x,39,z,43,4,27);
   add(cream,x,4,front+2,16,.6,5);
  }else{
   for(let a=-w/2+1;a<w/2;a+=3){
    add(steel,x+a,h/2,z,.2,h,d+.25);
    add(steel,x+a,h+.5,z,.18,.21,d);
   }
   add(light,x,h*.7,z,w+.35,h*.1,d+.35);
   for(const a of w>30?[-8,8]:[0]){
    if(w>30&&(z===504||z===574)){
     for(const dx of [-3.6,3.6])add(gold,x+a+dx,.055,front+s*6,.15,.03,11);
     add(gold,x+a,.055,front+s*1.2,7.2,.03,.15);
    }
    const dh=Math.min(h*.55,5);
    add(blue,x+a,dh/2,front+s*.22,6,dh,.22);
    for(let y=.4;y<dh;y+=.46)add(glass,x+a,y,front+s*.36,5.6,.33,.12);
    add(gold,x+a,dh+.2,front+s*.9,7,.26,2.2);
    for(const side of [-3,3])add(gold,x+a+side,.65,front+s*.5,.24,1.3,.25);
   }
   for(let a=-6;a<=6;a+=6)add(steel,x+a,h+1,z,3,1.5,4);
  }
 }
 for(const [x,z] of silos)if(inside(x)){
  tube.push([steel,x,14,z,4,28,4]);cone.push([blue,x,30,z,4.2,4,4.2]);
  for(let y=2;y<29;y+=4)tube.push([y===26?teal:cream,x,y,z,4.08,.28,4.08]);
 }
 for(const [i,[x,z]] of containers.entries())if(inside(x)){
  for(let j=0;j<1+i%3;j++){
   add([blue,'#b65134',teal,gold][(i+j)%4],x,1.5+j*3,z,14,2.96,5);
   for(let a=-6;a<=6;a++)add('#435e67',x+a,1.5+j*3,z,.1,2.8,5.1);
  }
 }
 for(let x=1624;x<1940;x+=8)if(inside(x)){
  for(const z of [430,631]){
   add('#496544',x,.45,z,8,.9,3);
   tube.push(['#705743',x,2,z,.33,4,.33]);cone.push(['#307556',x,5,z,2.6,7,2.6]);
  }
  if(x>1718&&x<1900){
   add(cream,x,.046,540,3,.016,.14);
   if(x%32===0){
    add(cream,x,.08,543,3,.025,.32);
    for(let i=0;i<5;i++){
     add(cream,x+1.5-i*.28,.08,543+i*.23,.38,.025,.32);
     add(cream,x+1.5-i*.28,.08,543-i*.23,.38,.025,.32);
    }
   }
  }
 }
 if(inside(1650)){
  add('#c8c3ae',1651,.034,510,65,.03,12);
  add(teal,1657,.042,573,76,.02,3);
  add(teal,1653,.042,598,68,.02,3);
  for(let x=1630;x<1695;x+=3)add(cream,x,.05,563,.13,.02,6);
  for(let i=0;i<9;i++){
   const x=1631+i*1.3;
   add(blue,x,.63,563,.65,.6,1.9);
   for(const z of [562.3,563.7])add('#243440',x,.32,z,.4,.6,.62);
  }
  for(const z of [581,591])add(blue,1620,2.8,z,.65,5.6,.65);
  add(blue,1620,5.6,586,1,1.5,11);
  for(const x of [1642,1654])add(blue,x,1.8,594,.2,3.6,.2);
  add(teal,1648,3.6,594,14,.3,4);
  for(let i=0;i<9;i++)add(cream,1665,.071,578+i*2,4,.025,.65);
 }
 if(inside(1780)){
  add(blue,1795,27,446,53,1.8,2);
  add(steel,1781,24,474,2,2,56);
  add(steel,1781,21,497,2,7,2);
  add(gold,1803,16,504,11,2,3);
  for(const z of [457,482])add(blue,1781,12,z,.6,24,.6);
  for(let j=0;j<3;j++)add(j===1?gold:steel,1840,9+j,446,54,.5,.6);
  for(const x of [1833,1847])tube.push([teal,x,6.65,446,5,.55,5]);
 }
 return {box,tube,cone,buildings};
}
function Sector({lo,hi,night,near}){
 const data=useMemo(()=>fabric(lo,hi,night),[lo,hi,night]);
 return <group>
 {['box','tube','cone'].map(shape=>data[shape].length>0&&<Copies key={shape} shape={shape} rows={data[shape]}/>)}
 {data.buildings.map(([x,z,w,d,name,h,s])=>(near||h===42)&&<Sign key={name} position={[x,h===42?39:h*.87,z+s*(d/2+.85)]} text={name} rotation={s<0?Math.PI:0} width={h===42?26:Math.min(18,w*.76)} height={Math.min(3.6,h*.2)} color={blue} ink="white" post={false}/>)}
 </group>
}
function Crew({shift,reducedMotion}){
 const bus=useRef(),wheels=useRef([]),workers=useRef([]);
 const gait=useMemo(()=>({distance:0,moving:false}),[]);
 useFrame(({clock})=>{
  const t=reducedMotion?0:clock.elapsedTime%64;
  bus.current.position.x=1648+34*(1-Math.cos(Math.max(0,t-16)*Math.PI/24))/2;
  gait.distance=Math.min(16,t,64-t)*1.25;gait.moving=(t<16||t>48)&&!reducedMotion;
  workers.current.forEach((v,i)=>{if(v){v.position.x=1644+i*1.55+gait.distance;v.rotation.y=t>48?-Math.PI/2:Math.PI/2}});
 });
 return <>
 <group ref={bus} position={[1648,.05,590]} rotation-y={-Math.PI/2}><RoadTrafficBody vehicle={DAT_CARS.find(v=>v.id==='dat-bus')} wheelRefs={wheels}/></group>
 {[0,1,2,3].map(i=><group key={i} ref={v=>workers.current[i]=v} position={[1644+i*1.55,0,598]} rotation-y={Math.PI/2}>
 <WalkerModel index={i+shift*4} color={shift?'#db7624':teal} state={()=>gait}/></group>)}
 </>
}
export default function Park({session,batch,night,reducedMotion}){
 const [cell,set]=useState(0),fan=useRef();
 useFrame((_,dt)=>{
  const p=session.current.onFoot??session.current;
  const next=Math.floor((p.x-1618)/50);
  if(next!==cell)set(next);
  if(fan.current&&!reducedMotion&&batch?.run!=null&&clocked(batch,Date.now())<batch.duration&&
   !(batch.fast&&!batch.serviced&&clocked(batch,Date.now())>=batch.duration/2))fan.current.rotation.z+=dt*6;
 });
 const x=1643+cell*50;
 return <>
 {[[1618,1700],[1700,1810],[1810,1940]].map(([lo,hi])=>x>=lo-230&&x<=hi+230&&<Sector key={lo} lo={lo} hi={hi} night={night} near={x>=lo-100&&x<=hi+100}/>)}
 {x<1780&&<>
 <Sign text="ĐỒNG NAM GROUP" position={[1630.3,39,473]} width={25} height={3.6} rotation={-Math.PI/2} color={blue} ink="white" post={false}/>
 <Sign text="CỔNG NHÂN VIÊN" position={[1619.4,5.6,586]} rotation={-Math.PI/2} width={10} height={1.4} post={false}/>
 <Sign text="XE CA  •  ĐỒNG NAM" position={[1648,3.2,591.9]} width={10} height={.85} rotation={Math.PI} post={false}/>
 {batch&&batch.step<6&&<Crew shift={batch.shift} reducedMotion={reducedMotion}/>}
 </>}
 {x>1730&&<>
 <Sign text="←  VÒNG XE TẢI" position={[1905,2,531]} width={7} height={1.2} rotation={-Math.PI/2}/>
 <Sign text="CỨU HỘ  →" position={[1922,2,534]} width={6} height={1.2} rotation={-Math.PI/2}/>
 </>}
 <group position={[1781,9,521]} ref={fan}>
 {[0,1,2].map(i=><group key={i} rotation-z={i*Math.PI*2/3}><Box position={[0,1.35,0]} size={[.74,2.7,.2]} color={gold}/></group>)}
 </group>
 </>
}
