import React,{useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {kiosks} from './game/trip-stops.js';

export default function TripKiosks({route,session}){
  const [index,show]=useState(-1);
  useFrame(()=>{
    const p=session.current.onFoot??session.current;
    const i=kiosks.findIndex(k=>Math.hypot(p.x-k.x,p.z-k.z)<(index<0?58:65));
    if(i!==index)show(i);
  });
  if(index<0)return null;
  const {x,z,rotation}=kiosks[index];
  return <group position={[x,route.heightAt(x,z),z]} rotation-y={rotation}>
    <Box position={[0,.09,0]} size={[.94,.22,.94]} color="#374e59"/>
    <Box position={[0,1,0]} size={[.82,1.7,.56]} color="#146f69"/>
    <Box position={[0,1.28,.29]} size={[.68,.5,.05]} color="#122f39"/>
    <Sign text="CHUYẾN ĐI" position={[0,1.28,.33]} width={.58} height={.21} color="#13333b" ink="#94ffe1" post={false}/>
    <Box position={[0,.87,.32]} size={[.46,.055,.1]} color="#ffd170"/>
    <Box position={[0,1.88,0]} size={[1.12,.11,.96]} color="#ffd170"/>
    <Sign text="QUẦY VÉ" position={[0,2.14,0]} width={1.1} height={.42} color="#124843" ink="#fff" post={false}/>
  </group>;
}
