import React,{useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame} from '@react-three/fiber';
import {Box3} from 'three';
import {WalkerModel} from '../../src/dat-people.jsx';
import {portraits,builds} from '../../src/game/avatar-expression.js';

const poses=builds.flatMap((_,build)=>portraits.flatMap((portrait,cut)=>
  [0,2].map(accessory=>({...portrait,build,cut,accessory}))));
const seated={ride:{id:'taxi',height:0,inside:true,seat:'taxi'}};
function Check(){
  const group=useRef(),frame=useRef(0);
  useFrame(()=>{
    if(++frame.current!==15)return;
    group.current.updateWorldMatrix(true,true);
    window.matrixResult=group.current.children.map((item,i)=>{
      const pelvis=item.children[0].children[0].children[0];
      return {...poses[i],top:new Box3().setFromObject(item).max.y,
        bottom:new Box3().setFromObject(pelvis).min.y};
    });
  });
  return <group ref={group}>{poses.map((look,i)=><group key={i} position={[i%8-4,0,-Math.floor(i/8)]}>
    <WalkerModel look={look} index={i%4} color="#287c75" state={()=>seated}/>
  </group>)}</group>;
}
createRoot(document.getElementById('root')).render(<Canvas><Check/></Canvas>);
