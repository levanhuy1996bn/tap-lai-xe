import {fatimaCourt} from './game/church-grounds.js';
import {churchFinish} from './church-finishes.js';
import {chapelSun} from './game/church-daylight.js';
import {sculpture} from './game/devotional-art.js';
import Stations from './stations.jsx';
import {enclosedNave} from './game/church-view.js';
import GiftShop from './gift-shop.jsx';
import Shrine from './shrine.jsx';
import Preschool from './preschool.jsx';
import ParishHouses from './parish-houses.jsx';
import Grounds from './church-grounds.jsx';
import {Towers} from './church-detail.jsx';
import {ChristmasEnabled,LightBudget} from './season.js';
import Parish from './parish.jsx';
import Christmas from './christmas.jsx';
import {eveningLight} from './game/christmas.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {DoubleSide} from 'three';
import {datHour} from './dat-clock.js';
import {churchModel} from './game/church-model.js';
import {Box,Sign} from './yard.jsx';

function ForecourtStatue({compact}){
  const figure=useMemo(()=>sculpture('mary',compact),[compact]);
  useEffect(()=>()=>figure.dispose(),[figure]);
  return <group position={[0,0,fatimaCourt.z]}>
    <Sign text="ĐỨC MẸ FATIMA" position={[0,2.41,.73]} width={.86} height={.23} post={false} color="#eee3c8" ink="#603e33"/>
    <Sign text="NỮ VƯƠNG HÒA BÌNH" position={[0,2.1,.73]} width={.86} height={.2} post={false} color="#eee3c8" ink="#603e33"/>
    <mesh position={[0,fatimaCourt.base,0]} scale={1.46} geometry={figure}>
    <meshStandardMaterial color="#654838" metalness={.36} roughness={.57}/>
    </mesh>
  </group>;
}
function SideStatue({side,compact}){
  const model=useMemo(()=>sculpture(side<0?'joseph':'peter',compact),[side,compact]);
  useEffect(()=>()=>model.dispose(),[model]);
  return <mesh position={[side*3.74,1.293,-20.77]} rotation-y={-side*.14} scale={1.18} geometry={model}>
    <meshStandardMaterial vertexColors side={DoubleSide} roughness={.71}/>
  </mesh>;
}
function Interior({site,compact,finish}){
  const [hall,flames]=useMemo(()=>churchModel(site,true,null,compact),[site,compact]);
  useEffect(()=>()=>{hall.dispose();flames.dispose()},[hall,flames]);
  return <>
    <Stations site={site}/>
    {[-1,1].map(side=><SideStatue key={side} side={side} compact={compact}/>)}
    <mesh geometry={hall} receiveShadow>
      <meshStandardMaterial vertexColors side={DoubleSide} map={finish.map} onBeforeCompile={finish.inside} emissive="#ffc891" emissiveIntensity={.055}/>
    </mesh>
    <mesh geometry={flames}><meshBasicMaterial vertexColors side={DoubleSide} map={finish.glass} onBeforeCompile={finish.panes} toneMapped={false}/></mesh>
    <pointLight color="#ffe1aa" position={[0,4.2,-10]} intensity={55} distance={16}/>
    <pointLight color="#ffdf9a" position={[0,3.6,-18.8]} intensity={27} distance={10}/>
  </>;
}

function Church({site,session,reducedMotion,weather}){
  const compact=React.useContext(LightBudget)!=='normal';
  const enabled=React.useContext(ChristmasEnabled);
  const [decorate,setDecorate]=useState(false);
  const [festive,setFestive]=useState(false);
  const [present,setPresent]=useState(false);
  const [inside,setInside]=useState(false);
  const finish=useMemo(()=>churchFinish(site),[site]);
  useEffect(()=>()=>finish.dispose(),[finish]);
  const modern=site.id==='thien-an';
  const door=site.id==='nam-dinh'?'#49251d':modern?'#325b6b':site.id==='la-vang'?'#8f301d':'#6b3521';
  const [stone,glass]=useMemo(()=>churchModel(site,false,null,compact),[site,compact]);
  const outside=useRef(),doors=useRef(),lights=useRef(),windows=useRef();
  useEffect(()=>()=>{stone.dispose();glass.dispose()},[stone,glass]);
  useFrame(({camera})=>{
    outside.current.visible=!enclosedNave(session.current,camera.position);
    lights.current.visible=outside.current.visible;
    const p=session.current.onFoot??session.current;
    const active=session.current.parish===site;
    const vigil=enabled&&!!session.current.liturgy?.festive;
    const season=session.current.liturgy?.today.season;
    const seasonal=enabled&&(!season||season==='Giáng sinh'||season==='Mùa Vọng'||vigil);
    if(seasonal!==decorate)setDecorate(seasonal);
    if(vigil!==festive)setFestive(vigil);
    const nearby=active||Math.abs(p.x-site.x)<102&&Math.abs(p.z-site.z)<104;
    if(nearby!==present)setPresent(nearby);
    const close=(active&&site.open>0)||Math.abs(p.x-site.x)<site.width+5&&p.z<site.z+(inside?10:8)&&p.z>site.z-26;
    if(inside!==close)setInside(close);
    const hour=datHour(session.current);
    const dusk=eveningLight(hour);
    finish.sun.fromArray(chapelSun(hour,weather==='rain'?.12:weather==='fog'||weather==='snow'?.24:1));
    windows.current.color.setScalar(1+dusk*.65);
    for(const lamp of lights.current.children)lamp.intensity=dusk*(lamp.userData.power??(vigil?144:96));
    for(const door of doors.current.children)
      door.rotation.y=-Math.sign(door.position.x)*1.55*site.open*site.open*(3-2*site.open);
  });
  return <group position={[site.x,site.y,site.z]}>
    {present&&<Parish session={session} site={site} reducedMotion={reducedMotion}/>}
    {inside&&<>
      <Interior site={site} compact={compact} finish={finish}/>
      {decorate&&<Christmas festive={festive} inside site={site} session={session} reducedMotion={reducedMotion}/>}
    </>}
    <group ref={outside}>
    {decorate&&<Christmas festive={festive} site={site} session={session} reducedMotion={reducedMotion}/>}
    <GiftShop site={site} session={session} reducedMotion={reducedMotion}/>
    <Shrine site={site} session={session} reducedMotion={reducedMotion}/>
    <Preschool site={site} session={session} reducedMotion={reducedMotion}/>
    <ParishHouses site={site} session={session} reducedMotion={reducedMotion}/>
    {site.id==='nam-dinh'&&<ForecourtStatue compact={compact}/>}
    <Grounds site={site} session={session} reducedMotion={reducedMotion}/>
    <Towers site={site} session={session} reducedMotion={reducedMotion}/>
    </group>
    <mesh geometry={stone} receiveShadow castShadow>
      <meshStandardMaterial vertexColors side={DoubleSide} map={finish.map} onBeforeCompile={finish.shade} bumpMap={compact?null:finish.map} bumpScale={.022}/>
    </mesh>
    <mesh geometry={glass}><meshBasicMaterial ref={windows} map={finish.glass} onBeforeCompile={finish.panes} vertexColors toneMapped={false}/></mesh>
    <group ref={lights}>{(compact?[0]:[-1,1]).map(s=><pointLight key={s} position={[s*5,5,4.5]} color="#ffc47c" distance={21}/>)}
      {site.id==='nam-dinh'&&<>
        <pointLight position={[0,20,6]} color="#ffe0a5" distance={24} userData={{power:124}}/>
        <pointLight position={[0,4.1,fatimaCourt.z+2.45]} color="#ffe4bc" distance={10} userData={{power:20}}/>
      </>}
    </group>
    <group ref={doors}>{[-1,1].map(s=><group key={s} position={[1.6*s,0,.15]}>
      <group position-x={-.8*s}>
        <Box position={[0,2,0]} size={[1.6,4,.15]} color="#50291d"/>
        {[1,2.95].map(y=><group key={y}>
          <Box position={[0,y,0]} size={[1.32,1.76,.19]} color={modern?"#dbded8":"#995837"}/>
          <Box position={[0,y,0]} size={[1.17,1.59,.21]} color={door}/>
          <Box position={[0,y,0]} size={[.09,1.35,.23]} color={modern?"#95c8d3":"#a46b42"}/>
        </group>)}
        <Box position={[-.59*s,1.3,0]} size={[.086,.57,.34]} color="#ffca67"/>
      </group>
    </group>)}</group>
    <Sign text="Hang đá Đức Mẹ · Sân sau →" position={[7,1.55,11.1]} width={4.5} height={.73} color="#1c4050" ink="#fff2cb"/>
    <Sign text={site.label.toUpperCase()} position={[-11,1.3,60.32]} color="#253837" ink="#ffda8b" width={6.6} height={1.26} fontSize={78} post={false}/>
  </group>;
}
export default function Churches({sites,session,reducedMotion,weather}){
  const [active,setActive]=useState(null);
  const [turn,setTurn]=useState(null);
  useFrame(()=>{
    const p=session.current.onFoot??session.current;
    const next=sites.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<(s===active?205:188))??null;
    if(next!==active)setActive(next);
    const junction=sites.find(({junction:j})=>Math.hypot(j.x-p.x,j.z-p.z)<140)??null;
    if(turn!==junction)setTurn(junction);
  });
  return <>
    {turn&&<group position={[turn.junction.x+turn.junction.dir*9,0,turn.junction.z]}>
      {[-1,1].map(side=><Sign key={side} text={side*turn.junction.dir>0?turn.name+' →':'← '+turn.name}
        position={[0,1.5,side*7]} rotation={side>0?0:Math.PI}
        color="#244e46" ink="#fff4cc" width={4.4} height={1} fontSize={78}/>)}
    </group>}
    {active&&<Church weather={weather} key={active.id} site={active} session={session} reducedMotion={reducedMotion}/>}
  </>;
}
