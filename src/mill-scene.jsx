import {RoadTrafficBody} from './dat-vehicles.jsx';
import {DAT_CARS} from './dat-vehicle-types.js';
import React,{useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import Park from './industrial-park.jsx';
import {sheds,queue} from './game/mill-map.js';
export default function MillScene({route,...props}){
 const wheels=useRef(queue.map(()=>({current:[]})));
 const [batch,set]=useState(route.mill.batch);
 useFrame(()=>{if(route.mill.batch!==batch)set(route.mill.batch)});
 return <group>
 <Park {...props} batch={batch}/>
 <Box position={[1652,.03,555]} size={[66,.018,1.8]} color="#5f9b86"/>
 <Box position={[1629,.048,540]} size={[12,.046,4]} color="#476374"/>
 <Sign position={[1629,2,536]} width={4} text="TRẠM CÂN" rotation={-Math.PI/2}/>
 <Sign position={[1620,5.7,540]} text="KCN ĐỒNG NAM" width={11} height={1.3} rotation={-Math.PI/2} post={false}/>
 {[535,545].map(z=><Box key={z} position={[1620,2.8,z]} size={[1,5.6,1]} color="#184762"/>)}
 {sheds.map(([x,z,w,d,label],i)=>{
 const h=i<3?7:3.6,side=i<3?1:-1;
 return <group key={label} position={[x,0,z]} rotation-y={side===1?0:Math.PI}>
 <Box position={[0,h/2,0]} size={[w,h,d]} color="#e4e1ce"/>
 <Box position={[0,h,0]} size={[w+.8,.55,d+.8]} color="#29506b"/>
 <Box position={[0,h*.38,d/2]} size={[w*.52,h*.76,.14]} color="#394d58"/>
 <Box position={[0,h*.73,d/2+.54]} size={[w*.68,.16,1.65]} color="#d59640"/>
 <Sign text={label} position={[0,h*.87,d/2+.15]} width={Math.min(w-.4,7)} height={i<3?1:.6} post={false}/>
 </group>})}
 {[1642,1651,1660].map(x=><group key={x}>
 <Box position={[x,.056,549]} size={[.14,.04,8]} color="#f6d580"/>
 <Box position={[x+4.45,.056,553]} size={[9,.04,.14]} color="#f6d580"/>
 </group>)}
 {queue.map((x,i)=><group key={x} position={[x,.04,549]}><RoadTrafficBody vehicle={DAT_CARS.find(v=>v.id==='dat-truck')} wheelRefs={wheels.current[i]}/></group>)}
 <Sign text="LỐI ĐI BỘ" position={[1631,1.7,556.6]} width={4} rotation={Math.PI}/>
 <Sign text="BÃI CHỜ"  position={[1642,2,553]} rotation={Math.PI} width={4}/>
 {[1648,1654,1660].map(x=><group key={x} position={[x,0,523]}>
 <mesh position-y={6}><cylinderGeometry args={[2.3,2.3,12,20]}/><meshStandardMaterial color="#ccd7d8"/></mesh>
 <mesh position-y={12.85}><coneGeometry args={[2.4,1.8,20]}/><meshStandardMaterial color="#376580"/></mesh></group>)}
 <Box position={[1656,.05,534]} size={[42,.04,3]} color="#d6a347"/>
 <group position={[1640+10*(batch?.fork??0),0,534]}>
 <Box position={[0,.65,0]} size={[2.2,1.1,1.45]} color="#eda429"/>
 <Box position={[0,1.65,0]} size={[1.3,1,1.25]} color="#345264"/>
 {[-.65,.65].map(x=>[-.73,.73].map(z=><mesh key={x+':'+z} rotation-x={Math.PI/2} position={[x,.4,z]}><cylinderGeometry args={[.36,.36,.22,12]}/><meshStandardMaterial color="#263136"/></mesh>))}
 <Box position={[1.2,1.3,0]} size={[.16,2.6,1.4]} color="#303b43"/>
 <Box position={[2,.45,0]} size={[1.65,.1,1.3]} color="#303b43"/>
 {batch?.hand>=0&&<Box position={[2,1,0]} size={[1.24,1,1.18]} color="#caa467"/>}
 </group>
 {batch?.slots?.map((a,j)=>a>=0&&<Box key={j} position={[1637+a*10+j*1.3,.55,531.5]} size={[1.18,1,1]} color="#b88856"/>)}
 </group>
}

// The market keeps only a bounded visual sample. The sign shows the full stock.
export function RiceShelf({route}){
 const [kg,set]=useState(route.mill.shelf??0);
 useFrame(()=>{if(kg!==(route.mill.shelf??0))set(route.mill.shelf??0)});
 return <group position={[1623,0,670]} rotation-y={-Math.PI/2}>
  <Box position={[0,.09,0]} size={[10,.18,6]} color="#a29586"/>
  <Box position={[0,1.88,-2.75]} size={[9.8,3.65,.2]} color="#c9a46d"/>
  <Box position={[0,3.75,0]} size={[10.5,.28,6.4]} color="#207367"/>
  {[-4.7,4.7].map(x=><Box key={x} position={[x,1.9,0]} size={[.2,3.7,5.7]} color="#f1dbb7"/>)}
  <Sign text={'KCN ĐỒNG NAM  ·  '+kg+' kg'} width={8} height={1} position={[0,3.44,3.16]} post={false}/>
  {[0,1,2].map(i=><Box key={i} position={[0,.42+.8*i,1.7]} size={[9,.12,1.4]} color="#663e24"/>)}
  {Array.from({length:Math.min(kg*2,30)},(_,i)=><group key={i} position={[(i%10-4.5)*.84,.84+.8*Math.floor(i/10),1.9]}>
    <Box position={[0,0,0]} size={[.66,.7,.69]} color="#f8eacc"/>
    <Box position={[0,0,.35]} size={[.51,.33,.02]} color="#477942"/>
  </group>)}
 </group>
}
