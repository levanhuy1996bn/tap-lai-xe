import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {MathUtils,Vector3} from 'three';
import {closestHouse,prepareVisits,arrive,moveVisitor} from './game/atlas-visit.js';
import {useEntry} from './game/courtyard.js';
import {travelAlbum} from './game/travel-album.js';
import {places,names,fare,roomChange,bill,roomRate} from './game/atlas.js';
import {corridor,travelFrame} from './game/atlas-motion.js';
import {atlasLand,landmarks,sectionWindow} from './atlas-land.js';
import {Transport} from './tour81.jsx';
import {WalkerModel} from './dat-people.jsx';
import {LivingWater} from './living-water.jsx';
import {RoadGuide} from './road-guide.jsx';
import {Guide} from './atlas-guide.jsx';
import {useScenery,Scenery} from './atlas-models.jsx';
import {Surface,Sky} from './atlas-light.jsx';
import {Environment,Character} from './sen95/preview.jsx';
import hdr from './sen95/park.hdr?url';
import traveler from './sen95/lan.glb?url';
import {LifeVest} from './skiff-model.jsx';

function Rowboat({state}){
 const paddle=useRef(),ring=useRef(),grip=useRef(),point=useMemo(()=>new Vector3(),[]);
 useFrame(()=>{
  const phase=state.s*1.54;
  if(grip.current){
    grip.current.getWorldPosition(point);
    paddle.current.position.copy(paddle.current.parent.worldToLocal(point));
  }
  paddle.current.rotation.x=.46*Math.sin(phase);
  ring.current.scale.setScalar(.22+.64*((state.s%3)/3));
  ring.current.position.z=.5+state.s%3;
 });
 return <group>
  <mesh position-y={.05} scale={[.88,.48,2.89]}><sphereGeometry args={[1,24,12]}/><meshStandardMaterial color="#8b472b"/></mesh>
  {[-1,1].map(side=><mesh key={side} position={[side*.78,.39,0]}><boxGeometry args={[.1,.35,4.6]}/><meshStandardMaterial color="#365955"/></mesh>)}
  <mesh position-y={.38}><boxGeometry args={[1.56,.13,4.32]}/><meshStandardMaterial color="#ac713e"/></mesh>
  {[-1.25,.12,1.33].map((z,i)=><group key={z} position={[i===2?.28:0,.09,z]}>
   <WalkerModel paddleGrip={i===2?grip:null} color={['#f3dfb0','#137f99','#7a574d'][i]} index={i} state={()=>i===2?state.rower:seated}/>
   <LifeVest/>
  </group>)}
  <group ref={paddle} position={[.98,1,1.1]} rotation-z={.32}>
   <mesh position-y={-.47}><cylinderGeometry args={[.028,.028,2.08,8]}/><meshStandardMaterial color="#ad7340"/></mesh>
   <mesh position-y={-1.48}><boxGeometry args={[.22,.57,.047]}/><meshStandardMaterial color="#70452e"/></mesh>
  </group>
  <mesh ref={ring} rotation-x={-Math.PI/2} position={[1.13,.045,0]}><ringGeometry args={[.92,1,22]}/><meshBasicMaterial transparent opacity={.64} color="#dcfff6"/></mesh>
 </group>
}
const seated={skiffSeat:true};
function Terrain({route,night,state,models}){
 const base=useMemo(()=>atlasLand(route),[route]);
 const {props,sites}=useMemo(()=>{
   const sites=models?[]:null;
   const props=landmarks(route,night,sites);
   if(sites)prepareVisits(state,sites);
   return {props,sites};
 },[route,night,models,state]);
 const windows=useMemo(()=>[sectionWindow(props),sectionWindow(props.userData.leaves)],[props]);
 useFrame(({scene})=>{
   for(const update of windows)update(state.s,scene.fog?.far??182,state.speed);
 });
 useEffect(()=>()=>base?.dispose(),[base]);
 useEffect(()=>()=>{props.userData.leaves?.dispose();props.dispose()},[props]);
 return <>
  {models&&<Scenery models={models} state={state} sites={sites}/>}
  {base&&<mesh receiveShadow geometry={base}><Surface/></mesh>}
  {props.userData.leaves&&<mesh receiveShadow geometry={props.userData.leaves}><meshStandardMaterial vertexColors side={2}/></mesh>}
  <mesh receiveShadow castShadow geometry={props}><Surface stone/></mesh>

 </>;
}
function Cabin(){
 return <group>
   <mesh><boxGeometry args={[2,1.94,2.3]}/><meshStandardMaterial color="#345868" metalness={.25} roughness={.23}/></mesh>
   {[-1,1].map(side=><group key={side}>
     <mesh position={[side*1,0,0]}><boxGeometry args={[.08,2.04,.1]}/><meshStandardMaterial color="#271f1c"/></mesh>
     {[-1,1].map(end=><mesh key={end} position={[side,0,1.15*end]}><boxGeometry args={[.1,2,.1]}/><meshStandardMaterial color="#991e24"/></mesh>)}
   </group>)}
   <mesh position-y={-.71}><boxGeometry args={[2.13,.68,2.45]}/><meshStandardMaterial color="#b82322"/></mesh>
   <mesh position-y={1}><boxGeometry args={[2.23,.18,2.5]}/><meshStandardMaterial color="#ede6cc"/></mesh>
   <mesh position-y={1.65}><boxGeometry args={[.13,1.28,.22]}/><meshStandardMaterial color="#22252c"/></mesh>
   <mesh position-y={2.28}><boxGeometry args={[.34,.18,1.15]}/><meshStandardMaterial color="#3c3c3c"/></mesh>
 </group>;
}

function View({sections,index,visit,models,route:r,state:a,keys,report,playing,auto,weather,night,snap}){
 const focus=useRef();
 const visitor=useRef();
 const actor=useRef(),sun=useRef(),sky=useRef(),mist=useRef();
 const {leg,turn,height,heading,length,walking}=r;
 const mode=leg.mode;
 const air=mode==='air',cable=mode==='cable';
 const view=useMemo(()=>({i:0,m:Math.max(0,['road','rail','air','sea'].indexOf(mode)),car:'xforce'}),[mode]);
 useFrame(({camera,clock,gl,scene},dt)=>{
   if(playing&&!visit)travelFrame(r,a,keys.current,dt,auto,weather);
   const s=a.s,p=s/length,z=-s;
   for(const section of sections)if(section.id!==index)section.state.s=s+section.offset;
   a.pose.x=turn(s)+a.offset;a.pose.z=-s;a.pose.facing=heading(s);a.pose.distance=s;a.pose.stride=s*5.3;a.pose.moving=a.speed>.15;
   a.rower.stroke=s*1.54;
   const y=height(s)+(air?2+28*((r.incoming&&p<.5)||(r.outgoing&&p>=.5)?1:Math.sin(Math.PI*p)):cable?6+14*p:mode==='rail'?1.08:mode==='sea'?.72:0);
   const x=turn(s)+a.offset;
   a.x=x;a.z=z;a.yaw=heading(s);
   actor.current.position.set(x,y,z);
   actor.current.rotation.set(Math.atan((height(s+1)-height(s-1))/2),heading(s),r.water?.03*Math.sin(clock.elapsedTime*2):0,'YXZ');
   focus.current.position.set(x,y,z-8);
   sun.current.position.set(x+28,y+36,z-1);
   sun.current.target=focus.current;
   const dark=r.inside(s);
   const target=dark?.32:night?.46:weather==='clear'?2.66:1.32;
   sun.current.intensity=MathUtils.damp(sun.current.intensity,target,5,dt);
   const follow=walking?4.8:air?19:mode==='sea'?18:r.cave?6.7:cable?9:8;
   const lift=r.cave?2.34:walking?2.07:air?6.5:mode==='sea'?6.7:cable?2.48:3.36;
   const sideView=cable?-4.8:mode==='sea'&&!r.cave?-6.5:0;
   camera.position.set(turn(s-follow)+a.offset*.8+sideView,y+lift+Math.max(0,height(s-follow)-height(s)),z+follow);
   const ahead=sideView?1.4:walking?3:5;
   camera.lookAt(turn(s+ahead)+a.offset*.8,y+(walking?1.1:cable?0:1),z-ahead);
   if(visit&&visitor.current){
     const {lot,p}=visit;
     visit.entry=moveVisitor(lot,p,playing?keys.current:{},dt)??{z:-1.15};
     const floor=lot.y+.16+(p.lotLift||0);
     visitor.current.position.set(p.x,floor,p.z);
     visitor.current.rotation.y=p.facing;
     const boom=p.lotClimb?.46:p.lotUpper?Math.max(.22,.08-visit.entry.z):visit.entry.z<1.3?Math.max(.25,Math.min(1.78,.95-visit.entry.z)):2.64;
     camera.position.set(p.x-lot.s*boom,floor+(p.lotClimb?2.38:2.19),p.z+lot.c*boom);
     camera.lookAt(p.x+lot.s*.6,floor+1.1,p.z-lot.c*.6);
     focus.current.position.set(p.x,floor,p.z);
     sun.current.position.set(p.x+13,floor+32,p.z+7);
   }
   const fov=visit?76:51;
   if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
   mist.current.far=weather==='fog'?55:weather==='rain'?108:camera.aspect<.85?116:182;
   if(clock.elapsedTime-a.last>.12||s===length&&!a.sent){
     report({s,v:a.speed,stamina:a.stamina,dark,left:closestHouse(a,length,-1),right:closestHouse(a,length,1),label:visit?.entry?.label,upper:visit?.p.lotUpper,climbing:!!visit?.p.lotClimb});
     a.last=clock.elapsedTime;
     a.sent=s===length;
   }
   if(snap.current){
     const captured=snap.current;
     snap.current=false;
     gl.render(scene,camera);
     gl.domElement.toBlob(blob=>{
       if(typeof captured==='function'){captured(blob);return}
       if(!blob)return;
       const url=URL.createObjectURL(blob),link=document.createElement('a');
       link.href=url;link.download=(leg.item||places[leg.to].name)+'.jpg';link.click();
       setTimeout(()=>URL.revokeObjectURL(url),3000);
     },'image/jpeg',.89);
   }
 });
 const color=night?'#162440':weather==='clear'?'#c2dbec':'#9caeb5';
 return <>
  <color ref={sky} attach="background" args={[color]}/>
  <fog ref={mist} attach="fog" args={[color,12,182]}/>
  <Sky night={night} weather={weather}/>
  <object3D ref={focus}/>
  <hemisphereLight intensity={night?.65:1.12} color="#fff6e4" groundColor="#779287"/>
  <directionalLight castShadow={!night} shadow-mapSize={[1536,1536]} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-camera-far={100} shadow-normalBias={.026} shadow-radius={3} ref={sun} position={[38,52,27]} color={night?'#a9caff':'#ffe4b3'}/>
  {sections.map(({id,route,state,offset})=><group key={id} position-z={offset}>
    <Terrain models={models} route={route} night={night} state={state}/>
    {id!==index&&(route.water||route.bridge||['port','bay','delta'].includes(route.type))&&
      <mesh position={[0,route.bridge?-3.4:route.water?-.59:-.42,-route.length/2]} rotation-x={-Math.PI/2}>
        <planeGeometry args={[520,route.length+4]}/><meshStandardMaterial color="#277384"/>
      </mesh>}
  </group>)}
  {(r.water||r.bridge||['port','bay','delta'].includes(r.type))&&
    <LivingWater mode={r.cave||mode==='row'?3:1} boat={a} at={[0,r.bridge?-3.4:r.water?(mode==='row'?0:-.59):-.42,-length/2]} size={[520,length+350]}/>}
  {walking&&<Guide route={r} state={a}/>}
  {visit&&<group ref={visitor}>
    <Character teal lan url={traveler} session={{current:{onFoot:visit.p}}}>
      <WalkerModel state={()=>visit.p} color="#13868b" index={2}/>
    </Character>
    <pointLight color="#fff3d6" position={[0,2.64,0]} intensity={6} distance={7}/>
  </group>}
  <group ref={actor} visible={!visit||!walking}>
   {walking?<Character teal lan url={traveler} session={{current:{onFoot:a.pose}}}><WalkerModel state={()=>a.pose} color="#13868b" index={2}/></Character>:mode==='row'?<Rowboat state={a}/>:cable?
    <Cabin/>:
    <Transport t={view} mode={view.m} travel={a}/>}
   {(night||r.cave)&&<pointLight color="#ffdba1" position={[0,2,-4]} intensity={48} distance={18}/>}
  </group>
 </>;
}
function RoadOverlay({route,info,offset}){
 const {turn,length}=route;
 const points=[];
 for(let i=-10;i<=40;i++){
   const at=info.s+i*2;
   if(at>length)break;
   points.push([60+(turn(at)-turn(info.s))*1.55,84-i*2.2]);
 }
 const speed=Math.round(info.v*3.6);
 const delta=route.heading(info.s)-route.heading(Math.min(length,info.s+24));
 return <>
 <div className="atlas-guidance">
  <b>{length-info.s<10?'⚑':Math.abs(delta)<.074?'↑':delta>0?'↱':'↰'}</b>
  <span>{Math.ceil(length-info.s)} m<small>{route.leg.item||places[route.leg.to].name}</small></span>
 </div>
 <div className="atlas-dials" aria-hidden="true">
   <svg viewBox="0 0 120 120">
     <polyline points={points.join(' ')} stroke="#497578" fill="none" strokeWidth="17"/>
     <polyline points={points.join(' ')} stroke="#ffcc47" fill="none" strokeWidth="4"/>
     <path d="M0 -10L7 8L0 5L-7 8Z" fill="#56eff1" stroke="white" transform={'translate('+(60+offset*1.55)+' 84) rotate('+(-route.heading(info.s)*57.296)+')'}/>
   </svg>
   <svg viewBox="0 0 120 120">
     <circle cx="60" cy="60" r="53" strokeWidth="6" fill="none" stroke="#4fedef" pathLength="100" strokeDasharray={speed+' 100'} transform="rotate(135 60 60)"/>
     <text x="60" y="66" fontSize="38">{speed}</text><text x="60" y="87" fontSize="13">km/h</text>
   </svg>
 </div></>;
}

export default function Trip({trip,save,exit,warning,albumOwner}){
 const models=useScenery();
 const [visit,setVisit]=useState(null);
 const [photo,setPhoto]=useState('');
 const [busy,setBusy]=useState(false);
 const {legs,index}=trip,leg=legs[index];
 // Keep at most three terrain sections alive. The next becomes current without remounting.
 const stream=useMemo(()=>new Map(),[legs]);
 const sections=useMemo(()=>{
   function get(id){
     if(!stream.has(id)){
       const route=corridor(legs,id);
       stream.set(id,{id,route,state:{s:id===index?trip.progress*route.length:0,
         offset:route.leg.mode==='road'?1.85:0,speed:0,stamina:id===index?trip.stamina??100:100,
         pose:{},rower:{skiffSeat:true},last:-1}});
     }
     return stream.get(id);
   }
   const current=get(index),all=[{...current,offset:0}];
   if(current.route.incoming){
     const prev=get(index-1);
     all.unshift({...prev,offset:prev.route.length});
   }
   if(current.route.outgoing)all.push({...get(index+1),offset:-current.route.length});
   for(const id of stream.keys())if(!all.some(s=>s.id===id))stream.delete(id);
   return all;
 },[stream,index,legs]);
 const {route,state}=sections.find(s=>s.id===index);
 const keys=useRef({}),snap=useRef(false);
 const [info,report]=useState({s:state.s,v:0,stamina:state.stamina});
 const [weather,setWeather]=useState(trip.weather??'clear'),[night,setNight]=useState(trip.night??(route.type==='lantern'));
 const [auto,setAuto]=useState(false);
 const [step,setStep]=useState(trip.progress?'go':route.water?'ticket':'ready');
 const marker=Math.floor(info.s/6)*6;
 const guide=useMemo(()=>leg.mode==='road'?{
   route:{heightAt:(_,z)=>route.height(-z)},
   points:Array.from({length:Math.min(77,Math.floor(route.length-marker)+1)},(_,i)=>({x:route.turn(marker+i)+1.85,z:-marker-i}))
 }:null,[route,marker,leg]);
 const end=info.s>=route.length,playing=step==='go'&&!end;
 const place=places[leg.to],next=legs[index+1];
 const progress=info.s/route.length;
 const checkpoints=route.cave?['Bến thuyền','Hang tối','Thung nước','Hang sáng','Bến về']:
   route.trail?['Bãi đỗ','Dốc đá','Điểm nghỉ','Sống núi','Đài ngắm cảnh']:null;
 function checkpoint(){
   save({...trip,night,weather,stamina:state.stamina,progress:state.s/route.length},state.s>=route.length?leg.to:null);
 }
 useEffect(()=>{
   const handle=e=>{
     if(visit&&e.code==='Enter'){
       e.preventDefault();e.stopPropagation();
       if(e.type==='keydown'&&!e.repeat)useEntry(visit.entry,visit.p);
       return;
     }
     if(!['KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code)||e.target.tagName==='SELECT')return;
     if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
     e.stopPropagation();e.preventDefault();keys.current[e.code]=e.type==='keydown';
   };
   const blur=()=>{keys.current={};state.speed=0;setAuto(false)};
   window.addEventListener('keydown',handle,true);window.addEventListener('keyup',handle,true);
   window.addEventListener('blur',blur);
   return ()=>{
     window.removeEventListener('keydown',handle,true);window.removeEventListener('keyup',handle,true);window.removeEventListener('blur',blur);
   };
 },[state,visit]);
 const bucket=Math.floor(progress*20);
 useEffect(()=>{if(bucket)checkpoint()},[bucket,night,weather,info.stamina===0]);
 const cost=bill(trip);
 function changeRoom(action){
   const changed=roomChange({...trip,progress:state.s/route.length},action);
   if(changed.room==='used'){
     setNight(false);
     state.stamina=100;
     report({...info,stamina:100});
   }
   save(changed);
 }
 const seamless=route.outgoing&&trip.room!=='reserved'&&trip.room!=='used';
 useEffect(()=>{
   if(end&&seamless&&!busy)nextLeg(true);
 },[end,seamless,busy]);
 function nextLeg(rolling=false){
   if(next){
     const onward=stream.get(index+1)?.state;
     if(onward){
       onward.s=0;onward.speed=rolling===true?state.speed:0;
       onward.offset=state.offset;onward.last=-1;
     }
     if(rolling!==true)keys.current={};
     snap.current=false;
     report({s:0,v:onward?.speed??0,stamina:100});
     setStep(rolling===true?'go':['row','sea'].includes(next.mode)?'ticket':'ready');
     if(rolling!==true)setAuto(false);
     save({legs,index:index+1,nights:(trip.nights??0)+(trip.room==='used'?1:0),progress:0,night,weather},leg.to);
   }
   else {save(null,leg.to);exit()}
 }
 return <section className={playing&&guide?"atlas-trip driving-atlas":"atlas-trip"} aria-label="Hành trình mô phỏng">
  <Canvas shadows camera={{fov:51,near:.04,far:260}} dpr={[1,1.4]}>
    {!night&&<Environment url={hdr}/>}
    <View visit={visit} models={models} sections={sections} index={index} route={route} state={state} {...{keys,report,playing,auto,weather,night,snap}}/>
    {!visit&&guide&&<RoadGuide {...guide} dim={night}/>}
  </Canvas>
  {!visit&&playing&&guide&&<RoadOverlay route={route} info={info} offset={state.offset}/>}
  <header>
    <button disabled={busy} onClick={()=>{checkpoint();exit()}}>‹ Lưu và về bản đồ</button>
    <strong>{index+1}/{legs.length} · {leg.item===names[leg.mode]?place.name:leg.item||place.name} · {names[leg.mode]}</strong>
    <select aria-label="Thời tiết" value={weather} onChange={e=>setWeather(e.target.value)}><option value="clear">Nắng</option><option value="rain">Âm u</option><option value="fog">Sương</option></select>
    <button onClick={()=>setNight(!night)}>{night?'Ban ngày':'Ban đêm'}</button>
    <button disabled={busy} onClick={()=>snap.current=true}>Chụp ảnh</button>
    <button disabled={busy} onClick={()=>{
      setBusy(true);
      setPhoto('');
      snap.current=async image=>{
        try{
          if(!image?.size)throw Error('empty');
          await travelAlbum(albumOwner,'add',{image,city:place.name,place:leg.item||place.name,date:Date.now(),atlas:leg.to});
          setPhoto('Đã lưu · '+place.name);
        }catch(e){setPhoto(e.message==='full'?'Album đầy':'Không lưu được ảnh')}
        finally{setBusy(false)}
      };
    }}>Lưu vào album</button>
  </header>
  {photo&&<button className="atlas-photo" role="status" onClick={()=>setPhoto('')}>{photo} ×</button>}
  {!(end&&seamless)&&(!playing||!info.stamina)&&<div className="atlas-stop">
    <strong>{end?'Đã đến '+(leg.item||place.name):leg.item||places[leg.from].name+' → '+place.name}</strong>
    {(end||step==='ready')&&<details className="atlas-bill" open={end&&trip.room==='reserved'}>
      <summary>Lưu trú · Chi phí tạm tính {cost.total} điểm</summary>
      <p>Di chuyển đến chặng này {cost.transport} · Phòng {cost.rooms*roomRate} · Hoàn {cost.refund}. Mô phỏng, không trừ ví.</p>
      {trip.room==='used'?<p>Đã nghỉ qua đêm tại {place.name}</p>:trip.room==='reserved'?<>
        <button onClick={()=>changeRoom('cancel')}>Hủy phòng · Hoàn {roomRate} điểm</button>
        {end&&<button onClick={()=>changeRoom('stay')}>Nghỉ đến sáng</button>}
      </>:<button onClick={()=>changeRoom('book')}>Đặt một đêm tại {place.name} · {roomRate} điểm</button>}
    </details>}
    {end?<button disabled={busy||trip.room==='reserved'} className="atlas-start" onClick={nextLeg}>{next?'Đi tiếp · '+names[next.mode]+' → '+places[next.to].name:'Hoàn tất'}</button>:
     !info.stamina?<button onClick={()=>{state.stamina=100;report({...info,stamina:100})}}>Nghỉ và tiếp nước</button>:
     step==='ticket'?<><p>Vé mô phỏng · {fare(leg)} điểm · Không trừ tiền</p><button onClick={()=>setStep('vest')}>Nhận vé</button></>:
     step==='vest'?<button onClick={()=>setStep('ready')}>Mặc áo phao</button>:
     <><p>{route.walking?'Đi theo lối mòn và nghỉ khi hết sức.':'W để tiến, A/D để đổi hướng, S để phanh. Có thể bật tự đi.'}</p>
      <button className="atlas-start" onClick={()=>setStep('go')}>Khởi hành</button>
      <button onClick={()=>{setAuto(true);setStep('go')}}>Tự đi</button></>}
  </div>}
  <footer>
    <span hidden={playing&&!!guide&&!warning}>{warning?'Chưa lưu được':checkpoints?.[Math.min(4,Math.floor(progress*5))]||Math.round(info.v*3.6)+' km/h'} · {Math.ceil(route.length-info.s)} m</span>
    <progress hidden={playing&&!!guide} aria-label="Tiến độ chặng" value={progress} max="1"/>
    {route.walking&&<span>Sức {Math.ceil(info.stamina)}%</span>}
    {playing&&models&&(visit||info.left||info.right)&&<div className="visit-buttons">
      {visit?<><span>{info.climbing?'Cầu thang':info.upper?'Tầng 2':'Thăm nhà'}</span>
        {info.label&&<button onClick={()=>useEntry(visit.entry,visit.p)}>{info.label}</button>}
        <button onClick={()=>{keys.current={};setVisit(null)}}>Về tuyến</button></>:
        [info.left,info.right].map((lot,i)=>lot&&<button key={i} onClick={()=>{
          keys.current={};state.speed=0;setAuto(false);
          setVisit({lot,p:arrive(lot)});
        }}>{i?'Ghé nhà bên phải':'Ghé nhà bên trái'}</button>)}
    </div>}
    {playing&&<div className="atlas-row">
      {['KeyA','KeyW','KeyS','KeyD'].map((code,i)=><button key={code} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current[code]=true}} onLostPointerCapture={()=>keys.current[code]=false}>{['←','Tiến',visit?'Lùi':'Phanh','→'][i]}</button>)}
      {!visit&&<><button aria-pressed={auto} onClick={()=>setAuto(!auto)}>{auto?'Tắt tự đi':'Tự đi'}</button>
      <button onClick={()=>{state.speed=0;setStep('ready');setAuto(false);checkpoint()}}>Nghỉ</button></>}
    </div>}
  </footer>
 </section>;
}
