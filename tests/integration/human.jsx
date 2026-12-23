import React,{useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame} from '@react-three/fiber';
import {humanRig} from '../../src/human-rig.js';
import {WalkerModel} from '../../src/dat-people.jsx';
import {SeatedDriver} from '../../src/vehicle-detail.jsx';

const modes=['Người chơi','Tài xế','Khách bộ hành','Gập vai','Khuỷu và tay','Ngồi xuống'];
const vehicle={eye:[0,1.28,0]},session={current:{}};
const look={skin:1,hair:1,pants:0,accessory:3,top:1};
function Study({mode,close}){
  const rig=useMemo(humanRig,[]);
  const actor=useMemo(()=>({moving:true,distance:0}),[]);
  useEffect(()=>()=>rig.dispose(),[rig]);
  useFrame(({clock,camera})=>{
    const t=clock.elapsedTime;
    const f=(1-Math.cos(t*2.2))*.5;
    actor.distance=t*1.15;
    const sit=mode===5?f:0;
    if(mode>=3)rig.pose({sit,lift:mode===3?f:0,bend:mode===4?f:0,grip:f});
    const y=mode===1?1.1:close?1.51-.435*sit:.89;
    const d=close?.91:mode===1?1.67:3.1;
    const a=.68+.52*Math.sin(t*.95);
    camera.position.set(Math.sin(a)*d,y+.09,-Math.cos(a)*d+(mode===5?.18:0));
    camera.lookAt(0,y,mode===5?.18:0);
    window.studyFrame={mode,f};
  });
  return <>
    <hemisphereLight intensity={2.1} groundColor="#a5abb5"/>
    <directionalLight position={[3,5,-4]} intensity={2.35} castShadow/>
    <mesh rotation-x={-Math.PI/2} receiveShadow><planeGeometry args={[24,24]}/><meshStandardMaterial color="#bccace"/></mesh>
    {mode===1?<SeatedDriver vehicle={vehicle} session={session}/>:mode<3?
      <WalkerModel index={2} color="#287888" look={mode===0?look:null} state={()=>actor}/>:<primitive object={rig.mesh}/>}
    {mode===5&&<mesh position={[0,.336,.499]}><boxGeometry args={[.47,.08,.45]}/><meshStandardMaterial color="#81533c"/></mesh>}
  </>;
}
function Lab(){
  const [mode,set]=useState(0),[close,zoom]=useState(false);
  return <><Canvas shadows camera={{fov:38}}><Study mode={mode} close={close}/></Canvas>
    <nav>{modes.map((label,i)=><button key={label} aria-pressed={mode===i} onClick={()=>set(i)}>{label}</button>)}
    <button onClick={()=>zoom(!close)}>{close?'Toàn thân':'Cận cảnh'}</button></nav></>;
}
createRoot(document.getElementById('root')).render(<Lab/>);
