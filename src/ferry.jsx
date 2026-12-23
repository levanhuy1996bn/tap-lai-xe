import {LivingWater} from './living-water.jsx';
import {quays} from './game/river-bus.js';
import SkiffModel from './skiff-model.jsx';
import {landings,pierZ,departures,timeLabel,waterY,shipPose} from './game/river-piers.js';
import React,{useRef,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {Sign} from './yard.jsx';
import {riverX,dockZ,inlet} from './game/ferry.js';

const white='#fff6df',teal='#116b70',gold='#ffc142',red='#c94431',glass='#1c4050';
function banks(){
  const {box,disk,bush,finish}=staticModel();
  for(const s of [-1,1]){
    const length=inlet.end-inlet.deckEnd;
    box('#997c62',(inlet.halfWidth+.25)*s,-.94,inlet.end-dockZ-length/2,.55,2,length);
    box('#bdac90',(inlet.halfWidth+.25)*s,.06,inlet.end-dockZ-length/2,.65,.12,length);
    box('#997c62',40.3*s,-.65,30,.9,1.3,200);
    box('#bdac90',40.4*s,.03,30,1,.12,200);
    box('#555d61',50*s,-.12,0,20,.30,10);
    box(white,51*s,1.5,-9,6,3,5);
    box(teal,51*s,3,-9,7,.38,6);
    const z0=pierZ-dockZ,wood='#ac683f',sand='#e5bd85';
    // The ramp connects the zero-height promenade to a deck 32 cm above water.
    box('#d3bd93',47*s,.006,z0,14,.05,4.8);
    for(let i=0;i<6;i++)box(white,(41+i*2)*s,.04,z0,.85,.018,.13);
    box(wood,37*s,-.23,z0,Math.hypot(6,.3),.16,3.1,0,s*Math.atan(.05));
    box(teal,32*s,-.51,z0,4,.23,4.8);
    for(let i=0;i<12;i++)box(i%2?wood:'#bd7c4c',(30.17+i/3)*s,-.35,z0,.32,.1,4.8);
    for(const e of [-1,1]){
      box(teal,37*s,.82,z0+e*1.5,6.02,.1,.1,0,s*Math.atan(.05));
      for(let i=0;i<=4;i++)disk(white,(34+i*1.5)*s,.18+i*.075,z0+e*1.5,.055,1);
      box(teal,32*s,.67,z0+e*2.35,4,.1,.1);
      for(const x of [30,32,34])disk(white,x*s,.18,z0+e*2.35,.055,1);
      disk(teal,49*s,.44,z0+e*1.1,.14,.88);
      disk(gold,49*s,.82,z0+e*1.1,.145,.1);
      disk(teal,(44+e*1.7)*s,1.48,z0+1.95,.085,2.96);
    }
    for(const e of [-1,1])box(teal,30*s,.67,z0+e*1.56,.1,.1,1.68);
    box(sand,44*s,.52,z0+1.95,4,.14,.58);
    box(wood,44*s,.83,z0+2.21,4,.52,.08);
    box(teal,44*s,3,z0+1.25,5,.19,2.55);
    box(gold,44*s,2.89,z0,5,.14,.12);
    disk(teal,42*s,1.44,z0-2,.09,2.88);
    for(const e of [-1,1])disk(gold,42*s,2.92,z0-2+e*1.47,.07,.21);
    box(glass,51*s,1.67,-6.47,4.4,1.3,.1);
    box(white,51*s,1.67,-6.38,.12,1.3,.12);
    box(glass,51*s,1.67,-9,6.1,1.3,3);
    for(const j of [-1,1]){
      box(white,s*45,.86,5*j,10,.15,.15);
      for(let i=0;i<6;i++)disk(i%2?white:red,(40+i*2)*s,.47,5*j,.14,.98);
      box(gold,51*s,.086,3.65*j,12,.032,.16);
    }
    box(gold,45*s,.086,0,.18,.032,7.4);
    for(let i=0;i<17;i++){
      const z=-62+i*11;
      if(Math.abs(z)<16||quays.some(q=>Math.abs(z+dockZ-q.z)<4))continue;
      disk('#806344',45*s,1.6,z,.23,3.2);
      bush(i%2?'#619348':'#2b7352',45*s,4,z,2.4,2);
    }
  }
  return finish();
}

function deck(){
  const {box,disk,finish}=staticModel();
  box(teal,0,-.64,0,24,1.16,10.5);
  box('#67767a',0,-.03,0,24,.12,10.4);
  for(const side of [-1,1]){
    box(gold,side*3,.048,0,.14,.022,5);
    box(gold,0,.048,side*2.5,6,.022,.14);
    box(white,0,1,side*5,24,.12,.12);
    box(red,0,.27,side*5,24,.32,.25);
    for(let j=-11;j<=11;j+=2)disk(white,j,.55,side*5,.07,1.05);
    for(let j=-11;j<12;j+=3)box(white,j,.05,side*3.2,1.7,.03,.14);
    box(white,side*11.6,.051,0,.5,.035,9);
  }
  box(white,0,1.52,-5,4,3,2.4);
  box(glass,0,2.45,-5,4.1,.94,2.5);
  box(red,0,3.2,-5,4.6,.35,3);
  disk(white,0,4.1,-5,.055,1.9);
  box(red,.57,4.72,-5,1.1,.64,.04);
  return finish();
}

function boat(cargo){
  const {box,disk,finish}=staticModel();
  const l=cargo?19:8,w=cargo?5:2.8;
  box(cargo?red:teal,0,.14,0,w,1.1,l);
  box(white,0,.72,0,w+.12,.12,l);
  box(white,0,1.55,-l*.32,w*.84,1.6,2.35);
  box(glass,0,2,-l*.32,w*.87,.64,2.4);
  box(teal,0,2.45,-l*.32,w,.22,2.8);
  if(cargo){
    for(let i=0;i<3;i++)for(const side of [-1,1])
      box([gold,teal,'#a65038'][(i+(side+1)/2)%3],side*1.14,1.59,i*4-1,2.17,1.65,3.8);
  }else{
    disk('#574738',0,2.3,.4,.09,4.4);
    box('#87563c',0,3,.4,4.5,.12,.12);
    for(const s of [-1,1])box('#dca35f',s*1.1,1.88,.4,2,.12,2.1,0,s*.92);
  }
  return finish();
}

function commercialHull(){
  const {box,disk,finish}=staticModel();
  box('#853933',0,-.57,0,24,1.18,7.6);
  box(teal,0,.06,0,23.9,.14,7.5);
  for(const side of [-1,1]){
    box(white,0,.28,3.73*side,24,.25,.12);
    for(let i=-10;i<=10;i+=4)disk('#263438',i,-.18,3.86*side,.4,.22,0,Math.PI/2);
  }
  box(white,0,1.6,-2.9,4,3,1.56);
  box(glass,0,2.4,-2.9,4.1,1,1.65);
  box(gold,0,3.2,-2.9,4.4,.23,1.9);
  return finish();
}
function freight(i,cargo){
  const {box,disk,finish}=staticModel();
  const color=[gold,'#538cc0','#bf5137'][i],length=[4.2,5.6,6.8][i];
  if(cargo){
    box(color,0,1.31,0,6,2.3,2.65);
    for(const side of [-1,1])for(let j=-2.8;j<3;j+=.36)box('#303c48',j,1.31,1.33*side,.06,2.15,.04);
  }else{
    box(color,0,.72,0,length,.82,2);
    box(glass,i===2?2.4:0,1.44,0,i===2?1.8:length-1.15,.72,1.94);
    box(white,i===2?2.4:0,1.87,0,i===2?1.9:length-1.1,.15,2);
    if(i===2)box('#d7ded5',-1,1.94,0,4.65,1.65,2.16);
    for(const end of [-1,1])for(const side of [-1,1])
      disk('#18252e',end*(length/2-.86),.42,side,.38,.26,0,Math.PI/2);
  }
  return finish();
}
function DutyVessel({session,deckGeometry}){
  const root=useRef(),bridge=useRef(),items=useRef([]),hulls=useRef([]);
  const models=useMemo(()=>[commercialHull(),...[false,true].flatMap(c=>[0,1,2].map(i=>freight(i,c)))],[]);
  useFrame(()=>{
    const b=session.current.skiff,s=b?.deck;
    root.current.visible=!!s;
    if(!s)return;
    const cargo=s.kind==='cargo';
    root.current.position.set(b.x-riverX,b.wave,b.z-dockZ);
    root.current.rotation.set(b.roll,b.yaw-Math.PI/2,b.roll*.45,'YXZ');
    hulls.current[0].visible=!cargo;
    hulls.current[1].visible=cargo;
    const end=b.shore*b.side;
    bridge.current.position.x=end*11.85;
    bridge.current.rotation.z=end*(1-b.open)*Math.PI*.48;
    bridge.current.scale.x=end;
    items.current.forEach((obj,i)=>{
      obj.visible=(i>=3)===cargo&&!!(s.mask&(1<<(i%3)));
    });
  });
  return <group ref={root} visible={false}>
    {[deckGeometry,models[0]].map((g,i)=><mesh key={i} ref={v=>hulls.current[i]=v} geometry={g}><meshStandardMaterial vertexColors/></mesh>)}
    {models.slice(1).map((g,i)=><mesh key={i} ref={v=>items.current[i]=v} position={[(i%3-1)*7,0,.55]} geometry={g}><meshStandardMaterial vertexColors/></mesh>)}
    <group ref={bridge}>
      <mesh position={[1.22,.14,0]}><boxGeometry args={[2.5,.18,6.4]}/><meshStandardMaterial color="#596871"/></mesh>
      {[-1,1].map(d=><mesh key={d} position={[1.22,.25,3*d]}><boxGeometry args={[2.5,.08,.26]}/><meshStandardMaterial color={gold}/></mesh>)}
    </group>
  </group>;
}

export default function Ferry({session}){
  const gates=useRef([]);
  const root=useRef(),raft=useRef(),ships=useRef([]);
  const models=useMemo(()=>[banks(),deck(),boat(false),boat(true)],[]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    root.current.visible=Math.hypot(p.x-riverX,p.z-dockZ)<245;
    if(!root.current.visible)return;
    gates.current.forEach((gate,i)=>{
      if(!gate)return;
      const b=car.skiff,side=landings[i].side;
      const open=b?b.phase!=='sailing'&&Math.abs(b.x-riverX-side*26.8)<.2:!!car.onFoot&&Math.sign(p.x-riverX)===side&&Math.abs(p.z-pierZ)<4&&Math.abs(p.x-riverX)<35;
      gate.scale.z+=((open ? .01 : 1)-gate.scale.z)*.15;
    });
    raft.current.visible=!car.skiff?.deck;
    raft.current.position.x=car.ferry?car.ferry.x-riverX:p.x<riverX?-28:28;

    ships.current.forEach((ship,i)=>{
      const a=t*(i?.084:.16)+i;
      ship.visible=!(i===1&&car.skiff?.river||i===0&&car.skiff?.deck);
      const {x,z,yaw}=shipPose(i,a);
      ship.position.set(x,-.69+.065*Math.sin(t*2+i),z);
      ship.rotation.set(.024*Math.sin(t*1.8),yaw,.035*Math.cos(t*2),'YXZ');
    });
  });
  return <><SkiffModel session={session}/><group ref={root} position={[riverX,0,dockZ]}>
    <mesh geometry={models[0]}><meshStandardMaterial vertexColors/></mesh>
    <LivingWater at={[0,waterY,(inlet.start+inlet.end)/2-dockZ]} size={[inlet.halfWidth*2,inlet.end-inlet.start]} mode={3} session={session}/>
    <LivingWater at={[0,waterY,30]} size={[81,200]} mode={3} session={session}/>

    {[-1,1].map(s=><Sign key={s} text="BẾN PHÀ HỒ SEN" position={[51*s,3.9,-9]} rotation={-s*Math.PI/2}
      width={6} height={1.25} color={teal} ink={white} post={false}/>)}
    {quays.map(q=><group key={q.id} position={[0,0,q.z-dockZ]}>
      <mesh position={[q.side*43,.025,0]}><boxGeometry args={[6,.05,6.6]}/><meshStandardMaterial color="#dda96c"/></mesh>
      <mesh position={[q.side*39,-.32,0]}><boxGeometry args={[2,.4,4]}/><meshStandardMaterial color={teal}/></mesh>
      {[-1,1].map(d=><group key={d}>
        <mesh position={[q.side*43,1.48,d*3]}><boxGeometry args={[.14,3,.14]}/><meshStandardMaterial color={teal}/></mesh>
        <Sign text={'S01  •  '+q.name.toUpperCase()} position={[q.side*43,2.5,d*3.12]} rotation={d===1?0:Math.PI}
          width={5.5} height={.83} color={teal} ink={white} post={false}/>
      </group>)}
      <mesh position={[q.side*43,3.08,0]}><boxGeometry args={[5.8,.18,6.4]}/><meshStandardMaterial color={gold}/></mesh>
    </group>)}
    {landings.map((l,i)=><mesh key={'gate'+i} ref={m=>gates.current[i]=m} position={[30*l.side,.67,pierZ-dockZ]}>
      <boxGeometry args={[.1,.1,1.44]}/><meshStandardMaterial color={gold}/>
    </mesh>)}
    {landings.map(l=>{
      const {first,last}=departures(l,0);
      return <group key={l.id} position={[42*l.side,0,pierZ-dockZ-2]}>
        {[-1,1].map(d=><group key={d} rotation-y={d*Math.PI/2}>
          <Sign text={'ĐÒ NGANG • BỜ '+(l.side<0?'TÂY':'ĐÔNG')} color={teal} ink={white} width={3.35} height={.8} position={[0,2.57,.12]} post={false}/>
          <Sign text={timeLabel(first)+' – '+timeLabel(last)+'  /  30 phút'} color={gold} ink="#173944" width={3.35} height={.68} position={[0,1.83,.12]} post={false}/>
        </group>)}
      </group>;
    })}
    <DutyVessel session={session} deckGeometry={models[1]}/>
    <group ref={raft}><mesh geometry={models[1]}><meshStandardMaterial vertexColors/></mesh></group>
    {models.slice(2).map((geometry,i)=><mesh key={i} geometry={geometry} ref={m=>ships.current[i]=m}>
      <meshStandardMaterial vertexColors/></mesh>)}
  </group></>;
}
