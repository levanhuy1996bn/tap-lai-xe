import React from 'react';
import {Box,Sign} from './yard.jsx';
import {TileRoof,Shutters} from './dat-art.jsx';

function Lantern({x}){
  return <group position={[x,2.68,1.92]}>
    <Box position={[0,.32,0]} size={[.04,.46,.04]} color="#483025"/>
    <mesh scale={[1,1.3,1]}><sphereGeometry args={[.21,10,8]}/>
      <meshStandardMaterial color="#fa4e30" emissive="#a62610"/></mesh>
    <Box position={[0,-.36,0]} size={[.06,.24,.06]} color="#ffbf45"/>
  </group>;
}

function Hall({kind}){
  const village=kind==='plains',cafe=kind==='city';
  return <>
    <Box position={[0,1.55,0]} size={[7.4,3.1,3.46]} color={village?'#8f4330':cafe?'#ffc964':'#e7bc82'}/>
    <group rotation-y={Math.PI/2}><TileRoof width={3.5} depth={7.5} height={3.1} color={cafe?'#354d57':'#b44827'}/></group>
    {village&&<group position-y={.84} rotation-y={Math.PI/2}><TileRoof width={2} depth={4.4} height={3.1} color="#832f21"/></group>}
    {[-3.45,-1.12,1.12,3.45].map(x=><Box key={x} position={[x,1.52,1.79]} size={[.21,3.04,.24]} color="#692f20"/>)}
    <Box position={[0,1.1,1.75]} size={[1.85,2.2,.05]} color="#3d2824"/>
    {[-1,1].map(side=><group key={side}>
      <Shutters position={[2.28*side,1.38,1.8]} evening={false}/>
      {kind!=='highlands'&&<Lantern x={side*3.16}/>}
    </group>)}
    {cafe&&[-1,1].map(side=><group key={side} position={[side*2.3,0,2.26]}>
      <Box position={[0,.48,0]} size={[.12,.96,.12]} color="#67462e"/>
      <Box position={[0,.96,0]} size={[1.18,.09,.65]} color="#985f35"/>
      <mesh position-y={1.13}><cylinderGeometry args={[.12,.09,.24,10]}/><meshStandardMaterial color="#fff0da"/></mesh>
      {[-.86,.86].map(x=><Box key={x} position={[x,.28,0]} size={[.44,.56,.43]} color="#955338"/>)}
    </group>)}
    {village&&[-1,1].map(side=><group key={side} position={[side*2.7,3.4,0]}>
      <Box position={[side*.84,.15,0]} size={[1.52,.18,4]} rotation={[0,0,side*.32]} color="#9c3022"/>
      <Box position={[side*1.55,.52,0]} size={[.16,.3,4]} color="#bb6939"/>
    </group>)}
    {kind==='highlands'&&[-1,1].map(side=><group key={side} position={[side*2.3,.25,1.98]}>
      <Box size={[2.6,.5,.62]} color="#71492a"/>
      {[-.85,0,.85].map(x=><mesh key={x} position={[x,.47,0]} scale={[1,.7,.74]}>
        <dodecahedronGeometry args={[.57]}/><meshToonMaterial color="#68a538"/></mesh>)}
    </group>)}
  </>;
}

function Market({kind,color}){
  const factory=kind==='industry',flowers=kind==='steppe';
  return <>
    <Box position={[0,1.6,-.65]} size={[7.5,3.2,2.4]} color={factory?'#90a6b6':'#fff0c4'}/>
    {factory&&[-2.45,2.45].map(x=><group key={x} position={[x,3,-1]}>
      <Box position={[0,1.2,0]} size={[.7,2.4,.7]} color="#657182"/>
      {[.7,1.55,2.4].map(y=><Box key={y} position={[0,y,0]} size={[.74,.32,.74]} color="#bf4c32"/>)}
    </group>)}
    {kind==='desert'&&<group position={[2.4,3.35,-.65]}>
      <mesh position-y={.65}><cylinderGeometry args={[.73,.73,1.3,12]}/><meshStandardMaterial color="#678998"/></mesh>
      <Box position={[0,1.3,0]} size={[1.5,.12,1.5]} color="#304f65"/>
    </group>}
    {[-3.55,3.55].map(x=><Box key={x} position={[x,1.53,1.7]} size={[.18,3.06,.18]} color="#344959"/>)}
    {Array.from({length:9},(_,i)=><Box key={i} position={[(i-4)*.86,3.15,.32]} rotation={[-.10,0,0]}
      size={[.87,.14,3.62]} color={i%2?'#fff1d2':color}/>)}
    {[-1,0,1].map(i=><group key={i} position-x={i*2.25}>
      <Box position={[0,1.16,.58]} size={[2,2.32,.08]} color={factory?'#253a48':'#614c32'}/>
      {factory?<>{[0,1,2,3].map(j=><Box key={j} position={[0,2.11-j*.27,.65]} size={[2,.24,.13]} color="#82909a"/>)}</>:<>
        <Box position={[0,.43,1.41]} size={[2,.86,.84]} color={color}/>
        {[-.59,0,.59].map(x=><mesh key={x} position={[x,1.04,1.46]} scale={kind==='coast'?[1.4,.42,.65]:[1,1.1,1]}>
          <dodecahedronGeometry args={[.28]}/><meshStandardMaterial color={kind==='coast'?'#a3c8d3':flowers?['#ed5173','#fff3ac','#f69035'][i+1]:'#8ac553'}/>
        </mesh>)}
      </>}
    </group>)}
  </>;
}

export default function RegionalLot({place}){
  const {label,color,kind}=place;
  return <>
    <Box position={[0,-.05,0]} size={[8.5,.15,6.25]} color="#c9b296"/>
    {['city','plains','highlands'].includes(kind)?<Hall kind={kind}/>:<Market kind={kind} color={color}/>}
    <Sign text={label} position={[0,2.76,2]} post={false} rotation={0} width={4.75} height={.7} color={color} ink="#fff6db"/>
  </>;
}
