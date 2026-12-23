import React,{useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {WalkerModel} from './dat-people.jsx';
import {staticModel} from './static-model.js';
import {riverX} from './game/ferry.js';
import {pierZ} from './game/river-piers.js';
import {moor,seatX,seatZ,sailSeconds} from './game/skiff.js';

function vest(){
  const {box,finish}=staticModel();
  box('#ff6b17',0,0,0,.417,.42,.324);
  for(const s of [-1,1]){
    box('#ff7e1b',s*.13,.205,0,.11,.09,.3);
    box('#ffe59a',s*.12,.1,0,.08,.066,.334);
    box('#35343b',0,s*.088-.042,0,.43,.036,.344);
  }
  return finish();
}
export function LifeVest({session}){
  const g=useMemo(vest,[]),ref=useRef();
  useFrame(()=>{
    if(session)ref.current.position.y=session.current.skiff?.seat ? .96 : 1.17;
  });
  return <mesh ref={ref} geometry={g} position-y={.96}><meshStandardMaterial vertexColors/></mesh>;
}
function hull(){
  const {box,disk,finish}=staticModel();
  const teal='#0e5b63',ivory='#ffeed4',red='#b6392b';
  box(teal,0,-.18,0,2.64,.65,5.6);
  box('#c9824a',0,.175,0,2.55,.09,5.65);
  for(const s of [-1,1]){
    box(teal,0,-.09,2.96*s,1.95,.5,.5);
    box('#c9824a',0,.18,2.96*s,1.94,.08,.49);
    box(teal,s*1.29,.33,0,.12,.5,5.6);
    box(ivory,s*1.29,.6,0,.16,.09,5.65);
    box(red,s*1.33,.06,0,.07,.12,5.55);
    for(const z of [-2.2,0,2.2])disk('#1e3942',s*1.39,.12,z,.28,.13,0,Math.PI/2);
    for(const z of [-2.45,2.45])disk(teal,s*1.28,.82,z,.04,.52);
    box(ivory,s*1.28,1.07,0,.06,.06,4.94);
    for(const z of [-1.3,0,1.3]){
      box(teal,s*.65,.42,z,.48,.4,.4);
      box('#955633',s*.65,.66,z,.69,.1,.56);
      box('#ad6940',s*.65,.89,z+.25,.69,.42,.08);
    }
  }
  box(teal,0,.65,2.03,.8,.84,.25);
  box('#142f3a',0,1.08,2,.7,.07,.31);
  disk(teal,-1.22,1.5,2.52,.038,2.2);
  box(red,-1.22,2.39,2.83,.04,.4,.65);
  return finish();
}
const seated=()=>({skiffSeat:true});
function Rider({n}){
  return <group position={[seatZ(n),.24,-seatX(n)]}>
    <WalkerModel color={n===1?'#176588':'#673c8a'} index={n} state={seated}/>
    <LifeVest/>
  </group>;
}
export default function SkiffModel({session}){
  const [near,show]=useState(false);
  useFrame(()=>{
    const car=session.current,p=car.onFoot;
    const visible=!!car.skiff||!!p&&Math.abs(p.z-pierZ)<12&&Math.abs(p.x-riverX)<65;
    if(visible!==near)show(visible);
  });
  return near?<Boat session={session}/>:null;
}
function Boat({session}){
  const ref=useRef(),wake=useRef();
  const [manifest,load]=useState(null);
  const [liner,setLiner]=useState(false);
  const geometry=useMemo(hull,[]);
  useFrame(()=>{
    const car=session.current,b=car.skiff,p=car.onFoot;
    const service=!!b?.river&&!b.river.bus;
    if(service!==liner)setLiner(service);
    const count=b?.pilot?b.count:null;
    if(count!==manifest)load(count);
    const model=ref.current;
    model.visible=b?!b.deck&&!b.river?.bus:!!p&&Math.abs(p.z-pierZ)<12&&Math.abs(p.x-riverX)<65;
    if(!model.visible)return;
    const side=b?.side??(p.x<riverX?-1:1);
    model.position.set(b?.x??riverX+side*moor,-.62,(b?.z??pierZ));
    model.rotation.y=b?.yaw??side*Math.PI/2;
    wake.current.visible=b?.phase==='sailing';
    if(wake.current.visible)wake.current.scale.z=b.river?b.wake:b.pilot?Math.abs(b.speed)/5.5:Math.sin(Math.PI*b.elapsed/sailSeconds);
  });
  return <group ref={ref}>
    <mesh geometry={geometry}><meshStandardMaterial vertexColors/></mesh>
    {liner&&<group>
      {[-1,1].map(s=><group key={s}>
        {[-1.95,1.95].map(z=><mesh key={z} position={[1.25*s,1.53,z]}>
          <boxGeometry args={[.055,1.9,.055]}/><meshStandardMaterial color="#ffda78"/>
        </mesh>)}
        <mesh position={[s*1.31,.48,0]}><boxGeometry args={[.08,.22,4.4]}/><meshStandardMaterial color="#ffbe32"/></mesh>
      </group>)}
      <mesh position={[0,2.48,0]}><boxGeometry args={[2.75,.12,4.25]}/><meshStandardMaterial color="#ffbf36"/></mesh>
    </group>}
    <group ref={wake} position={[0,.018,2.9]}>
      {[-1,1].map(s=><group key={s} rotation-y={s*.24}>
        {[0,1,2].map(i=><mesh key={i} position={[s*(1.18-i*.12),0,1.9+i*.24]}>
          <boxGeometry args={[.06,.016,3.8-i*.55]}/><meshBasicMaterial color={i?'#77ccd3':'#e3f4ed'}/>
        </mesh>)}
      </group>)}
    </group>
    {Array.from({length:manifest??2},(_,i)=><Rider key={i} n={i+1}/>)}
    {manifest===null&&<group position={[0,.22,2.47]}><WalkerModel index={0} color="#15476e" state={()=>null}/></group>}
  </group>;
}
