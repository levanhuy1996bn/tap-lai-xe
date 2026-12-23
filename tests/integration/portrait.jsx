import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame} from '@react-three/fiber';
import {WalkerModel,SavedWalker} from '../../src/dat-people.jsx';
import Neighbors from '../../src/neighbors.jsx';
import {Visit} from '../../src/interior.jsx';
import {portraits} from '../../src/game/avatar-expression.js';
import {outfits} from '../../src/game/outfits.js';
import {readLook,readOutfit} from '../../src/game/appearance.js';

const crowd={current:{datClock:0,neighbors:[-1,1].map((s,i)=>({
  pose:{x:s*.62,z:0,angle:-Math.PI/2},job:{role:'chat'},style:6+i,ground:0,distance:0
}))}};
function Scene({chat}){
  useFrame(({clock,camera})=>{
    const t=clock.elapsedTime;
    crowd.current.datClock=t;
    for(const n of crowd.current.neighbors){
      n.gaze={angle:Math.atan2(-.7,-n.pose.x),until:t%6<3.6?t+1:0};
    }
    camera.position.set(0,chat?1.5:1,-(chat?2.1:3.6));
    camera.lookAt(0,chat?1.38:.89,0);
  });
  return <>
    <hemisphereLight intensity={2} groundColor="#a6abb3"/>
    <directionalLight position={[3,5,-4]} intensity={2.4}/>
    {chat?<Neighbors session={crowd}/>:portraits.map((look,i)=>
      <group key={i} position={[1.44-i*.96,0,0]}>
        <WalkerModel look={look} index={i} color={outfits[i][1]} state={()=>null}/>
      </group>)}
    {chat&&<group position={[0,0,-.7]} rotation-y={Math.PI}><SavedWalker state={()=>null}/></group>}
  </>;
}
function Portrait(){
  const [mode,set]=useState(0);
  if(mode===2)return <Visit site="wardrobe" look={readLook()} outfit={readOutfit()} close={()=>set(1)}
    apply={(look,shirt)=>{
      localStorage.setItem('vdo:look',JSON.stringify(look));
      localStorage.setItem('vdo:outfit',String(shirt));
    }}/>;
  return <><Canvas camera={{fov:34}}><Scene chat={mode===1}/></Canvas>
    <nav>{['Bốn diện mạo','Trò chuyện','Tủ đồ'].map((label,i)=><button key={i} onClick={()=>set(i)}>{label}</button>)}</nav></>;
}
createRoot(document.getElementById('root')).render(<Portrait/>);
