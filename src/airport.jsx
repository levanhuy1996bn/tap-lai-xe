import React,{useRef,useState} from 'react';
import * as T from 'three';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {WalkerModel} from './dat-people.jsx';
import {staticModel} from './static-model.js';
import {flight} from './game/airport.js';

const white='#f2f2e8',glass='#245469',blue='#126684',amber='#ffb12f';
let jet,field;
function aircraft(){
  const {add,box,finish}=staticModel();
  const tube=(color,x,y,z,a,b,length)=>add(new T.CylinderGeometry(a,b,1,20),color,x,y,z,1,length,1,0,-Math.PI/2);
  tube(white,0,1.92,0,1.28,1.28,15);
  tube(white,-9.5,2.12,0,1.28,.3,4);
  add(new T.SphereGeometry(1,20,14),white,7.45,1.92,0,2.35,1.27,1.27);
  add(new T.SphereGeometry(1,16,10),glass,8.36,2.35,0,1.12,.48,1.1);
  box(blue,-9.85,3.6,0,1.86,4.1,.21,0,.34);
  box(amber,-10.48,5.44,0,1.97,.33,.24,0,.34);
  for(const side of [-1,1]){
    const wing=(x,y,z,w,d,sweep)=>{
      const g=new T.BoxGeometry(1,.18,1),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const t=.5+side*p.getZ(i);
        p.setX(i,p.getX(i)*w*(1-.68*t)-sweep*t);
        p.setY(i,p.getY(i)+.55*t);
      }
      g.computeVertexNormals();
      add(g,white,x,y,z,1,1,d);
    };
    wing(1,1.32,side*5.66,4.3,10,4.2);
    wing(-9,2.3,side*2.34,2.3,4.1,1.6);
    tube(blue,1.32,1.03,side*4,.72,.57,2.95);
    tube('#172e34',2.81,1.03,side*4,.59,.59,.04);
    box(blue,0,1.82,side*1.26,15,.27,.075);
    for(let i=-6;i<=6;i++)box(glass,i,2.28,side*1.23,.37,.34,.08);
    for(const x of [-1,7])box('#222a30',x,.49,side*(x===7?.24:1.18),.59,.87,.25);
  }
  return finish();
}
function facilities(){
  const {box,disk,finish}=staticModel();
  box('#444f57',1120,.045,-867,230,.08,28);
  for(let i=-10;i<=10;i++){
    box(white,1120+i*10,.099,-867,5,.025,.32);
    for(const d of [-1,1])box(amber,1120+i*10,.18,-867+d*13,.42,.22,.42);
  }
  for(const d of [-1,1])for(let i=-5;i<=5;i++)box(white,1120+d*102,.102,-867+i*1.95,9,.022,1);
  box('#9caaae',1165,.024,-821,54,.045,18);
  box(amber,1165,.067,-814,42,.035,.2);
  for(let i=0;i<24;i++)box('#758586',1005+10*i,1,-830,.14,2,.14);
  for(const y of [.5,1.55])box('#77888b',1120,y,-830,230,.13,.1);
  box(glass,1081,4.4,-727,76,8.8,22);
  box(white,1081,9.2,-727,80,.9,26);
  box(blue,1081,5.2,-739,78,.64,6);
  for(let i=-9;i<=9;i++){
    box(white,1081+i*4,4.5,-738.16,.22,9,.32);
    if(i%3===0)box(white,1081+i*4,2.5,-741,.44,5,.44);
  }
  for(const y of [2.5,7])box('#78adc0',1081,y,-738.03,76,.13,.1);
  disk('#c1c9c8',1025,10,-784,2.6,20);
  disk(glass,1025,20,-784,5.6,4);
  disk(white,1025,22.26,-784,6.3,.55);
  disk(amber,1025,24,-784,.17,4);
  box('#b4c3c8',1218,4,-751,18,8,35);
  box(blue,1218,8,-751,20,.72,37);
  for(let i=-1;i<=1;i++)box('#364c5b',1208.9,2.36,-751+10*i,.3,4.72,7);
  return finish();
}
function Airfield(){
  const plane=useRef();
  const [status,setStatus]=useState(()=>flight().status);
  useFrame(()=>{
    const f=flight();
    if(status!==f.status)setStatus(f.status);
    plane.current.position.set(f.x,f.y+.1,-867);
    plane.current.rotation.set(0,f.heading,f.y>0?.085:0);
  });
  jet??=aircraft();
  field??=facilities();
  return <>
    <mesh geometry={field} dispose={null} receiveShadow castShadow><meshStandardMaterial vertexColors/></mesh>
    <group position={[1165,.06,-820]} rotation-y={Math.PI}>
      <mesh geometry={jet} dispose={null} castShadow><meshStandardMaterial vertexColors/></mesh>
    </group>
    <mesh ref={plane} geometry={jet} dispose={null} castShadow><meshStandardMaterial vertexColors/></mesh>
    <Sign position={[1081,7.14,-738.55]} rotation={Math.PI} width={32} height={3} text="SÂN BAY BẮC THÀNH" post={false} color="#104756" ink={white} fontSize={126}/>
    <Sign position={[1060,3.38,-741.4]} rotation={Math.PI} width={13} height={2.12} text={'TX246 · '+status} post={false} color="#10282d" ink={amber} fontSize={106}/>
    <Sign position={[1210,6.7,-751]} rotation={-Math.PI/2} width={16} height={2} text="KHO HÀNG KHÔNG" color={blue} ink={white} post={false}/>
    <Sign position={[1152,2.6,-812]} width={5} height={1.5} text="SÂN ĐỖ B2" color={blue} ink={white}/>
  </>;
}
export default function Airport({session}){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const p=session.current.onFoot??session.current;
    const visible=Math.abs(p.x-1120)<(near?330:300)&&Math.abs(p.z+800)<(near?310:280);
    if(near!==visible)setNear(visible);
  });
  return near?<Airfield/>:null;
}

function Cases(){
  return [-1,0,1].map((i,j)=><group key={i} position={[i*.51,0,0]}>
    <Box position={[0,.34,0]} size={[.46,.65,.54]} color={[blue,amber,'#a04036'][j]}/>
    <Box position={[0,.68,0]} size={[.22,.1,.07]} color="#222c31"/>
  </group>);
}
export function BaggageRack(){
  return <>
    <Box position={[0,1.08,-.5]} size={[2.04,.24,4]} color={amber}/>
    {[-1.7,-.75,.2,1.15].map(z=><group key={z} position={[0,1.2,z]}><Cases/></group>)}
    {[-1,1].map(x=><group key={x} position-x={x}>
      <Box position={[0,1.51,-.5]} size={[.08,.26,4]} color={blue}/>
      {[-2.4,1.4].map(z=><Box key={z} position={[0,1.46,z]} size={[.09,1,.09]} color={amber}/>)}
    </group>)}
  </>;
}
export function AirportStop({mission,route,car}){
  const {target,site,kind}=mission;
  const group=useRef(),pose=useRef({});
  const passenger=kind==='airpickup'||kind==='airbus';
  const unloading=site?.verb==='Trả khách'||site?.verb==='Bàn giao vali'||site?.verb==='Dỡ hàng';
  useFrame(()=>{
    if(!group.current)return;
    const t=car.workingAt==null?0:Math.min(1,(performance.now()-car.workingAt)/3200);
    group.current.visible=!site.flightAt||Date.now()>=site.flightAt;
    const k=unloading?1-t:t;
    group.current.position.z=(site.z===-804?-1:1)*(6-4.6*k);
    group.current.scale.setScalar(1-Math.max(0,k-.84)/.16);
    pose.current={moving:t>0&&t<1,distance:t*4.6};
  });
  if(!target)return null;
  return <group position={[target.x,route.heightAt(target.x,target.z)+.105,target.z]} rotation-y={-target.angle}>
    <mesh rotation-x={-Math.PI/2}><ringGeometry args={[2.8,3.12,48]}/><meshBasicMaterial color="#ffcb45"/></mesh>
    <Sign position={[0,2.4,5.4]} rotation={-Math.PI/2} width={5} height={1} text={mission.label} color={blue} ink={white}/>
    {site&&<group ref={group}>
      {passenger?[-1,0,1].map((x,i)=><group key={x} position={[x,0,0]}>
        <WalkerModel index={i} state={()=>pose.current} color={[amber,blue,'#cb5636'][i]}/>
      </group>):kind==='baggage'?<Cases/>:<Box position={[0,.53,0]} size={[1.6,1,1.2]} color="#bc854e"/>}
    </group>}
  </group>;
}
