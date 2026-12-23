import TrainInterior from './train-interior.jsx';
import React,{useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Parts,train} from './railway.jsx';
import {Sign} from './yard.jsx';
import {dispatch,railTime,siding,stations,works,boundaries} from './game/intercity-rail.js';

const scenery=[[],[],[]];
const region=s=>s<boundaries[0]?0:s<boundaries[1]?1:2;
const add=(x,y,s,w,h,d,color)=>scenery[region(s)].push([x,y,s,w,h,d,color]);
const steel='#495764',wood='#695042';
const [a,b]=works.bridge,[c,d]=works.tunnel;
for(let s=-100;s<660;s++){
  const bridge=s>=a&&s<b;
  add(0,-.5,s,bridge?5:19,1,1.01,bridge?'#958c80':'#888478');
  add(0,0,s,2.6,.14,.29,wood);
  if(s>=190&&s<=370)add(siding(s),0,s,2.6,.14,.29,wood);
  if(s%12===0){
    if(bridge)add(0,-4,s,3,8,1.6,steel);
    else if(s<258||s>302)for(const side of [-1,1]){
      add(side*16,2,s,.55,4,.55,wood);
      add(side*16,5,s,3,5,3,s%24?'#46825f':'#2e6659');
    }
  }
}
for(const edge of [-1,1]){
  for(const [start,end] of [[-100,42],[42,504],[504,660]])
    add(edge*.72,.13,(start+end)/2,.12,.15,end-start,steel);
  add(6+edge*.72,.13,280,.12,.15,100,steel);
  add(2.1*edge,.7,(a+b)/2,.2,1.4,b-a,steel);
  // Recessed service lights and joints give a speed reference at window height.
  for(let z=c+1;z<d;z+=3){
    add(2.08*edge,2.35,z,.1,4.5,.16,'#687988');
    add(2.04*edge,2.48,z+.82,.09,.18,1.44,'#ffebaf');
    add(2.02*edge,2.32,z+.82,.1,.07,1.6,'#182a37');
  }
  add(2.04*edge,1.72,(c+d)/2,.1,.12,d-c,'#e6ab45');
  add(2.45*edge,2.45,(c+d)/2,.65,5,d-c,steel);
}
add(0,5,(c+d)/2,6,.7,d-c,steel);
add(0,-6,(a+b)/2,270,.4,b-a,'#328caa');
for(const [from,to] of [[-220,a],[b,504],[504,760]])add(0,-1.5,(from+to)/2,300,1,to-from,'#83ac6e');
for(const {s} of stations){
  add(-4,.4,s,4,.8,36,'#dfcfbe');
  add(-6,2,s,3,4,21,'#efe2af');
  add(-5,4.2,s,6,.45,23,'#9f4333');
}
const carriages=[0,1,2].map(i=>train.filter(row=>Math.floor(-row[2]/9)===i)
  .map(([x,y,z,...rest])=>[x,y,z+4.5+9*i,...rest]));
const coastCars=carriages.map(parts=>parts.map(row=>[...row.slice(0,6),row[6]==='#125577'?'#aa4031':row[6]]));
function Corridor({car,view,ride,engine,angle='outside',coach=0,seat=0,stored}){
  const cabin=useRef(),signal=useRef();
  const onboard=angle!=='outside';
  const cars=useRef([]),lights=useRef([]),points=useRef([]);
  const [area,setArea]=useState(1);
  useFrame(({camera})=>{
    const {trains,sections,switches}=dispatch(engine?Math.min(94,(engine.s+83.5)*94/727):ride?ride.time+Math.min(150,Date.now()-ride.sample)/1000:railTime(car));
    if(engine){
      signal.current.color.set(engine.seconds<28&&!engine.leg?'#ff352a':'#00fe98');
      trains[0].s=engine.s;
      trains[1].s=560-engine.s;
    }
    const inside=trains[view];
    trains.forEach((p,i)=>{
      for(let j=0;j<3;j++){
        const obj=cars.current[i*3+j],s=p.s+(1-j)*9*p.dir;
        obj.visible=!(onboard&&i===view&&j===coach);
        obj.position.set(p.branch*siding(s),0,s);
        obj.rotation.y=(p.dir<0?Math.PI:0)+Math.atan2(p.branch*(siding(s+4)-siding(s-4)),8);
      }
    });
    sections.forEach((p,i)=>lights.current[i].color.set(p.owner?'#ff352a':'#00fe98'));
    switches.forEach((p,i)=>points.current[i].rotation.y=(i?Math.PI:0)+(p.branch?(i?-1:1)*Math.atan(.15):0));
    const s=view===2?280:trains[view].s;
    if(region(s)!==area)setArea(region(s));
    if(onboard){
      const carS=s+(1-coach)*9*inside.dir;
      const rotation=(inside.dir<0?Math.PI:0)+Math.atan2(inside.branch*(siding(carS+4)-siding(carS-4)),8);
      const g=cabin.current;
      g.position.set(inside.branch*siding(carS),0,carS);
      g.rotation.y=rotation;
      g.updateMatrixWorld();
      const side=angle==='left'?1:angle==='right'?-1:0;
      const row=seat?Math.floor((seat-1)/2):2;
      const z=side?(coach===1?-3.35+1.4*row:coach===2?-3+2*row:1):coach?-3.96:.25;
      camera.position.set(side*.46,2.1,z).applyMatrix4(g.matrixWorld);
      camera.lookAt(camera.position.x+side*Math.cos(rotation)+Math.sin(rotation)*(side?.1:1),
        camera.position.y-(side?.08:.06),camera.position.z-side*Math.sin(rotation)+Math.cos(rotation)*(side?.1:1));
      return;
    }
    camera.position.set(view===2?45:26,view===2?39:18,s-(view===2?7:18));
    camera.lookAt(2,0,s);
  });
  return <>
    {engine&&<group position={[-2.5,0,183.5]}>
      <mesh position-y={2}><boxGeometry args={[.16,4,.16]}/><meshStandardMaterial color={steel}/></mesh>
      <mesh position-y={3.7}><boxGeometry args={[1.25,1.55,.4]}/><meshStandardMaterial color="#142124"/></mesh>
      <mesh position={[0,3.7,-.22]}><sphereGeometry args={[.48,12,10]}/><meshBasicMaterial ref={signal}/></mesh>
    </group>}
    {onboard&&<group ref={cabin}><TrainInterior {...{coach,seat,stored}}/></group>}
    <color attach="background"  args={['#c0dfeb']}/><fog attach="fog" args={['#c0dfeb',80,145]}/>
    <hemisphereLight intensity={1.85}/><directionalLight position={[25,40,-30]} intensity={2}/>
    {scenery.map((parts,i)=>Math.abs(i-area)<=1&&<Parts key={i} parts={parts}/>)}
    {stations.map(p=><Sign key={'front'+p.s} text={p.name} position={[-3.75,3.2,p.s+15]} rotation={Math.PI} width={4.5} height={1.1} post={false}/>)}
    {stations.map(p=><Sign key={p.s} text={p.name} position={[-2,3,p.s]} rotation={Math.PI/2} width={9} height={2} post={false}/>)}
    {[190,370].map((s,i)=><group key={s}>
      {[-.72,.72].map(x=><mesh key={x} position={[3+x,.13,s+(i?-20:20)]} rotation-y={(i?-1:1)*Math.atan(.15)}>
        <boxGeometry args={[.12,.15,Math.hypot(40,6)]}/><meshStandardMaterial color={steel}/></mesh>)}
      <group position={[0,.24,s]} ref={el=>points.current[i]=el}><mesh position={[0,0,5]}><boxGeometry args={[.2,.15,10]}/><meshBasicMaterial color="#ffd156"/></mesh></group>
    </group>)}
    {[[-2,-98],[-2,42],[-2,190],[8,230],[-2,370],[-2,504]].map(([x,s],i)=>
      <group position={[x,0,s]} key={s}><mesh position-y={2}><boxGeometry args={[.16,4,.16]}/><meshStandardMaterial color={steel}/></mesh>
        <mesh position-y={4}><sphereGeometry args={[.55,10,8]}/><meshBasicMaterial ref={el=>lights.current[i]=el}/></mesh></group>)}
    {Array.from({length:6},(_,i)=><group key={i} ref={el=>cars.current[i]=el}><Parts parts={(i<3?carriages:coastCars)[i%3]}/></group>)}
  </>;
}
export default function RailView(props){
  return <Canvas dpr={1} camera={{fov:49,far:170}}><Corridor {...props}/></Canvas>;
}
