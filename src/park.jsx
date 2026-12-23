import {useFrame} from '@react-three/fiber';
import React from 'react';
import * as T from 'three';
import {sway} from './tree-wind.js';
import {staticModel} from './static-model.js';
import {tiles} from './game/neighborhood.js';
import {trees,benches,lights} from './game/parks.js';

// Bake the static pieces once per design. All parks share their vertex colours and buffers.
const cache=new Map();
function westGarden({box,disk,bush,add},kind){
  const white='#fff6df',wood='#ad6334',iron='#31545a';
  if(kind==='pond'){
    box('#51997e',-6,.056,0,8.6,.05,6.2);
    box('#46b7bb',-6,.086,0,8.3,.02,5.9);
    for(let i=-10;i<=10;i++)box(i%2?wood:'#c38352',-6+i*.41,.114,0,.39,.07,1.65);
    for(const s of [-1,1]){
      box(wood,-6,.87,s*.81,8.5,.09,.09);
      for(let i=-4;i<=4;i++)box(wood,-6+i,.47,s*.81,.08,.84,.08);
      for(let i=0;i<8;i++){
        const x=-9.4+i*.94,z=s*(1.6+.74*Math.sin(i*4+s)**2);
        disk('#459563',x,.109,z,.29,.018);
        if(i%3===0)bush('#ffb3ce',x,.19,z,.136,.1);
        else box('#a3e6df',x,.11,z-s*.42,.52,.01,.044);
      }
    }
    return;
  }
  const net=kind==='badminton';
  for(let i=0;i<8;i++)box(net?'#328286':i%2?'#619c4c':'#559544',-9.5+i,.064,0,1,.05,5.8);
  for(const s of [-1,1]){
    box(white,-6,.098,s*2.69,7.67,.012,.065);
    box(white,-6+s*3.8,.098,0,.065,.012,5.4);
    if(net){
      disk(iron,-6,.82,s*2.65,.05,1.55);
      box(white,-6+s*1.22,.097,0,.06,.01,5.4);
      box(white,-6+s*2.52,.097,0,2.55,.01,.06);
    }else{
      const x=-6+s*3.8;
      box(white,x,1.48,0,.09,.09,2.37);
      for(const end of [-1,1])box(white,x,.78,end*1.14,.09,1.42,.09);
      for(let j=-5;j<=5;j++)box('#c3dfcc',x+s*.25,.77,j*.207,.019,1.38,.019,0,s*.32);
      for(let j=0;j<7;j++)box('#c3dfcc',x+s*(.46-j*.068),.13+j*.21,0,.019,.019,2.21);
    }
  }
  if(net){
    for(let j=-17;j<=17;j++)box(iron,-6,1.19,j*.15,.014,.72,.014);
    for(let j=0;j<6;j++)box(j===5?white:iron,-6,.84+j*.15,0,.025,j===5 ? .071:.018,5.35);
  }else{
    box(white,-6,.098,0,.064,.012,5.4);
    add(new T.TorusGeometry(.93,.034,4,30),white,-6,.099,0,1,1,1,Math.PI/2);
  }
}

function Roundabout(){
  const ref=React.useRef();
  const geometry=React.useMemo(()=>{
    const {disk,box,finish}=staticModel();
    disk('#146f87',0,.21,0,1.24,.2);
    disk('#ffc04b',0,.33,0,1.18,.065);
    disk('#b5402f',0,.76,0,.085,.93);
    for(const s of [-1,1]){
      for(const x of [-.46,.46])disk('#187688',x,.67,s*.73,.037,.68);
      box('#de513b',0,1,s*.73,1.03,.09,.09);
      box('#369c91',s*.83,.49,0,.37,.26,.86);
    }
    return finish();
  },[]);
  useFrame((_,dt)=>{if(ref.current)ref.current.rotation.y+=dt*.48});
  return <mesh ref={ref} position={[9,0,2]} geometry={geometry}><meshStandardMaterial vertexColors/></mesh>;
}

function garden({court,feature='fountain'}){
  const key=feature+court;
  if(cache.has(key))return cache.get(key);
  const {box,disk,bush,treeCrown,add,finish}=staticModel(true);
  const cream='#ffedc6',iron='#214c53',wood='#b96c37',yellow='#ffb92e',red='#e24a32';
  box('#85b954',0,-.14,0,26,.3,20);
  box('#e2be92',0,.025,0,2.5,.04,20);
  box('#ebd2a9',-6,.029,0,13,.04,2.1);
  for(const x of [-1.25,1.25])box(cream,x,.048,0,.09,.024,20);
  disk(iron,-1.8,.42,6,.27,.83);
  disk('#369c91',-1.8,.86,6,.3,.1);
  disk(iron,-1.8,.915,6,.18,.02);
  if(feature!=='fountain')westGarden({box,disk,bush,add},feature);
  else{
  disk('#e5c49b',-6,.044,0,4.2,.025);
  for(const z of [-8.7,8.7])box('#e6c49c',0,.024,z,26,.04,1.4);
  disk('#698989',-6,.28,0,1.86,.51);
  disk(cream,-6,.54,0,1.96,.14);
  disk('#31cacc',-6,.62,0,1.69,.04);
  disk('#f5dbad',-6,1,0,.22,.8);
  disk(cream,-6,1.4,0,.86,.15);
  disk('#67e3eb',-6,1.49,0,.78,.04);
  bush('#adf7ff',-6,1.86,0,.18,.62);
  for(let i=0;i<10;i++){
    const t=i*Math.PI/5;
    disk('#8ae1ec',-6+.81*Math.cos(t),1,.81*Math.sin(t),.04,.8);
  }
  }
  trees.forEach(([x,z],i)=>{
    const h=3.7+i%3*.7;
    for(let j=0;j<9;j++){
      const t=j*2*Math.PI/9;
      const px=x+Math.cos(t)*1.04,pz=z+Math.sin(t)*1.04;
      bush('#44823a',px,.18,pz,.26,.22);
      bush(['#ff95ac','#ffd963','#fef5cf'][(i+j)%3],px,.39,pz,.105);
    }
    disk('#6d9e43',x-.32,.027,z-.13,1.85,.012);
    disk('#578939',x,.05,z,1.33,.06);
    disk('#805432',x,h/2,z,.21,h);
    treeCrown(i%3?'#286444':'#ad546b',x,h,z,2.15,1.95);
    treeCrown(i%3?'#499444':'#ed8594',x+.61,h+.71,z+.25,1.8);
    treeCrown(i%3?'#78b746':'#ffa9b7',x-.61,h+1.45,z,1.5,1.24);
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4;
      const u=x+.97*Math.cos(a),v=z+.97*Math.sin(a);
      bush('#498043',u,.32,v,.52,.43);
      bush(k%2?yellow:'#fff7de',u,.69,v,.135);
    }
  });
  for(const [x,z] of benches){
    for(const side of [-1,1])box(iron,x+side*.83,.26,z,.13,.5,.53);
    for(let i=-1;i<=1;i++)box(wood,x,.5,z+i*.19,2.28,.095,.16);
    for(const y of [.73,.95])box(wood,x,y,z+.26*Math.sign(z),2.28,.17,.09);
  }
  for(const [x,z] of lights){
    disk(iron,x,1.56,z,.085,3.12);
    disk(iron,x,.28,z,.16,.53);
    disk(iron,x,3.1,z,.25,.11);
  }
  if(court){
    box('#207d87',5.6,.05,0,9,.08,10);
    box('#ce6947',7,.099,0,4.6,.014,3.8);
    for(const z of [-4.7,4.7,-1.9,1.9])box(cream,Math.abs(z)>2?5.6:7,.113,z,Math.abs(z)>2?8:4.6,.012,.09);
    for(const x of [1.6,9.6])box(cream,x,.11,0,.09,.01,9.45);
    add(new T.TorusGeometry(1.89,.048,4,40),cream,4.7,.115,0,1,1,1,Math.PI/2);
    box(cream,4.7,.116,0,.09,.01,3.8);
    box(iron,9,1.8,0,.22,3.6,.22);
    box(iron,8.5,3.38,0,1,.13,.16);
    box(cream,8,3.46,0,.09,1.15,1.86);
    box(red,7.94,3.34,0,.04,.54,.68);
    box(cream,7.91,3.34,0,.04,.44,.58);
    add(new T.TorusGeometry(.26,.038,6,20),red,7.66,3.08,0,1,1,1,Math.PI/2);
    for(let i=0;i<8;i++)disk(cream,7.66+.22*Math.cos(i*.785),2.9,.22*Math.sin(i*.785),.014,.33);
  }else{
    for(let i=0;i<8;i++)box(tiles[i%4][0],1.64+.68*(i%2),.094,(Math.floor(i/2)-1.5)*.61,.62,.032,.55);
    box('#efaa5a',5.6,.044,0,9,.066,8);
    disk('#48b9ae',5.5,.088,2,2.5,.034);
    for(const side of [-1,1]){
      for(const end of [-1,1])box(iron,5.5+side*2,1.41,2+end*.43,.14,2.82,.14,-end*.31);
      box(yellow,5.5+side*.86,.65,2,1,.13,.46);
      for(const k of [-1,1])box(iron,5.5+side*.86+k*.42,1.67,2,.032,2,.032);
      for(const dx of [-.63,.63])box('#167e94',6.5+dx,1.36,-2+side*.65,.13,2.6,.13);
      box(yellow,4.3,1.06,-2+side*.61,3.55,.29,.14,0,.48);
    }
    box(red,4.3,.93,-2,3.59,.14,1.19,0,.48);
    box('#198aa4',6.5,1.72,-2,1.54,.14,1.5);
    for(let k=0;k<6;k++)box(yellow,7.1+k*.17,1.55-k*.25,-2,.28,.12,1.12);
    add(new T.ConeGeometry(1.56,.94,6),red,6.5,3.12,-2,1,1,1);
    bush(yellow,6.5,3.65,-2,.14);
  }
  const geo=finish();
  cache.set(key,geo);
  return geo;
}

export default function Park({park,route,evening}){
  return <group position={[park.x,route.heightAt(park.x,park.z),park.z]} rotation-y={-park.angle}>
    <mesh geometry={garden(park)} receiveShadow><meshStandardMaterial vertexColors onBeforeCompile={sway}/></mesh>
    {!park.court&&<Roundabout/>}
    {lights.map(([x,z])=><mesh key={x+':'+z} position={[x,3.4,z]}>
      <sphereGeometry args={[.305,8,6]}/><meshStandardMaterial color="#ffefce" emissive="#ffca64" emissiveIntensity={evening?1.7:0}/>
    </mesh>)}
  </group>;
}
