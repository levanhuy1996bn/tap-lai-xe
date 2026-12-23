import {RoundedPart} from './rounded-part.jsx';
import React from 'react';
import {Box} from './yard.jsx';

export default function TaxiCabin(){
  return <>
    <Box position={[0,.23,0]} size={[1.86,.24,3.8]} color="#292f38"/>
    <Box position={[0,1.68,0]} size={[1.88,.12,3.2]} color="#cbc4b4"/>
    <Box position={[0,.85,1.5]} size={[1.85,.43,.5]} color="#242e36"/>
    <Box position={[0,1.02,1.22]} size={[.42,.27,.06]} color="#387787"/>
    <Box position={[0,1.49,1.36]} size={[.36,.1,.08]} color="#253341"/>
    <Box position={[0,.7,-1.08]} size={[1.82,.9,.25]} color="#263644"/>
    <Box position={[0,.78,-1.64]} size={[1.86,.52,.22]} color="#263644"/>
    {[-1,1].map(side=><group key={side}>
      <Box position={[side*.92,.61,0]} size={[.1,.68,3.5]} color="#253344"/>
      <Box position={[side*.87,.89,0]} size={[.055,.038,3.5]} color="#d29251"/>
      {[-1.48,-.05,1.46].map(z=><Box key={z} position={[side*.87,1.28,z]} size={[.1,.72,.12]} color="#323c45"/>)}
      <Box position={[side*.46,.81,.35]} size={[.72,.72,.2]} color="#354551"/>
      <Box position={[side*.46,1.29,.34]} size={[.43,.31,.18]} color="#263441"/>
      <Box position={[side*.46,.76,.236]} size={[.54,.32,.02]} color="#24303a"/>
    </group>)}
    <RoundedPart position={[0,.47,-.59]} size={[1.56,.22,.56]} radius={.084} color="#455568"/>
    <RoundedPart position={[.45,1,.64]} size={[.46,.54,.28]} radius={.097} color="#236b70"/>
    <group position={[.45,1.12,1.1]} rotation-x={.29}>
      <mesh><torusGeometry args={[.18,.019,8,32]}/><meshStandardMaterial color="#1b212c"/></mesh>
      <Box size={[.34,.045,.054]} position={[0,0,0]} color="#404951"/>
      {[-1,1].map(s=><mesh key={s} position={[s*.18,0,0]}><sphereGeometry args={[.052,10,8]}/><meshStandardMaterial color="#c78b65"/></mesh>)}
    </group>
    <mesh position={[.45,1.38,.65]}><sphereGeometry args={[.18,14,10]}/><meshStandardMaterial color="#312727"/></mesh>
  </>;
}
