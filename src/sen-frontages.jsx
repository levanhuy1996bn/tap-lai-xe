import React,{useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {frontages,populateBatch} from './sen-facades.js';
import {frontageLevel,partLevel} from './game/scenery-detail.js';
import {ahead} from './game/streaming.js';

function Batch({parts,children,shadow=false}){
  const ref=useRef();
  useLayoutEffect(()=>{populateBatch(ref.current,parts)},[parts]);
  return <instancedMesh ref={ref} args={[null,null,parts.length]} receiveShadow castShadow={shadow}>
    <boxGeometry/>{children}
  </instancedMesh>;
}

function Details({parts,session,low}){
  const ref=useRef(),elapsed=useRef(1);
  const buckets=useMemo(()=>{
    const cells=new Map();
    for(const part of parts){
      const key=Math.floor(part.x/16);
      if(!cells.has(key))cells.set(key,{x:key*16+8,z:250,level:-1,mid:[],near:[]});
      cells.get(key)[partLevel(part)===2?'near':'mid'].push(part);
    }
    return [...cells.values()];
  },[parts]);
  useFrame(({camera},dt)=>{
    if((elapsed.current+=dt)<.14)return;
    elapsed.current=0;
    const car=session.current,lead=ahead(car.onFoot??car);
    let changed=false;
    for(const b of buckets){
      const next=frontageLevel(b.x,b.z,camera.position,lead,low,b.level);
      if(next!==b.level){b.level=next;changed=true}
    }
    if(!changed)return;
    const visible=[];
    for(const b of buckets){
      if(b.level>=1)visible.push(...b.mid);
      if(b.level===2)visible.push(...b.near);
    }
    ref.current.count=visible.length;
    if(visible.length)populateBatch(ref.current,visible);
  });
  return <instancedMesh ref={ref} args={[null,null,parts.length]} count={0} receiveShadow>
    <boxGeometry/><meshStandardMaterial roughness={.78}/>
  </instancedMesh>;
}

export function SenFrontages({evening,session,low}){
  const {base,details,panes,lit}=useMemo(()=>{
    const {solid,panes,lit}=frontages();
    return {base:solid.filter(p=>!partLevel(p)),details:solid.filter(partLevel),panes,lit};
  },[]);
  const windows=useRef();
  useFrame((_,dt)=>{
    const m=windows.current;
    m.emissiveIntensity+=((evening?.44:0)-m.emissiveIntensity)*(1-Math.exp(-dt*2));
  });
  return <>
    <Batch parts={base} shadow={!low}><meshStandardMaterial roughness={.78}/></Batch>
    <Details parts={details} session={session} low={low}/>
    <Batch parts={lit}><meshStandardMaterial ref={windows} color="#567e91"
      emissive="#ffb057" emissiveIntensity={0}/></Batch>
    <Batch parts={panes}><meshStandardMaterial transparent opacity={.28} depthWrite={false} roughness={.29}/></Batch>
  </>;
}
