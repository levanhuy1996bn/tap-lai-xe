import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {Sign} from './yard.jsx';
import {plazas,benches} from './game/expressway.js';

const teal='#135354',white='#faf5dc',gold='#ffbc39',glass='#234557',red='#c7442c';
function facilities(){
  const {box,disk,bush,finish}=staticModel();
  for(const g of plazas){
    box(teal,g.x,6,g.z,21,.82,8);
    box(gold,g.x,5.65,g.z,21,.13,8.1);
    for(const s of [-1,1]){
      box(white,g.x+s*9.65,2.8,g.z,.6,5.6,1);
      box(teal,g.x+s*8.4,1.42,g.z,1.35,2.8,3);
      box(glass,g.x+s*8.4,1.95,g.z,1.41,1.03,3.04);
      box(white,g.x+s*8.4,2.88,g.z,1.63,.18,3.3);
      box(white,g.x+s*5.7,.08,g.z+s*3,4,.035,.36);
      for(let n=-4;n<=4;n++)box(white,g.x+s*3.5,.077,g.z+5*n,.16,.018,3);
    }
  }
  for(const x of [-415,-205])for(const side of [-1,1]){
    box(gold,x+side*6.5,.079,595,.16,.018,218);
    for(let z=580;z<705;z+=9)box(white,x+side*3.5,.078,z,.13,.018,4);
  }
  for(const s of [-1,1])for(const x of [-355,-265])box(gold,x,.08,740+6.5*s,49,.02,.16);
  box('#686e70',-388,.005,620,34,.072,30);
  for(let i=0;i<8;i++){
    box(white,-399+i*3.6,.063,631,.13,.02,6);
    box(gold,-397.2+i*3.6,.13,633.6,1.9,.2,.22);
  }
  box(white,-390,2.4,647,25,4.8,9);
  box(teal,-390,4.92,646,27,.55,12);
  box(gold,-390,4.57,646,27,.15,12.1);
  for(let i=0;i<7;i++)box(glass,-400.5+3.5*i,2,642.44,3,3,.2);
  for(const {x,z} of benches){
    box('#996039',x,.5,z,3,.19,.68);
    box('#996039',x,.94,z+.32,3,.86,.1);
    for(const s of [-1,1])box(teal,x+s,.24,z,.2,.48,.5);
  }
  for(const x of [-404,-376])for(const z of [610,637,646]){
    disk('#805130',x,1.7,z,.19,3.4);
    bush('#488344',x,4,z,2.1,2.5);
  }
  return finish();
}

function Barrier({gate,side,session}){
  const arm=useRef();
  useFrame((_,dt)=>{
    const car=session.current;
    const open=car.tollPass?.gate.id===gate.id&&car.tollPass.dir===-side||
      (gate.z-car.z)*side>=0&&Math.abs(car.z-gate.z)<9&&Math.abs(car.x-gate.x)<10;
    arm.current.rotation.z+=((open?-side*Math.PI/2:0)-arm.current.rotation.z)*(1-Math.exp(-10*dt));
  });
  return <group position={[gate.x+side*7.7,1.04,gate.z]} ref={arm}>
    {Array.from({length:8},(_,i)=><mesh key={i} position={[-side*(i+.5)*.51,0,0]}>
      <boxGeometry args={[.51,.19,.16]}/><meshStandardMaterial color={i%2?red:white}/>
    </mesh>)}
  </group>;
}

export default React.memo(function Expressway({session}){
  const root=useRef(),model=useMemo(facilities,[]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    root.current.visible=p.z>300&&p.z<1060&&p.x> -690&&p.x<60;
  });
  return <group ref={root}>
    <mesh geometry={model}><meshStandardMaterial vertexColors/></mesh>
    {plazas.flatMap(g=>[-1,1].map(s=><React.Fragment key={g.id+s}>
      <Barrier gate={g} side={s} session={session}/>
      <Sign text="ETC" position={[g.x+s*1.8,5.14,g.z+s*4.12]} rotation={s===1?0:Math.PI}
        color="#087344" ink="white" width={3.25} height={1.1} post={false} fontSize={108}/>
      <Sign text="THỦ CÔNG" position={[g.x+s*5.8,5.14,g.z+s*4.12]} rotation={s===1?0:Math.PI}
        color={gold} width={4} height={1.1} post={false} fontSize={90}/>
      <Sign text={'TRẠM '+g.label.toUpperCase()+' · HỒ SEN'} position={[g.x,6.82,g.z+s*4]} rotation={s===1?0:Math.PI}
        color={teal} ink={white} width={10} height={1.45} post={false} fontSize={103}/>
    </React.Fragment>))}
    <Sign text="TRẠM DỪNG NGHỈ HỒ SEN" position={[-390,5.9,641]} rotation={Math.PI}
      width={16} height={2.4} color={teal} ink={white} fontSize={84}/>
    <Sign text="P · DỪNG NGHỈ" position={[-404,2.7,608]} rotation={Math.PI} width={5.6} height={1.4} color="#165993" ink={white}/>
  </group>;
});
