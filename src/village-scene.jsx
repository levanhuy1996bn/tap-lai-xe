import {Matrix4} from 'three';
import {WalkerModel} from './dat-people.jsx';
import {Cow} from './street-events.jsx';
import React,{useState,useLayoutEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {TileRoof,StreetTree} from './dat-art.jsx';
import {cottages,grove} from './game/village-map.js';
function Seedlings({field}){
 const plants=useRef();
 useLayoutEffect(()=>{
  const matrix=new Matrix4();let count=0;
  for(let row=0;row<3;row++)if(!(field.rows&(1<<row))){
   for(let x=0;x<8;x++)for(let j=0;j<32;j++){
    const h=.48+.17*Math.sin(12*x+j*71);
    matrix.makeScale(.24,h,.24).setPosition((row-1)*4+x*.42-1.47,.35+h/2,j*.51-8);
    plants.current.setMatrixAt(count++,matrix);
   }
  }
  plants.current.count=count;plants.current.instanceMatrix.needsUpdate=true;
  plants.current.computeBoundingSphere();
 },[field.rows]);
 return <instancedMesh ref={plants} args={[null,null,768]}>
  <coneGeometry args={[1,1,5]}/><meshStandardMaterial color={['#e5bd49','#ec903f','#99c564'][field.seed]}/>
 </instancedMesh>
}
function Tractor({machine:m,rows}){
 const rig=useRef();
 useFrame((_,dt)=>{
  const target=m.type===2?0:((1<<m.lane)&rows?7:-7);
  rig.current.position.z+=(target-rig.current.position.z)*(1-Math.exp(-2*dt));
 });
 return <group position={m.type===2?[1639,0,389]:[1657+m.field*14+(m.lane-1)*4,0,398]}>
 <group ref={rig} position-z={m.type===2?0:-7}>
  <Box position={[0,.83,0]} size={[1.4,.95,2.6]} color={['#b63c26','#e3ac33','#297978'][m.type]}/>
  <Box position={[0,1.8,-.48]} size={[1.32,1.1,1.36]} color="#456771"/>
  <Box position={[0,2.42,-.48]} size={[1.6,.16,1.6]} color="#efeacf"/>
  {[-1,1].map(x=>[-1,1].map(z=><mesh key={x+':'+z} rotation-z={Math.PI/2} position={[x*.82,.47,z*.91]}>
   <cylinderGeometry args={[.47,.47,.36,12]}/><meshStandardMaterial color="#332f29"/>
  </mesh>))}
  <Box position={[0,.33,1.65]} size={[m.type===1?3.45:1.65,.42,.6]} color="#735239"/>
 </group></group>
}
export default function VillageScene({route}){
 const [near,show]=useState(false);
 useFrame(({camera})=>{
  const close=Math.hypot(camera.position.x-1646,camera.position.z-385)<78;
  if(near!==close)show(close);
 });
 const [state,set]=useState(route.village.state);
 useFrame(()=>{if(state!==route.village.state)set(route.village.state)});
 return <group>
 {grove.map(([x,z],i)=><group key={i} position={[x,0,z]}><StreetTree seed={i*5} scale={1.35}/></group>)}
 {near&&<>
  <group position={[1657,0,365]}><Cow i={0}/>{state?.pens[1]&&<Cow i={2}/>}</group>
  {[1623,1630,1637].map((x,i)=><group key={x} position={[x,0,393.4]}><WalkerModel index={i} state={()=>({})} color={['#cf6c47','#378265','#955684'][i]}/></group>)}
  {state?.machine&&<Tractor machine={state.machine} rows={state.fields[state.machine.field]?.rows}/>}
 </>}
 <Box position={[1656,.02,365]} size={[11,.05,8]} color="#80a543"/>
 <Box position={[1631,.02,385]} size={[18,.06,18]} color="#c49d74"/>
 <Box position={[1659,.02,385]} size={[38,.05,3]} color="#cfb488"/>
 <Box position={[1646,.04,385]} size={[4,.06,56]} color="#438d92"/>
 <Box position={[1670,.03,358]} size={[15,.08,10]} color="#448c88"/>
 <Box position={[1646,.095,385]} size={[7,.11,2.45]} color="#ab734a"/>
 {[383.85,386.15].map(z=><group key={z}>
 <Box position={[1646,.95,z]} size={[7,.12,.14]} color="#743928"/>
 {[1643,1645,1647,1649].map(x=><Box key={x} position={[x,.49,z]} size={[.14,.98,.14]} color="#743928"/>)}</group>)}
 <Sign text="CẦU ĐI BỘ · XE TẢI QUAY ĐẦU" width={6} position={[1640,2,381]} rotation={-Math.PI/2}/>
 <Sign text="CHỢ SỚM" width={3} position={[1623,2.8,394]} rotation={Math.PI}/>
 {cottages.map(([x,z,w,d,name],i)=><group key={name} position={[x,0,z]} rotation-y={z>385?Math.PI:0}>
 <Box position={[0,1.55,0]} size={[w,3.1,d]} color={i?'#edd7a3':'#b15c3f'}/>
 <TileRoof width={w+.8} depth={d+1.2} height={3.1} color={i===2?'#426668':'#aa3e24'}/>
 {[-1,0,1].map(j=><Box key={j} position={[j*w*.31,1.45,d/2+.02]} size={[w*.19,j?1.2:2.8,.12]} color="#54352a"/>)}
 <Sign text={name} width={4} position={[0,3.1,d/2+.25]} post={false}/>
 </group>)}
 {[1623,1630,1637].map((x,i)=><group key={x} position={[x,0,395]}>
 <Box position={[0,.5,0]} size={[4,1,2]} color="#946539"/>
 <Box position={[0,2.35,0]} size={[4.5,.17,2.6]} color={['#b74f39','#52866d','#d39c34'][i]}/>
 {[-1,1].map(j=><Box key={j} position={[j*1.9,1.6,0]} size={[.1,1.5,.1]} color="#533521"/>)}
 {[0,1,2].map(j=><Box key={j} position={[j-1,1.16,0]} size={[.85,.32,1.4]} color={['#ed9d35','#749239','#e6cf81'][j]}/>)}
 </group>)}
 {[0,1].map(i=><group key={i} position={[1657+i*14,0,398]}>
 {near&&state?.fields[i]?.start&&<Seedlings field={state.fields[i]}/>}
 <Box position={[0,.035,0]} size={[13,.09,18]} color="#886a45"/>
 {[0,1,2].map(j=>{
 const f=state?.fields[i],done=f?.rows&(1<<j),grown=f?.start&&!done;
 return <Box key={j} position={[(j-1)*4,grown?.3:.09,0]} size={[3.5,grown?.6:.08,17]} color={grown?['#c3b33f','#4a823c','#86ae4d'][f.seed]:done?'#593b24':'#969757'}/>
 })}</group>)}
 </group>
}
