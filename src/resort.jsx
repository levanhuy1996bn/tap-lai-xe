import {sway as plantWind} from './tree-wind.js';
import NightMarket from './night-market.jsx';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {ConeGeometry} from 'three';
import {staticModel} from './static-model.js';
import {batch} from './primitive-batch.js';
import {person} from './winter-crowd.jsx';
import {Sign} from './yard.jsx';
import {restaurants,rooms,lobby,inResort} from './game/resort.js';

const teal='#124b48',wood='#895135',cream='#fff1cb',brass='#eeb954',tile='#b65b39',white='#fffdfa';
function resortModel(){
  const {box,bush,add,foliage,disk,finish}=staticModel('tagged'),lights=staticModel();
  const roof=(x,y,z,w,d,c)=>{
    box(wood,x,y,z,w,.26,d);
    for(let i=0;i<7;i++){
      box(c,x,y+.25+i*.29,z,w-i*1.5,.34,d-i*1.32);
      box(cream,x,y+.16+i*.29,z,w+.09-i*1.5,.055,d+.09-i*1.32);
    }
  };
  function palm(x,z,h){
    disk(wood,x,h/2,z,.19,h);
    for(let j=0;j<9;j++){
      const a=j*Math.PI*2/9;
      const leaf=new ConeGeometry(1,1,6);
      leaf.scale(.84,4,.25).rotateX(1.69+.32*Math.sin(j*4)).rotateY(a);
      foliage(leaf,j%2?'#4c9e54':'#186846',x+1.54*Math.sin(a),h,z+1.54*Math.cos(a),1,1,1);
    }
    bush('#317249',x,.46,z,1.23,.67);
  }
  function lamp(x,z){
    disk(teal,x,1.6,z,.085,3.2);
    lights.bush('#ffe09b',x,3.4,z,.33,.44);
    add(new ConeGeometry(1,1,8),teal,x,3.88,z,.54,.4,.54);
  }
  box('#70ae70',-477.5,.005,640.5,69,.08,91);
  box('#f1d6a0',-478,.057,628,68,.03,9);
  box('#efd9b5',-478,.054,616,68,.035,16);
  for(let i=-4;i<=4;i++)box(white,-520,.078,628+i*.81,5,.018,.42);
  for(const side of [-1,1]){
    box('#f1d6a0',-516+side*10,.074,628,10,.02,8);
    for(let i=0;i<6;i++){
      const x=-508+i*11;
      palm(x,628+side*7,5.8+(i%3));
      lamp(x+3,628+side*5);
    }
  }
  for(let i=0;i<11;i++){
    palm(-509+i*6,683,5.2+i%4);
    bush('#1a6548',-509+i*6,.73,683,3.4,1.12);
  }
  for(const {x,z,color} of restaurants){
    box('#eca76e',x,.071,z-2,13,.06,12);
    box(cream,x,1.85,z-9,13,3.7,.35);
    for(let j=-5;j<=5;j++){
      box(wood,x+j,2.03,z-8.75,.086,3.96,.14);
      box(color,x+j,2.82,z-8.62,.85,1.54,.11);
      lights.bush('#ffdf92',x+j,2.23,z-8.52,.09);
    }
    for(const side of [-1,1]){
      disk(color,x+5.7*side,.49,z+2,.53,.87);
      bush('#326036',x+5.7*side,1.39,z+2,.74,.88);
      for(let i=-1;i<=1;i++)bush('#f59084',x+5.7*side+i*.31,2,z+2,.22);
    }
    box(wood,x,3.88,z-2,12.6,.18,.21);
    for(let j=-2;j<=2;j++){
      disk(wood,x+j*2.2,3.51,z-2,.029,.8);
      add(new ConeGeometry(1,1,10),brass,x+j*2.2,3.04,z-2,.54,.55,.54);
      lights.bush('#ffebc2',x+j*2.2,2.84,z-2,.26,.19);
    }
    box(wood,x,.53,z-7,10,1,1.4);
    box(cream,x,1.09,z-7,10.35,.14,1.65);
    for(let i=-4;i<=4;i++){
      disk(i%2?color:cream,x+i,1.28,z-7,.29,.23);
      bush(i%2?'#ef8031':'#87b646',x+i,1.45,z-7,.26,.15);
      lights.bush(i%2?'#ff8e56':'#ffe5a0',x+i*1.42,3.42,z+2.9,.29,.42);
    }
    roof(x,4.5,z-2.7,14.4,13,color);
    for(const side of [-1,1])for(const d of [-6,3])disk(wood,x+side*6,2.27,z+d,.21,4.54);
    for(let j=-1;j<=1;j++){
      const tx=x+4*j;
      disk(wood,tx,.53,z-1,.17,.9);
      box(wood,tx,.92,z-1,1.6,.15,1.25);
      box(cream,tx,1,z-1,.86,.025,1.23);
      for(const side of [-1,1]){
        box(color,tx,.39,z-1+side,.66,.34,.6);
        box(wood,tx,.75,z-1+side*1.32,.66,.9,.09);
      }
      if(j)disk(white,tx,1.04,z-1,.26,.05);
    }
  }
  box('#efd6ae',-481,.06,644,20,.06,24);
  box('#f5e2bc',-479,.06,656,56,.065,6);
  box(wood,-481,.63,647.4,8,1.18,1.3);
  box(cream,-481,1.27,647.4,8.4,.13,1.51);
  box(teal,-484,1.56,647.4,1,.58,.1);
  for(let i=-8;i<=8;i++)box(i%2?wood:teal,-481+i*.43,.64,646.72,.25,1.04,.06);
  for(let i=-4;i<=4;i++){
    box(wood,-481+i*.91,1.87,649.6,.86,3.6,.18);
    for(let j=0;j<3;j++){
      box(teal,-481+i*.91,1.28+j*.8,649.45,.73,.59,.1);
      box(brass,-481+i*.91,1.28+j*.8,649.37,.19,.1,.06);
    }
    lights.bush('#ffde89',-481+i*1.55,3.59,643,.23,.37);
  }
  for(const side of [-1,1]){
    disk(brass,-481+side*5,.62,646,.69,1.1);
    bush('#195a4a',-481+side*5,1.83,646,.85,1.3);
  }
  roof(-481,5.36,646,20,13,tile);
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      const x=-481+side*8,z=646+end*5;
      disk(teal,x,2.68,z,.31,5.36);
      for(const y of [.45,4.92])disk(brass,x,y,z,.46,.43);
    }
    const x=-481+side*18;
    disk(cream,x,.23,645,6.1,.36);
    disk('#22bbcb',x,.43,645,5.7,.11);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      bush(j%2?'#ca4a70':'#ffb56b',x+5.86*Math.sin(a),.57,645+5.86*Math.cos(a),.53);
    }
    disk(wood,x,1.28,645,.35,2);
    disk(cream,x,2.29,645,1.85,.17);
    lights.bush('#ffdb83',x,2.81,645,.5);
  }
  for(const {x,z,color,id} of rooms){
    box('#ebbf83',x,.055,z-3,12,.09,18);
    box(cream,x,2,z+6,12,4,.26);
    roof(x,4.16,z,13.8,14,color);
    for(const s of [-1,1]){
      box(cream,x+s*6,2,z,.26,4,12);
      box(cream,x+s*3.6,2,z-6,4.8,4,.26);
      box(wood,x+s*3.6,2.1,z-6.17,3.26,2.24,.13);
      for(const pane of [-1,1])box('#76bac5',x+s*3.6+pane*.76,2.1,z-6.25,1.4,1.98,.045);
      lights.bush('#ffdd90',x+s*1.51,2.6,z-6.27,.22,.36);
      palm(x+s*6.9,z-4,5.8);
    }
    box(wood,x+2,.39,z+2.8,3.2,.65,3.8);
    box(white,x+2,.81,z+2.8,3.2,.34,3.8);
    box(color,x+2,1,z+1.84,3.25,.11,1.97);
    for(const dx of [1.26,2.74])box(cream,x+dx,1.12,z+4,1.23,.26,.73);
    box(wood,x-5,1.51,z+2,1.3,3,4);
    box(wood,x+2,1.25,z+4.83,3.6,2.42,.19);
    for(let i=0;i<7;i++)box(color,x+.5+i*.5,1.52,z+4.71,.46,1.44,.14);
    for(const dx of [-.48,4.5]){
      box(wood,x+dx,.53,z+4.25,1.06,.94,1.2);
      box(cream,x+dx,.71,z+3.62,.91,.29,.07);
      disk(brass,x+dx,1.27,z+4.25,.063,.61);
      lights.disk('#ffdc9b',x+dx,1.72,z+4.25,.36,.51);
    }
    for(let j=0;j<4;j++){
      box(j%2?wood:color,x-4.31,1.52,z+.53+j*.97,.11,2.87,.92);
      box(brass,x-4.21,1.47,z+.92+j*.97,.07,.64,.065);
    }
    box(wood,x-2.58,2.41,z+5.81,3.65,2.23,.12);
    box(color,x-2.58,2.41,z+5.72,3.39,1.99,.13);
    disk(brass,x-2,2.76,z+5.6,.48,.06,Math.PI/2);
    for(let i=0;i<6;i++)bush(i%2?'#598f82':'#408184',x-4+i*.58,1.85,z+5.59,.55,.38+.24*Math.cos(i));
    box(wood,x+5.79,2.4,z, .14,2.52,4.6);
    box('#97d2d7',x+5.69,2.4,z,.12,2.27,4.37);
    for(const s of [-1,1]){
      box(color,x+5.53,2,z+s*2.08,.25,3.7,.76);
      box(cream,x+5.5,1.79,z+s*2.08,.32,.22,.81);
    }
    if(id==='garden'){
      for(let j=0;j<3;j++){
        const tx=x-4.8+j*.97;
        disk(color,tx,.44,z-3,.43,.76);
        bush('#27854f',tx,1.34,z-3,.63,1.12-.25*j);
        bush('#ff8b93',tx,2.32-.25*j,z-3,.35);
      }
    }else if(id==='suite'){
      box(wood,x-3.7,.72,z-3,3,1.35,1);
      box(teal,x-3.7,1.92,z-3.23,1.52,1.01,.14);
      for(let j=0;j<9;j++)lights.bush('#ffe4ae',x+Math.cos(j)*2.3,3.65,z+Math.sin(j)*2.3,.1,.17);
    }else{
      for(const dx of [.28,3.72])for(const dz of [1,4.6])disk(wood,x+dx,1.95,z+dz,.082,3.87);
      box(cream,x+2,3.6,z+2.8,3.68,.16,3.85);
      box(color,x-3.4,.59,z-3,3.4,.85,1.4);
      box(cream,x-3.4,1.21,z-3.6,3.4,.65,.3);
    }
    disk(color,x,.13,z-1.6,2.38,.05);
  }
  return [finish(),lights.finish()];
}

function Staff({session}){
  const guests=useMemo(()=>batch(true,[180,360,240],true),[]);
  useEffect(()=>()=>guests.dispose(),[guests]);
  const last=useRef(-1);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock,o=p.order;
    if(!inResort(p.x,p.z,75)||Math.abs(last.current-t)<.04)return;
    last.current=t;
    guests.update(api=>{
      const age=t-(o?.start??t);
      for(const [i,site] of restaurants.entries()){
        const {x,z,color}=site;
        const active=o?.site===site&&['serve','eat'].includes(o.phase);
        const u=active?Math.max(0,Math.min(1,(age-1)/3,(8-age)/3)):0;
        person(api,{x:x+1.45,y:.11,z:z-5.8+4.65*u,yaw:Math.PI+u*.96,walking:u>0&&u<1,reach:u},i,t,true,'server');
        person(api,{x:x-2,y:.1,z:z-8,yaw:Math.PI,reach:.5+.47*Math.sin(t*3)},i+1,t,true,'chef');
        for(const s of [-1,1]){
          person(api,{x:x+4*s,y:.11,z,phase:'ride',yaw:0},3*i+(s+1),t,true);
          person(api,{x:x+4*s,y:.11,z:z-2,phase:'ride',yaw:Math.PI},3*i+(s+2),t,true);
        }
        if(active&&age>1){
          const place=Math.max(0,Math.min(1,age-4));
          api.origin(x+(1-place)*1.22,1.08+.13*(1-place),z-1-(1-place)*(4.2-4.2*u),0);
          api.ball(white,0,0,0,.31,.04,.31);
          if(i===2){
            api.box(o.key==='tea'?color:brass,0,.2,0,.18,.38,.18);
            api.rod(white,0,.31,0,.05,.6,0,.018);
          }else{
            api.ball(i?tile:cream,0,.09,0,.228,.112,.2);
            for(const s of [-1,1])api.ball('#65b448',s*.18,.11,.06,.065);
          }
        }
      }
      const hand=o?.phase==='key'?Math.sin(Math.PI*Math.min(1,age/2.2)):0;
      person(api,{x:lobby.x,z:648.26,y:.1,yaw:0,reach:hand},2,t,true,'reception');
      if(hand){
        api.origin(lobby.x,1.47,647.93-1.43*Math.min(1,age/1.85),0);
        api.box(brass,0,0,0,.27,.17,.04);
      }
      for(let i=0;i<9;i++){
        const a=i*2.8+t*.059;
        person(api,{x:-480+27*Math.sin(a),z:628+2*Math.cos(a),yaw:Math.atan2(-27*Math.cos(a),2*Math.sin(a)),y:.12,walking:true},i,t,false);
      }
    });
  });
  return <>{guests.meshes.map(m=><primitive key={m.uuid} object={m}/>)}</>;
}

function RoomDoor({room,session}){
  const door=useRef();
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    const open=car.roomKey===room.id&&Math.hypot(p.x-room.x,p.z-room.z+6)<4;
    door.current.position.x=room.x+(open?2.48:0);
  });
  return <>
    <mesh ref={door} position={[room.x,1.8,room.z-6]}><boxGeometry args={[2.46,3.62,.15]}/><meshStandardMaterial color={wood}/></mesh>
    <Sign text={room.name} position={[room.x,3.56,room.z-6.27]} rotation={Math.PI} color={room.color} ink={white} width={5.8} height={.87} post={false}/>
  </>;
}
export default function Resort({session}){
  const [model,lights]=useMemo(resortModel,[]);
  const root=useRef();
  useEffect(()=>()=>{model.dispose();lights.dispose()},[model,lights]);
  useFrame(()=>{
    const c=session.current;
    const p=c.onFoot??c;
    root.current.visible=inResort(p.x,p.z,p.ride?.id==='cable'?240:160);
  });
  return <group ref={root}>
    <mesh geometry={model} receiveShadow><meshStandardMaterial vertexColors onBeforeCompile={plantWind} emissive="#201912"/></mesh>
    <mesh geometry={lights}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
    {restaurants.map(s=><React.Fragment key={s.name}>
      <Sign text={s.name.toUpperCase()} position={[s.x,4.18,613.42]} width={7} height={1.16} color={s.color} ink={white} post={false}/>
      <Sign text="GỌI MÓN" position={[s.x,1.42,608]} width={1.8} height={.46} color={teal} ink={white}/>
    </React.Fragment>)}
    <Sign text="SEN RETREAT" position={[-481,4.28,640.15]} rotation={Math.PI} width={12} height={1.56} color={teal} ink={cream} post={false}/>
    <Sign text="LỄ TÂN" position={[-479,1.65,646.7]} rotation={Math.PI} width={2.31} height={.63} color={teal} ink={cream} post={false}/>
    <Sign text="ẨM THỰC  •  SEN RETREAT  →" position={[-531,2,626]} rotation={-Math.PI/2} width={6.5} height={1.03} color={teal} ink={cream}/>
    {rooms.map(room=><RoomDoor key={room.id} room={room} session={session}/>)}
    <NightMarket session={session}/>
    <Staff session={session}/>
  </group>;
}
