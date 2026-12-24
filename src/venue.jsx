import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import Neighbors from './neighbors.jsx';
import {loadDrivingSettings} from './driving-settings.js';
import {streetAudio} from './game/street-audio.js';
import {guests} from './game/lake-life.js';

const ivory='#fff1d0',oak='#995430',coal='#20333e',brass='#e7a34b';
const themes={flats:'#386c91',cafe:'#216353',mall:'#824e76',karaoke:'#604497',bar:'#993a63',garage:'#275b79',energy:'#207870',hospital:'#3897a6',school:'#ce7945'};
function furniture(kind,detail){
  const {box,disk,bush,finish}=staticModel();
  const club=kind==='bar'||kind==='karaoke',shop=['mall','mart','market','night'].includes(kind);
  const color=themes[kind]??'#9e4e36',wood=club?coal:oak;
  box(club?'#34243e':'#e6b981',0,-.1,0,8,.2,6);
  for(let i=-5;i<=5;i++)box(wood,0,.002,i*.52,8,.004,.015);
  box(club?'#211934':'#ffe3be',0,1.65,-3,8,3.3,.1);
  box(color,-4,1.65,0,.12,3.3,6);
  box(color,.15,.49,-1.3,5.3,.98,.88);
  box(wood,.15,1,-1.3,5.5,.12,1);
  for(let i=-11;i<=11;i++)box(brass,.15+i*.22,.49,-.848,.034,.79,.04);
  box(coal,1.8,1.26,-1.26,.61,.42,.09);
  box('#88dcce',1.8,1.27,-1.207,.55,.31,.015);
  for(const x of [-2.25,2.25]){
    for(const y of [.98,1.61,2.24]){
      box(wood,x,y,-2.74,2.5,.09,.41);
      for(let i=0;i<6;i+=detail?1:2){
        const tint=[color,brass,ivory,'#59ad93'][i%4],u=x-1+i*.4;
        if(kind==='flats'){
          box('#547483',u,y+.27,-2.68,.38,.51,.31);
          box(ivory,u,y+.29,-2.51,.23,.08,.025);
          box(coal,u,y+.41,-2.51,.28,.028,.025);
        }else if(shop)box(tint,u,y+.24,-2.7,.29,.38,.3);
        else{
          disk(tint,u,y+.2,-2.7,.108,.31);
          disk(brass,u,y+.39,-2.7,.05,.11);
        }
      }
    }
  }
  if(kind==='karaoke'){
    box(coal,-3.89,1.85,0,.1,1.54,2.6);
    for(let i=0;i<11;i++)box(i%2?brass:ivory,-3.81,1.88,(i-5)*.2,.06,.24+.75*Math.abs(Math.sin(i)),.12);
    disk(coal,-2,1.09,1.1,.045,.42);
    bush('#afafc2',-2,1.32,1.1,.095);
  }
  if(kind==='bar')for(const z of [-2,-1,0,1,2]){
    box('#ff6694',-3.87,1.62,z,.07,2.85,.11,.18);
  }
  if(kind==='hospital'){
    for(const w of [.23,.88])box('#d84443',0,2.22,-2.87,w,1.11-w,.1);
  }else{
    box(color,0,2.35,-2.87,1.65,1.05,.08);
    for(let i=-4;i<=4;i++)box(ivory,i*.15,2.33,-2.8,.08,.16+.55*Math.abs(Math.cos(i*2)),.04);
  }
  for(const x of [-2.3,0,2.3]){
    disk(coal,x,3.1,-1.2,.018,.7);
    disk(brass,x,2.76,-1.2,.27,.22);
    disk(ivory,x,2.63,-1.2,.23,.05);
  }
  disk(oak,-3.45,.3,-1.85,.31,.6);
  for(let i=0;i<5;i++)bush(i%2?'#408456':'#86bd59',-3.45+Math.sin(i)*.23,.91+i*.15,-1.85,.25,.47);
  if(kind==='garage'||kind==='energy'){
    for(let i=0;i<3;i++)disk(coal,-2,.16+i*.32,1,.66,.31);
    box(color,2,.56,1,1.6,1.12,.82);
    for(let i=0;i<4;i++)box(ivory,2,.2+i*.24,1.42,1.29,.04,.05);
  }else for(const x of [-2,2]){
    disk(wood,x,.39,1.38,.1,.78);
    disk(club?color:ivory,x,.81,1.38,.63,.09);
    for(const side of [-1,1]){
      const seat=x+side*.98;
      box(wood,seat,.26,1.38,.46,.52,.45);
      box(color,seat,.54,1.38,.56,.12,.56);
      box(color,seat+side*.26,.79,1.38,.09,.56,.56);
      if(kind==='flats')box(ivory,x+side*.32,.87,1.38,.24,.025,.34);
      else disk(ivory,x+side*.32,.87,1.38,.155,.028);
    }
    if(detail&&kind!=='flats')for(const side of [-1,1]){
      box('#758291',x+side*.32,.884,1.61,.19,.018,.025);
      disk('#bd6844',x+side*.32,.905,1.38,.092,.047);
    }
    disk(brass,x,.96,1.38,.085,.22);
    bush('#5a9360',x,1.13,1.38,.13);
  }
  return finish();
}

function guestsAt(kind,hour,low){
  const people=[];
  function add(role,x,z,angle,style){
    people.push({job:{role},pose:{x,z,angle},style,ground:0,distance:0});
  }
  add('seller',0,-2.02,Math.PI/2,2);
  add('buyer',0,-.43,-Math.PI/2,9);
  if(!['garage','energy'].includes(kind)){
    const busy=guests(kind,hour)>=5||kind==='cafe'&&(hour<10||hour>=15);
    for(const x of busy&&!low?[-2,2]:[-2]){
      add('coffee',x-.98,1.38,0,x+7);
      add('diner',x+.98,1.38,Math.PI,x+13);
    }
  }
  return {current:{neighbors:people,datClock:0}};
}

function Scene({kind,hour,low,order,near}){
  const night=hour>=18||hour<6,club=kind==='bar'||kind==='karaoke';
  const cast=useMemo(()=>guestsAt(kind,hour,low),[kind,hour,low]);
  const geometry=useMemo(()=>furniture(kind,near),[kind,near]);
  const cup=useRef(),card=useRef(),flash=useRef(),time=useRef(0);
  useEffect(()=>{time.current=0},[order]);
  useFrame(({camera,clock},dt)=>{
    time.current+=dt;
    const t=time.current;
    const scale=Math.max(1,1.48/camera.aspect);
    const zoom=(near?.57:1)*scale;
    const blend=1-Math.exp(-6*dt);
    camera.position.x+=(2.2*zoom-camera.position.x)*blend;
    camera.position.y+=(1.1+4.65*zoom-camera.position.y)*blend;
    camera.position.z+=((near?-1:0)+8.1*zoom-camera.position.z)*blend;
    camera.lookAt(0,1,near?-1.22:0);
    if(flash.current)flash.current.intensity=5+2*Math.sin(clock.elapsedTime*3);
    card.current.visible=!!order&&t<1;
    card.current.position.z=-.84-.67*Math.min(1,t);
    cup.current.visible=!!order&&t>=1;
    cup.current.position.z=-1.62+.72*Math.min(1,Math.max(0,t-1));
  });
  return <>
    <color attach="background" args={[club?'#251732':night?'#2e394b':'#eddebf']}/>
    <hemisphereLight intensity={night?1.05:1.95} groundColor="#c8a07b"/>
    <directionalLight position={[3,6,4]} intensity={1.6}/>
    <pointLight position={[0,2.5,-1]} color="#ffbe69" intensity={6} distance={5}/>
    {club&&<pointLight ref={flash} position={[-2,2,1]} color="#ec4cff" distance={6}/>}
    <mesh geometry={geometry}><meshStandardMaterial vertexColors/></mesh>
    <Neighbors session={cast} low indoor/>
    <mesh ref={card} position={[.3,1.1,-1]}><boxGeometry args={[.25,.025,.16]}/><meshStandardMaterial color="#39bd95"/></mesh>
    <mesh ref={cup} position={[-.25,1.24,-1]}><cylinderGeometry args={[.15,.11,.36,16]}/><meshStandardMaterial color="#ffbf55"/></mesh>
  </>;
}

export function CounterRoom({kind,hour,order}){
  const [near,zoom]=useState(false);
  const [settings]=useState(loadDrivingSettings);
  const audio=useRef();
  useEffect(()=>{
    if(!window.AudioContext||!settings.ambientVolume||!settings.roadVolume)return;
    const ctx=new AudioContext(),gain=ctx.createGain();
    gain.gain.value=.5*settings.ambientVolume*settings.roadVolume/10000;
    gain.connect(ctx.destination);
    const mixer=streetAudio(ctx,gain,gain);
    const type=['bar','karaoke','cafe','market','night','walk'].includes(kind)?kind:'mall';
    const scene={hour,settings:{...settings,radioStation:'off'},
      route:{cityLots:[{x:0,z:0,type}]},biome:'city'};
    const timer=setInterval(()=>mixer.update(scene,{x:0,z:0,yaw:0}),100);
    audio.current={ctx,gain};
    return ()=>{clearInterval(timer);audio.current=null;ctx.close()};
  },[kind,hour,settings]);
  useEffect(()=>{
    if(!order||!audio.current)return;
    const {ctx,gain}=audio.current;
    for(const [i,hz] of [660,990].entries()){
      const osc=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime+i*.12;
      osc.frequency.value=hz;
      env.gain.setValueAtTime(.18,t);
      env.gain.exponentialRampToValueAtTime(.001,t+.23);
      osc.connect(env).connect(gain);osc.start(t);osc.stop(t+.24);
    }
  },[order]);
  return <div className="venue">
    <div className="inside-scene"><Canvas dpr={[1,1.25]} camera={{position:[2.2,5.75,8.1],fov:37}}>
      <Scene kind={kind} hour={hour} low={settings.quality==='low'} order={order} near={near}/>
    </Canvas></div>
    <button type="button" onClick={()=>zoom(!near)}>{near?'Xem toàn cảnh':'Nhìn gần quầy'}</button>
  </div>;
}
