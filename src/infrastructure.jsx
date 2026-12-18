import React,{useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {liftAngle} from './game/infrastructure.js';

function Tunnel({width}){
  return <>
    <Box position={[0,6.55,0]} size={[44,.74,width*2+2]} color="#596364"/>
    {[-1,1].map(d=><group key={d}>
      <Box position={[0,2.75,d*(width+.64)]} size={[44,7.1,.68]} color="#646d70"/>
      <Box position={[0,.86,d*(width+.27)]} size={[44,.18,.1]} color="#f8b73a"/>
      <Box position={[d*22,6.4,0]} size={[1.1,1.4,width*2+2]} color="#c1c7bd"/>
      {[-18,-12,-6,0,6,12,18].map(x=><mesh key={x} position={[x,6.12,d*width*.52]}>
        <boxGeometry args={[2.7,.1,.28]}/><meshBasicMaterial color="#fff5c8"/>
      </mesh>)}
    </group>)}
  </>;
}

function Lift({site,session}){
  const left=useRef(),right=useRef(),boat=useRef(),water=useRef();
  useFrame(()=>{
    const phase=session.current.roads?.signals.get(site.id)?.phase??40;
    const angle=liftAngle(phase);
    left.current.rotation.z=angle;
    right.current.rotation.z=-angle;
    water.current.visible=angle>.01;
    boat.current.visible=phase<26;
    boat.current.position.z=(phase-15)*3;
  });
  const w=site.width;
  return <>
    <group ref={water}><Box position={[0,.075,0]} size={[16,.06,2*w+.3]} color="#3d7e8c"/></group>
    {[-1,1].map(d=><group key={d} ref={d<0?left:right} position={[8*d,.04,0]}>
      <Box position={[-4*d,-.19,0]} size={[8,.4,2*w]} color="#424c50"/>
      {[-1,1].map(side=><group key={side}>
        <Box position={[-4*d,.02,side*(w-.28)]} size={[8,.025,.14]} color="#f9f0cd"/>
        <Box position={[-4*d,-.38,side*w]} size={[8,.7,.22]} color="#b45033"/>
      </group>)}
      <Box position={[-4*d,.025,0]} size={[8,.02,.13]} color="#ffce52"/>
    </group>)}
    <group ref={boat}>
      <Box position={[0,.04,0]} size={[3.2,1.32,8]} color="#155666"/>
      <Box position={[0,.76,0]} size={[3.3,.2,8.1]} color="#e07837"/>
      <Box position={[0,1.59,-1]} size={[2.65,1.56,3.6]} color="#fff1ce"/>
      <Box position={[0,1.8,-1]} size={[2.71,.65,3.67]} color="#214457"/>
      <Box position={[0,2.45,-1]} size={[3,.16,4]} color="#aa3927"/>
    </group>
  </>;
}

function Control({site,route,session}){
  const [status,setStatus]=useState('');
  useFrame(()=>{
    const light=session.current.roads?.signals.get(site.id);
    const value=light?.direction??!!light?.closed;
    if(value!==status)setStatus(value);
  });
  if(site.kind==='tunnel')return <Tunnel width={site.width}/>;
  const works=site.kind==='works',limit=site.kind==='limit';
  return <>
    {site.kind==='lift'&&<Lift site={site} session={session}/>}
    {works&&[-1,1].map(side=><group key={side} position-z={side*(site.width-.12)}>
      {[-12,-8,-4,0,4,8,12].map(x=><group key={x} position-x={x}>
        <mesh position-y={.43}><coneGeometry args={[.29,.85,8]}/><meshStandardMaterial color="#ed6021"/></mesh>
        <Box position={[0,.39,0]} size={[.31,.12,.31]} color="#fffceb"/>
      </group>)}
      <Box position={[0,.66,side*.72]} size={[12,.95,.5]} color="#e68c2e"/>
    </group>)}
    {site.gates.map(g=>{
      const d=g.direction,red=works?status!==d:!!status;
      const text=limit?(red?'CẤM XE TRÊN 3,5 T':'3,5 T · 6–9H / 16–19H'):
        works?(red?'THI CÔNG · DỪNG':'THI CÔNG · ĐƯỢC ĐI'):(red?'CẦU NÂNG · DỪNG':'CẦU NÂNG · ĐƯỢC ĐI');
      return <group key={d} position={[g.local.along,route.heightAt(g.x,g.z)-site.y,g.local.across]} rotation-y={site.angle-g.angle}>
        <Box position={[0,3,d*(site.width+.35)]} size={[.21,6,.21]} color="#485253"/>
        <Box position={[0,6,site.width*d*.56]} size={[.21,.19,site.width+.9]} color="#485253"/>
        <Sign position={[0,5.7,d*site.width*.49]} rotation={-d*Math.PI/2} width={6.6} height={1.23}
          post={false} text={text} color="#172623" ink={red?'#ff8460':'#9bffac'} fontSize={81}/>
        <mesh position={[-.18*d,3.4,d*site.width]}>
          <sphereGeometry args={[.24,10,8]}/><meshBasicMaterial color={red?'#ff382a':'#4aff94'}/>
        </mesh>
        <Box position={[-.8*d,.055,d*site.width/2]} size={[.36,.025,site.width]} color="#fdf4df"/>
        {red&&Array.from({length:10},(_,i)=><Box key={i} position={[0,.92,d*site.width*(i+.5)/10]}
          size={[.16,.22,site.width/10]} color={i%2?'#ed4032':'#fff7eb'}/>)}
      </group>;
    })}
  </>;
}

function Site({site,session,route}){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    const show=!!car.roads&&Math.hypot(p.x-site.x,p.z-site.z)<(near?205:185);
    if(show!==near)setNear(show);
  });
  if(!near)return null;
  return <group position={[site.x,site.y,site.z]} rotation-y={-site.angle}>
    <Control site={site} route={route} session={session}/>
  </group>;
}
export default function Infrastructure({route,session}){
  return route.infrastructure.map(site=><Site key={site.id} site={site} route={route} session={session}/>);
}
