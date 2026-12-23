import React,{useMemo} from 'react';
import {staticModel} from './static-model.js';
import {Sign} from './yard.jsx';

function inside(coach){
  const {box,finish}=staticModel();
  const ink='#173442',cream='#dfded0',gold='#f3b553';
  box(ink,0,.6,0,2.86,.12,9);
  box(cream,0,3.15,0,2.86,.13,9);
  for(const side of [-1,1]){
    const x=side*1.39;
    box(cream,x,1,0,.12,.8,9);
    box(cream,x,2.91,0,.12,.46,9);
    box(ink,x,1.42,0,.16,.08,9);
    for(let n=-4.2;n<4.3;n+=coach===1?1.4:2.1)box(cream,x,2.05,n,.15,1.4,.12);
    box(gold,side*.5,3.04,0,.16,.04,8.8);
    if(coach)box(cream,side*.92,1.88,4.42,1,2.6,.1);
    if(!coach)continue;
    box('#a37850',side*.93,2.78,0,.76,.08,8.7);
    for(let i=0;i<(coach===1?6:4);i++){
      const z=coach===1?-3.5+1.4*i:-3+2*i;
      const px=side*.9;
      box(ink,px,.87,z,.56,.45,.48);
      box(coach===1?'#227d83':'#306791',px,1.13,z,.82,.18,coach===1?.8:1.88);
      if(coach===1){
        box('#227d83',px,1.6,z-.42,.82,1.04,.16);
        box('#e1f2ed',px,2,z-.31,.56,.27,.09);
        box(ink,side*.46,1.33,z,.08,.13,.69);
      }else{
        box('#fff7df',px,1.28,z+.7,.66,.13,.36);
        box('#ac512f',px,1.25,z-.43,.85,.1,1);
      }
    }
  }
  if(!coach){
    box(ink,0,1.2,1.6,2.75,1,.78);
    box(cream,0,1.08,4.4,2.8,.95,.14);
    for(let i=0;i<4;i++)box(i===1?'#eea735':'#51c6ac',i*.4-.6,1.73,1.45,.29,.04,.22);
    for(const x of [-1.28,1.28])box(ink,x,2,4.4,.19,2.2,.13);
  }
  return finish();
}
export default function TrainInterior({coach,stored,seat}){
  const geo=useMemo(()=>inside(coach),[coach]);
  return <>
    <mesh geometry={geo}><meshStandardMaterial vertexColors/></mesh>
    {stored&&<mesh position={[.9,2.94,2]}><boxGeometry args={[.52,.26,.72]}/><meshStandardMaterial color="#bf5529"/></mesh>}
    {coach>0&&<Sign text={coach===1?'01 · GHẾ NGỒI':'02 · GIƯỜNG NẰM'} position={[0,2.83,4.3]} rotation={Math.PI} width={1.7} height={.34} post={false} color="#134535" ink="#ffffff"/>}
    {seat>0&&<Sign text={String(seat)} position={[seat%2?.88:-.88,2.42,coach===1?-3.5+1.4*Math.floor((seat-1)/2):-3+2*Math.floor((seat-1)/2)]} rotation={Math.PI} width={.42} height={.29} post={false} color="#965612" ink="white"/>}
  </>;
}
