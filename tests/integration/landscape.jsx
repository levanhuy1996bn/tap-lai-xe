import React,{useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame} from '@react-three/fiber';
import {SeasonGrove} from '../../src/season-grove.jsx';
import {LivingWater} from '../../src/living-water.jsx';
import {lakeBank} from '../../src/sen-ground.js';
import {swell,airAt} from '../../src/game/landscape.js';

const scenes=['Hồ Sen','Ngoài khơi','Sông','Tán cây'];
const climates=['Lặng gió','Gió giật','Đổi hướng','Mưa'];
const seasons=['Xuân','Hạ','Thu','Đông'];
function World({scene,weather,season,still}){
  const bank=useMemo(lakeBank,[]);
  const buoy=React.useRef();
  const p=useMemo(()=>({speed:[.12,6,6,4][weather],angle:weather===2?3.36:.12,month:[3.8,6,10.7,12.7][season],rain:weather===3?1:0}),[weather,season]);
  useFrame(({clock,camera,gl})=>{
    p.time=still?0:clock.elapsedTime;
    const [x,y,z,tx,ty,tz]=[
      [-519,2,299,-511,2,310],[18,1.32,196,21,.18,214],[-330,1,438,-323,.1,474],[-519,2.45,303,-515,3.35,306]
    ][scene];
    camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);
    if(buoy.current)buoy.current.position.y=swell(20,204,p.time,airAt(p.time,0,0,p.rain,0,p));
    window.report={...gl.info.memory,draws:gl.info.render.calls,frame:gl.info.render.frame,scene,weather};
  },-1);
  return <>
    <color attach="background" args={[weather===3?'#93a3ae':'#b9def4']}/>
    <fog attach="fog" args={['#cfdeea',38,170]}/>
    <hemisphereLight intensity={1.64} groundColor="#aaa195"/>
    <directionalLight position={[6,9,-4]} intensity={weather===3?.86:2.1}/>
    {scene===1?<><LivingWater at={[20,0,210]} size={[680,660]} preview={p}/>
      <group ref={buoy} position={[20,0,204]}>
        <mesh><cylinderGeometry args={[.17,.38,.68,16]}/><meshStandardMaterial color="#ec4b24"/></mesh>
        <mesh position-y={.37}><cylinderGeometry args={[.12,.17,.18,16]}/><meshStandardMaterial color="#fff8da"/></mesh>
      </group></>:scene===2?<><LivingWater mode={3} at={[-325,-.62,510]} size={[81,200]} preview={p}/>
        {[-1,1].map(side=><mesh key={side} position={[-325+side*49,-1,510]}><boxGeometry args={[18,3,200]}/><meshStandardMaterial color="#789753"/></mesh>)}</>:<>
      <mesh position={[-480,0,326]}><boxGeometry args={[84,.12,125]}/><meshStandardMaterial color="#80a858"/></mesh>
      <mesh geometry={bank}><meshStandardMaterial vertexColors/></mesh>
      <SeasonGrove preview={p} reduced={still}/>
      <LivingWater at={[-480,.185,326]} size={[56,48]} mode={2} preview={p}/>
    </>}
  </>;
}
function Lab(){
  const [scene,set]=useState(0),[weather,change]=useState(1),[season,dress]=useState(2),[still,pause]=useState(false);
  const row=(items,index,choose)=><div>{items.map((label,i)=><button key={label} aria-pressed={index===i} onClick={()=>choose(i)}>{label}</button>)}</div>;
  return <><Canvas camera={{fov:58,near:.04,far:1000}}><World {...{scene,weather,season,still}}/></Canvas>
    <header>{scenes[scene]} · {seasons[season]} · {climates[weather]}</header>
    <nav>{row(scenes,scene,set)}{row(climates,weather,change)}{row(seasons,season,dress)}
    <button onClick={()=>pause(!still)} aria-pressed={still}>Giảm chuyển động</button></nav></>;
}
createRoot(document.getElementById('root')).render(<Lab/>);
