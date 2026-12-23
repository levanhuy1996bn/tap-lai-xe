import {sway as plantWind} from './tree-wind.js';
import React,{useMemo,useRef,useEffect,useContext} from 'react';
import {useFrame} from '@react-three/fiber';
import {ConeGeometry,TorusGeometry,SphereGeometry} from 'three';
import {Sign} from './yard.jsx';
import {staticModel} from './static-model.js';
import {batch} from './primitive-batch.js';
import {datHour} from './dat-clock.js';
import {LightBudget} from './season.js';
import {reserveAnimal} from './reserve-animals.js';
import {reserveGround,originalHabitat} from './reserve-land.js';
import {reserves,wildlife,safari,exhibits,dolphinShow,dolphinPose,performance,feeders,feeding} from './game/wildlife.js';
import {snowPark} from './game/winter.js';
import WinterCrowd,{person} from './winter-crowd.jsx';
import {animal,swimmer} from './wildlife-animals.js';

const cream='#fff3cc',teal='#104f50',wood='#965a37',navy='#123655',coral='#f67559';
const sides=[-1,1],gates=[safari];
function grounds(){
  const m=staticModel('tagged'),{box,bush,disk,add}=m;
  function tree(x,z,h){
    disk(wood,x,h*.38,z,.19,h*.76);
    for(let i=0;i<3;i++)m.treeCrown(['#27764b','#409655','#81b845'][i],x+.65*Math.sin(i*3.5),h*(.73+i*.13),z+.65*Math.cos(i*3.5),1.86-i*.27,1.47);
  }
  box('#70ac68',0,.036,738,34,.086,198);
  box('#eac68b',0,.075,639,7,.08,26);
  box('#f2d9a6',20,.062,628,46,.084,5);
  box('#fff0ce',0,.106,726,7.4,.065,168);
  for(let j=0;j<83;j++)box('#cfb489',0,.145,644+j*2,7.3,.018,.055);
  box('#dba76a',0,.1,650,32,.072,13);
  for(const s of sides){
    box(teal,s*8.8,1,657,15.8,2,.36);
    box('#265c3a',s*16.7,1,746,.47,2,180);
    box(wood,s*3.55,2.87,656.9,.51,5.54,.61);
    box(cream,s*3.55,1,656.9,.76,1.9,.85);
    for(let i=0;i<19;i++)tree(s*15.6,646+i*9.8,4.6+Math.sin(i)*1.2);
    for(let j=0;j<9;j++){
      const x=s*(2.2+j*1.58);
      bush('#368352',x,1.96,657,.98,.52);
      bush(j%2?coral:'#ffd45c',x,2.26,656.7,.35);
    }
  }
  box(teal,0,5.45,657,14,1.8,1);
  box('#e9a649',0,6.48,657,15,.28,1.65);
  add(new TorusGeometry(3.35,.23,6,28,Math.PI),cream,0,1.28,657,1,1,1);
  for(const {s,z,i} of feeders){
    box(teal,s*3.53,.86,z,.34,.69,1.23);
    box('#f4ad3c',s*3.53,1.23,z,.4,.12,1.31);
    box(cream,s*3.32,.94,z,.1,.22,.6);
    if(i<8)box(wood,s*4.18,.94,z,.76,.25,1.33);
  }
  for(const e of exhibits){
    const {x,z,i}=e,s=Math.sign(x);
    box(['#bfad73','#d4bf6e','#abc560','#c89d62','#7cb358','#9bb95f','#64cfc6','#afd9e2'][i],x,.108,z,12.5,.08,20);
    for(const k of sides){
      box('#866440',x,.56,z+10*k,12.6,.92,.22);
      for(let j=0;j<7;j++)bush('#4c8844',x-5.4+j*1.8,.94,z+10*k,1.11,.8);
    }
    for(let j=0;j<9;j++){
      const a=j*2.399;
      bush(i===7?'#ebffff':'#8b8270',x+s*(3.7+Math.sin(a)),.35,z+7*Math.cos(a),1.25,1+Math.sin(j)*.78);
      bush('#628d43',x+s*2,.38,z+8.5*Math.cos(a),.62,.56);
      disk(wood,s*3.81,.7,z-10+j*2.5,.1,1.33);
    }
    for(const h of [.45,1.19])box(wood,s*3.81,h,z,.13,.13,20);
    originalHabitat(m,e);
    if(i<6&&i!==3){
      disk('#5abcc4',x,.16,z+6,2.7,.04);
      for(const k of sides)disk(wood,x+k*2,1.93,z-6,.14,3.7);
      add(new ConeGeometry(1,1,8),'#c08136',x,4.42,z-6,4.1,1.63,3.7);
    }
    if(i===4)for(let j=0;j<15;j++)disk('#568b36',x-4+.8*Math.sin(j),2,z-7+j,.083,4+j%4);
  }
  // Aquarium arcade, tinted glass, luminous coral and skylight ribs.
  box('#215064',0,.135,778,33,.08,38);
  box('#518c92',0,.18,778,6.7,.025,38);
  box(navy,0,7,778,33,.35,38);
  for(const s of sides){
    box('#09507e',s*14,3.4,778,.4,7,38);
    for(const end of sides)box('#0d6483',s*8.75,3.4,778+18.9*end,10.6,7,.28);
    box('#d8c48e',s*9,.35,778,11,.45,38);
    for(let i=0;i<47;i++){
      const x=s*(5.2+6*Math.sin(i*4.1)**2),z=760+i*.77;
      bush('#677386',x,.55,z,.84,.8);
      const c=[coral,'#ffae51','#c586e7','#33d0ae'][i%4];
      for(let j=-1;j<=1;j++)add(new SphereGeometry(1,6,4),c,x+j*.26,1,z,.14,.56+.27*Math.cos(j+i),.15,0,-j*.51);
    }
    for(let j=0;j<=8;j++){
      const z=759+j*4.75;
      box(navy,s*3.47,2.03,z,.27,4,.38);
      box('#78ebed',s*3.29,2.03,z,.05,4,.09);
      if(s>0)add(new TorusGeometry(3.45,.165,6,24,Math.PI),cream,0,3.46,z,1,.88,1);
    }
  }
  box('#cededb',0,.13,804,33,.12,11);
  box('#12a4bf',0,.28,821,29,.48,24);
  for(const s of sides){
    box(cream,s*14.63,.36,821,.34,.64,24);
    for(let j=0;j<4;j++){
      box(j%2?'#268db1':navy,s*9.5,.36+j*.19,807-j*1.42,10,.48+j*.38,1.28);
      box(cream,s*9.5,.63+j*.38,807-j*1.42,10,.08,1.22);
    }
    box(cream,s*14,3.15,830,.56,6,.56);
    add(new ConeGeometry(1,1,6),s<0?coral:'#2295ae',s*9,7.3,832,9,3,5.3);
  }
  box(teal,-2.5,2,835,28,4,.44);
  box(cream,0,.41,809,30,.55,.3);
  box(cream,0,.42,832,29,.62,2.1);
  return m.finish();
}
function reef(api,t,car){
  const meals=[feeding(feeders[8],car),feeding(feeders[9],car)];
  for(const s of sides)for(let i=0;i<24;i++){
    const a=i*.59+t*(i<4?.32:.61),type=i===0?'shark':i===1?'ray':i<4?'turtle':'clown';
    const x=s*(8.6+2.6*Math.cos(a)),z=778+(i<4?14:11)*Math.sin(a);
    const mix=i>=4?(meals[s<0?0:1]?.blend??0):0;
    api.origin(x+(s*(5+.84*Math.cos(a))-x)*mix,(3.1+1.35*Math.sin(t*.74+i*7))*(1-mix)+(2.4+.74*Math.sin(a))*mix,z+(778+1.74*Math.sin(i*3.4)-z)*mix,Math.atan2(s*2.6*Math.sin(a),-12*Math.cos(a)),.1*Math.sin(a));
    swimmer(api,type,t+i);
  }
  api.origin();
  for(let j=0;j<56;j++)api.ball('#a4f4f8',j%2?5.5:-5.5,.6+(t*.64+j*.69)%5.6,761+j%9*4+.24*Math.sin(j+t),.052);
}
function arena(api,car,t){
  const show=dolphinShow(datHour(car));
  const act=performance(show);
  for(let i=0;i<2;i++){
    const side=i?1:-1;
    if(show.active&&!act.ball){
      api.origin(side*4,5.81,821);
      for(let k=0;k<32;k++){
        const a=k*Math.PI/16,b=a+Math.PI/16;
        api.rod(k%8<4?coral:cream,1.62*Math.cos(a),1.62*Math.sin(a),0,1.62*Math.cos(b),1.62*Math.sin(b),0,.106);
      }
      api.rod(navy,side*1.62,0,0,side*1.62,-5.4,0,.064);
    }
    const pose=dolphinPose(i,t,show);
    api.origin(pose.x,pose.y,pose.z,pose.yaw,pose.pitch);
    swimmer(api,'dolphin',t);
    if(pose.ball){
      api.origin(pose.ball.x,pose.ball.y,pose.ball.z,0,t*4);
      api.ball(i?coral:'#ffc123',0,0,0,.49);
      api.ball(cream,0,0,0,.51,.17,.51);
    }
    api.origin(pose.x,.53,pose.z);
    if(pose.jump<.38)for(let j=0;j<16;j++){
      const a=j*2.4+t;
      api.ball('#c2ffff',Math.cos(a)*.78,Math.abs(Math.sin(a*2))*(pose.jump>0?1.14:.085),Math.sin(a)*.84,.085);
    }
  }
  person(api,{x:1.6*Math.sin(t*.62),y:.74,z:832,yaw:0,cue:act.cue},1,t,true,'trainer');
  if(show.active){
    api.origin();
    for(const s of sides)for(let i=0;i<12;i++){
      const u=i/12;
      api.ball('#a2f5ff',s*(13-4*u),.63+(4+Math.sin(t*3))*4*u*(1-u),828,.11);
    }
  }
}
const schedule='CÁ HEO   •   9h   12h   15h   18h   21h';
export default function Wildlife({session,reducedMotion}){
  const low=useContext(LightBudget)!=='normal';
  const extension=useMemo(reserveGround,[]);
  const land=useMemo(grounds,[]),root=useRef(),last=useRef(-1);
  const animals=useMemo(()=>batch(true,[16,1000,380],true),[]);
  const people=useMemo(()=>batch(true,[250,650,420],true),[]);
  useEffect(()=>()=>{extension.dispose();land.dispose();animals.dispose();people.dispose()},[land,animals,people,extension]);
  useFrame(()=>{
    const c=session.current,p=c.onFoot??c,t=c.datClock;
    root.current.visible=Math.abs(p.x-wildlife.x)<210&&p.z>425&&p.z<1190;
    if(!root.current.visible||Math.abs(t-last.current)<(low?.048:.027))return;
    last.current=t;
    const near=(x,z)=>Math.hypot(p.x-wildlife.x-x,p.z-z)<(low?49:73);
    animals.update(api=>{
      for(const f of feeders){
        if(!near(0,f.z))continue;
        const meal=feeding(f,c);
        if(!meal)continue;
        api.origin();
        for(let k=0;k<7;k++){
          const u=Math.min(1,Math.max(0,(meal.t-.55-k*.066)/.72));
          if(!u||meal.t>3.2+k*.26)continue;
          const fish=f.i>=8;
          api.ball(k%2?'#ff982e':'#91cc43',fish?f.s*(4.75+.24*Math.cos(k)):meal.x+(f.s*4.25-meal.x)*u,
            fish?5.4-3*u:1.26+2*u*(1-u),meal.z+(f.z+.42*Math.sin(k)-meal.z)*u,.085);
        }
      }
      for(const e of exhibits){
        if(!near(e.x,e.z))continue;
        const count=e.i>=6?6:2;
        for(let j=0;j<count;j++){
          const phase=t*(e.i>=6?.36:.21)+j*2.4;
          const x=e.x+1.58*Math.cos(phase),z=e.z+(j-(count-1)/2)*(count===2?6:2.45)+1.43*Math.sin(phase);
          const mix=j===0?(feeding(feeders[e.i],c)?.blend??0):0,s=Math.sign(e.x);
          const target=[6.84,7.49,5.68,5.6,5.38,5.6,5,4.73][e.i];
          const yaw=Math.atan2(Math.sin(phase),-Math.cos(phase));
          const turn=s*Math.PI/2-yaw;
          animal(api,e.i,x+(s*target-x)*mix,z+(e.z-3-z)*mix,yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*mix,
            reducedMotion?0:phase*12,j===0?1:.82,mix);
        }
      }
      for(const e of reserves){
        if(!near(e.x,e.z))continue;
        const count=e.i===9?(low?10:17):e.i===8?(low?6:9):2;
        for(let j=0;j<count;j++)reserveAnimal(api,e,j,reducedMotion?0:t);
      }
      if(near(0,778))reef(api,t,c);
      if(near(0,821))arena(api,c,t);
    });
    people.update(api=>{
      const show=dolphinShow(datHour(c));
      const clap=performance(show).clap;
      for(const e of reserves){
        if(!near(25,e.z))continue;
        for(let n=0;n<2;n++){
          const a=(t+e.i*6+n*11)%24;
          const wait=a>=6&&a<=18;
          person(api,{x:25+e.s*(1.54+n*.75),z:e.z+n*4-2+(a<6?a-6:a>18?18-a:0),
            y:.17,yaw:wait?-e.s*Math.PI/2:a<6?Math.PI:0,walking:!wait},e.i+n,reducedMotion?0:t,true);
        }
      }
      for(const f of feeders){
        if(!near(0,f.z))continue;
        const meal=feeding(f,c);
        if(!meal||meal.player||Math.hypot(p.x-wildlife.x-meal.x,p.z-f.z)<.78)continue;
        const walk=1-Math.min(1,meal.t*2,7-meal.t);
        person(api,{x:meal.x-f.s*walk,z:f.z+walk*(meal.t<1?-1:1),y:.17,yaw:-f.s*Math.PI/2,
          walking:walk>0,reach:Math.max(0,1-Math.abs(meal.t-.8))},f.i,t,true);
      }
      if(near(0,805)&&show.active){
        for(let i=0;i<18;i++){
          const row=1+i%3,s=i%2?1:-1;
          const approach=Math.max(0,1-Math.min(show.time,30-show.time)/(2+i%4));
          const x=s*((6+3*Math.floor(i/6))*(1-approach)+2*approach);
          const z=807-row*1.42-approach*(8+i);
          person(api,{x,z,y:.19+(approach?0:row*.38),yaw:show.time>25&&approach?0:Math.PI,
            walking:!!approach,clap,phase:approach?'walk':'ride'},i%10,reducedMotion?0:t,true);
        }
      }
      // One admission every six seconds. The outward and return lanes meet at the show.
      for(let i=0;i<40;i++){
        const age=((t-15-i*6)%240+240)%240;
        const returning=age>132,watch=age>=108&&!returning;
        const z=watch?807:659+Math.min(age,240-age)*1.36;
        const x=watch?((i%2?1:-1)*(6+Math.floor(i/2)%4*2)):Math.min(1,(z-659)/4)*(returning?1:-1)*(1.7+.48*Math.sin(age*.29));
        if(!near(x,z))continue;
        person(api,{x,z,y:watch?.19:.18,yaw:returning?0:Math.PI,walking:!watch,clap,phase:watch?'ride':'walk'},i%10,reducedMotion?0:t,true);
      }
    });
  });
  return <group ref={root}>
    <group position={[snowPark.x,0,snowPark.z]}><WinterCrowd stations={gates} zone={wildlife} session={session} reducedMotion={reducedMotion}/></group>
    <group position-x={wildlife.x}>
      <mesh geometry={extension} receiveShadow><meshStandardMaterial vertexColors onBeforeCompile={plantWind} emissive="#101820"/></mesh>
      <Sign text="SAFARI   •   LỐI BÊN HỒ" position={[12,2.65,808.6]} rotation={Math.PI} width={6} height={.81} color={teal} ink={cream}/>
      <Sign text="←   SAFARI   •   10 SINH CẢNH" position={[13,2.46,856.8]} rotation={Math.PI} width={6} height={.88} color={teal} ink={cream}/>
      <Sign text="10 SINH CẢNH   •   SAFARI" position={[14,3.7,838]} rotation={Math.PI} width={7.2} height={.94} post={false} color={teal} ink={cream}/>
      <Sign text="THỦY CUNG   •   LỐI RA" position={[14,3.7,838.1]} width={7.2} height={.94} post={false} color={teal} ink={cream}/>
      {reserves.map(e=><group key={e.i} position={[e.x-e.s*19.5,0,e.z]}>
        <Sign text={e.name+'  ·  '+e.habitat} position={[0,2.43,-8.7]} rotation={-e.s*Math.PI/2} width={6.44} height={.86} color={e.i>=8?navy:teal} ink={cream}/>
        {(e.i>=8||[2,5,6].includes(e.i))&&<mesh position={[0,e.i>=8?4:1.75,0]}>
          <boxGeometry args={[.08,e.i>=8?8:3.5,25]}/><meshBasicMaterial color="#70ddff" transparent opacity={e.i>=8?.135:.055} depthWrite={false}/>
        </mesh>}
      </group>)}
      <mesh geometry={land} receiveShadow><meshStandardMaterial vertexColors onBeforeCompile={plantWind} emissive="#101820"/></mesh>
      {[...animals.meshes,...people.meshes].map(m=><primitive key={m.uuid} object={m}/>)}
      <Sign text="27   •   VƯỜN THÚ HỒ SEN" position={[0,5.66,656.42]} rotation={Math.PI} width={12} height={1.22} post={false} color={teal} ink={cream}/>
      <Sign text={schedule} position={[7,2.89,656.4]} rotation={Math.PI} width={7.4} height={.94} color={navy} ink={cream}/>
      <Sign text="27  VƯỜN THÚ  →" position={[9,1.62,630]} rotation={Math.PI/2} width={5.5} height={.83} color={teal} ink={cream}/>
      <Sign text="LỐI RA" position={[0,5.22,657.62]} width={5.5} height={1.06} post={false} color={teal} ink={cream}/>
      {exhibits.map(e=><Sign key={e.i} text={e.name} position={[Math.sign(e.x)*3.87,1.76,e.z-7.5]} rotation={-Math.sign(e.x)*Math.PI/2} width={3.4} height={.65} color={teal} ink={cream}/>)}
      <Sign text="THỦY CUNG   •   VỊNH NGỌC" position={[0,5.55,758.56]} rotation={Math.PI} width={8.4} height={1.08} post={false} color={navy} ink={cream}/>
      {sides.map(s=><mesh key={s} position={[s*3.57,3.49,778]}>
        <boxGeometry args={[.085,6.55,38]}/><meshBasicMaterial color="#32ceff" transparent opacity={.16} depthWrite={false}/>
      </mesh>)}
      <Sign text={schedule} position={[0,4.55,834.58]} rotation={Math.PI} width={16} height={1.7} post={false} color={navy} ink={cream}/>
    </group>
  </group>;
}
