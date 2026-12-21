import {Sign} from './yard.jsx';
import WinterCrowd from './winter-crowd.jsx';
import WinterRides from './winter-rides.jsx';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {ConeGeometry,Shape,ExtrudeGeometry} from 'three';
import {staticModel} from './static-model.js';
import {snowPark,pines,prizes,collectSnowStars} from './game/winter.js';

function garden(){
  const {add,box,disk,bush,finish}=staticModel();
  const white='#f4faff',coal='#223346';
  box('#e0efff',0,.045,0,26,.09,28);
  disk('#addbe8',0,.098,0,8,.014);
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36;
    if(Math.abs(Math.sin(a))>.23)bush(i%2?white:'#dae9ff',12*Math.sin(a),.12,13*Math.cos(a),1.22,.25+.45*Math.sin(i*14)**2);
  }
  for(const [x,z,h] of pines){
    disk('#693828',x,.6,z,.22,1.2);
    for(let i=0;i<4;i++){
      const r=h*(.29-.05*i),y=h*(.34+i*.16);
      add(new ConeGeometry(1,1,12),'#125654',x,y,z,r,h*.44,r);
      add(new ConeGeometry(1,1,12),white,x,y+h*.053,z,r*.93,h*.4,r*.93);
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5+i;
        bush(['#cb203f','#ffbd2e','#19aabe'][j%3],x+r*.96*Math.sin(a),y-h*.185,z+r*.96*Math.cos(a),.108);
      }
    }
  }
  for(const x of [-6,6]){
    const z=-11;
    bush(white,x,.79,z,.89);bush(white,x,1.8,z,.64);
    disk(coal,x,2.32,z,.69,.08);disk(coal,x,2.54,z,.42,.47);
    disk('#c41a37',x,1.37,z,.55,.23);
    box('#c41a37',x+.24,1.12,z-.65,.24,.64,.12,.46);
    for(const s of [-1,1]){
      bush(coal,x+s*.21,1.93,z-.55,.062);
      box('#704025',x+s,1.15,z,.06,1.2,.06,0,-s*.99);
    }
    add(new ConeGeometry(), '#fb792b',x,1.75,z-.77,.11,.5,.11,-Math.PI/2);
    for(let j=0;j<3;j++)bush(coal,x,.55+j*.25,z-.83,.078);
  }
  return finish();
}
function star(){
  const path=new Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.21:.45;
    path[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
  }
  return new ExtrudeGeometry(path,{depth:.09,bevelSize:.03,bevelThickness:.02,bevelSegments:1});
}
export default function SnowPark({session,reducedMotion}){
  const model=useMemo(garden,[]),shape=useMemo(star,[]);
  useEffect(()=>()=>{model.dispose();shape.dispose()},[model,shape]);
  const group=useRef(),stars=useRef(),mask=useRef(0);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    const distance=Math.hypot(p.x-snowPark.x,p.z-snowPark.z);
    group.current.visible=distance<135;
    if(distance>80)mask.current=0;
    if(!group.current.visible)return;
    const next=collectSnowStars(car.onFoot,mask.current);
    if(mask.current!==next){
      mask.current=next;
      const n=prizes.filter((_,i)=>next&(1<<i)).length;
      car.notice=n===prizes.length?'Đã nhặt đủ 5 sao tuyết!':`Sao tuyết Hồ Sen · ${n}/5`;
    }else if(distance>18&&/^(Sao tuyết Hồ Sen|Đã nhặt đủ 5 sao tuyết)/.test(car.notice))car.notice='';
    const t=reducedMotion?0:car.datClock;
    stars.current.children.forEach((m,i)=>{
      m.visible=!(next&(1<<i));m.rotation.y=t*1.5;m.position.y=1.15+.16*Math.sin(t*2+i);
    });
  });
  return <group ref={group} position={[snowPark.x,0,snowPark.z]}>
    <WinterRides session={session}/>
    <Sign text="←  13–22  ĐẠI LỘ   •   23–26  CÔNG VIÊN NƯỚC" position={[35,2,4]} width={7.3} height={.9} rotation={Math.PI/2} color="#123c37" ink="#ffda85"/>
    <Sign text="12  CÁP TREO  →" position={[35,1.14,4]} width={4} height={.7} rotation={Math.PI/2} color="#123c37" ink="#ffda85"/>
    <WinterCrowd session={session} reducedMotion={reducedMotion}/>
    <mesh geometry={model} receiveShadow><meshStandardMaterial vertexColors emissive="#152033"/></mesh>
    <group ref={stars}>{prizes.map(([x,z],i)=><mesh key={i} position={[x,1,z]} geometry={shape}>
      <meshStandardMaterial color="#ffcc32" emissive="#e88309"/>
    </mesh>)}</group>
  </group>;
}
