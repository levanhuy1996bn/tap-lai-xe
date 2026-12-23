import React,{useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {WalkerModel} from './dat-people.jsx';
import {people,outings} from './game/household.js';

function Scene({photo,ready}){
  const group=[{color:'#245776',id:9},...photo.guests.map(i=>people[i])];
  const inside=[0,1,3,4].includes(photo.kind);
  useFrame(({gl,scene,camera})=>{
    camera.lookAt(0,1.19,0);
    gl.render(scene,camera);
    ready(gl.domElement.toDataURL('image/jpeg',.92));
  },1);
  return <>
    <color attach="background" args={[inside?'#ffdfb6':'#bde6f4']}/>
    <hemisphereLight intensity={2.2}/><directionalLight position={[1,5,4]} intensity={2}/>
    <mesh position={[0,-.05,0]}><boxGeometry args={[24,.1,20]}/><meshStandardMaterial color={inside?'#ddab77':'#719f73'}/></mesh>
    {inside?<>{Array.from({length:15},(_,i)=><mesh key={i} position={[(i-7)*.42,2.38-.45*Math.cos((i-7)*.4),-.95]}>
      <sphereGeometry args={[.085,12,10]}/><meshBasicMaterial color={['#fc8960','#08898a','#eab32f'][i%3]}/>
    </mesh>)}</>:[-1,1].map(x=><group key={x} position={[x*2.1,0,-1.7]}>
      <mesh position-y={.85}><cylinderGeometry args={[.08,.12,1.7]}/><meshStandardMaterial color="#81582c"/></mesh>
      <mesh position-y={2}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color="#408d69"/></mesh>
    </group>)}
    {group.map((r,j)=><group key={r.id} position={[(j-(group.length-1)/2)*.8,0,0]} rotation-y={Math.PI}>
      <WalkerModel index={r.id+40} color={r.color} state={()=>null}/>
    </group>)}
    {photo.kind===3&&<group position={[0,.63,.73]}>
      <mesh><cylinderGeometry args={[.49,.49,.09,32]}/><meshStandardMaterial color="#85492e"/></mesh>
      <mesh position-y={-.32}><cylinderGeometry args={[.09,.14,.62]}/><meshStandardMaterial color="#774329"/></mesh>
      <mesh position-y={.14}><cylinderGeometry args={[.28,.29,.2,32]}/><meshStandardMaterial color="#fff0df"/></mesh>
      {[-1,0,1].map(i=><mesh key={i} position={[i*.13,.28,0]}><cylinderGeometry args={[.024,.024,.12]}/><meshStandardMaterial color="#e45e50"/></mesh>)}
    </group>}
  </>;
}
export default function Portrait({photo}){
  const [src,save]=useState(null);
  return <div style={{width:'100%',aspectRatio:'1.65',overflow:'hidden',borderRadius:10}}>
    {src?<img style={{width:'100%',height:'100%'}} src={src} alt={'Ảnh chung · '+outings[photo.kind]}/>:
      <Canvas frameloop="demand" camera={{position:[0,1.6,3.6],fov:38}} dpr={2}><Scene photo={photo} ready={save}/></Canvas>}
  </div>;
}
