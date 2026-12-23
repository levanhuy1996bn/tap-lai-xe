import {rideParked} from './game/park-hours.js';
import React,{useEffect,useMemo,useRef,useContext} from 'react';
import {useFrame} from '@react-three/fiber';
import {batch} from './primitive-batch.js';
import {LightBudget} from './season.js';
import {snowPark,ridePose} from './game/winter.js';
import {guestAtCounter} from './game/winter-tickets.js';
import {counters,entrance,stationPoint} from './game/winter-guests.js';
import {parkPlaces} from './game/park-guide.js';
import {Sign} from './yard.jsx';

const coats=['#b32842','#3b67a4','#e48a37','#2b8676','#79519a','#de6680','#447587','#8f394e','#397746'];
const navy='#1a3147',cream='#fff3d9',gold='#ffd15e',red='#bc2944';
export function person(api,p,i,time,close,role){
  const {origin,ball,rod,box}=api;
  const staff=!!role,coat=staff?navy:coats[i%coats.length],trim=staff?gold:i%2?cream:red;
  const skin=['#f0bd95','#c68d6e','#ffdab5'][i%3];
  const sit=p.phase==='ride'&&!p.ski;
  const stride=p.skating?.48*Math.sin(3*time+i):p.walking?Math.sin(8*time+i):0;
  const lean=p.inspect??0;
  const crouch=lean*(p.binding?.57:.17);
  const h=sit?.54:.85+(i%4)*.026+.035*Math.abs(stride)-crouch;
  const breath=Math.sin(time*2+i)*.012;
  origin(p.x,p.y,p.z,p.yaw,-lean*.19);
  ball(coat,0,h+.23,0,.235,.363,.18);
  ball(skin,0,h+.696+breath,-.022,.147,.184,.144);
  ball(trim,0,h+.805+breath,0,.164,.133,.16);
  if(close){
    ball(trim,0,h+.5,0,.196,.07,.181);
    if(staff){
      box(gold,0,h+.77,-.14,.3,.03,.18);
      box(cream,-.096,h+.347,-.166,.1,.07,.018);
    }else{
      ball(cream,0,h+.955+breath,0,.058);
      box(trim,-.099,h+.338,-.166,.084,.29,.055,0,.03);
    }
    for(const s of [-1,1])ball(navy,s*.053,h+.705+breath,-.153,.015,.02,.012);
  }
  for(const s of [-1,1]){
    const x=s*.105,step=stride*s;
    const knee=sit?-.37:-.045+.16*step-.53*crouch,foot=sit?-.42:.3*step;
    const level=sit?.52:h*.5+.09*Math.max(0,step);
    rod(navy,x,h,0,x,level,knee,.092);
    rod(navy,x,level,knee,x,.09,foot,.077);
    box('#282833',x,.07,foot-.04,.157,.14,.26);
    if(p.skating)box(cream,x,.006,foot-.04,.041,.046,.34);
    if(p.ski)box(trim,x,.016,0,.135,.045,1.88);
    const reach=lean||s===(role==='cashier'||role==='checker'?-1:1)?p.reach??0:0;
    const hand=p.swim?1.26+.25*Math.cos(8*time+i)*s:p.inspect?1.06-.12*lean-crouch:sit?.72:h-.14+.48*reach+.07*step;
    const forward=p.swim?-.35-.4*step:p.inspect?-.12-.64*lean:sit?-.43:-.1-.48*reach-.21*step;
    if((sit&&p.clap)||p.cue){
      const spread=p.cue?.42:.074+.15*(1+Math.sin(time*(19+i%4)+i));
      const y=p.cue?1.28+.72*p.cue:.76+.32*p.clap;
      rod(coat,s*.205,h+.4,0,s*.31,h+.19,-.2,.083);
      rod(coat,s*.31,h+.19,-.2,s*spread,y,-.49,.074);
      ball(skin,s*spread,y,-.49,.096);
      continue;
    }
    const arm=s*(p.skating?.53:.26);
    rod(coat,s*.205,h+.4,0,arm,hand,forward,.083);
    ball(trim,arm,hand,forward,.09);
    if(reach>.45&&p.phase==='ticket')box(gold,s*.26,hand+.05,forward-.085,.16,.025,.21);
  }
}

// A platform attendant remains beside the loading bay between checks.
function inspectRide(api,p,clock,draw){
  const ride=p.ride;
  if(!ride||ride.id==='cable'||ride.height==null)return;
  const {phase,checked,lock,id}=ride;
  const ski=id==='ski',age=clock-ride.start;
  const reach=phase==='check'?Math.sin(Math.PI*(age-2.48)/1.57):phase==='release'?
    Math.sin(Math.PI*(age-ride.releaseAt)/1.35):0;
  const x=p.x-snowPark.x,z=p.z-snowPark.z,y=ride.height;
  if(ride.inside){
    api.origin(x,y,z,p.yaw);
    // Lap straps close over the rider's knees. Skis use two binding clips.
    for(const s of [-1,1]){
      if(ski){
        api.box(navy,.16*s,.056,0,.136,.12,.33);
        api.box(checked?'#54f29b':gold,.16*s,.14,-.086,.15,.045+.035*(1-lock),.065);
      }else{
        api.box('#263c55',s*.12,.54,-.24,.21,.17,.45);
        api.rod(navy,s*.37,.4,.06,s*(.36-.31*lock),.68,-.32,.047);
        api.box(gold,s*(.36-.31*lock),.68,-.32,.1,.087,.072);
      }
    }
    if(!ski)api.ball(checked?'#45fa8e':'#ff9936',.05,.73,-.32,.029);
  }
  if(phase==='ride')return;
  const seat=ridePose(id,phase==='release'||phase==='exit'?1:0);
  const f=phase==='board'?Math.min(1,age/2.48):phase==='ready'?Math.max(0,(5-age)/.95):
    phase==='exit'?Math.min(1,(ride.releaseAt+4-age)/2.65):1;
  const right=1.6*(1-f)+.48,front=1.02+.63*(1-f);
  const c=Math.cos(seat.yaw),s=Math.sin(seat.yaw);
  const staffZ=seat.z-s*right-c*front;
  const floor=ski?Math.max(.15,8.18-staffZ*16/84):id==='train'?3.46:Math.max(.15,seat.y-.45);
  draw({x:seat.x+c*right-s*front,z:staffZ,y:floor,
    yaw:seat.yaw+Math.PI-Math.atan2(right,front-.28),binding:ski,
    walking:f<1,inspect:Math.max(0,reach),reach},6,'inspector');
}

function booth({origin,box,ball},r){
  origin(r.x,0,r.z,r.angle);
  box(navy,-5,.14,-5,2.65,.16,1.95);
  box(red,-5,1.35,-4.14,2.6,2.45,.12);
  box(red,-5,.58,-5.82,2.6,.96,.18);
  box(cream,-5,1.1,-5.84,2.8,.12,.52);
  box(navy,-5.82,1.29,-5.84,.37,.28,.19);
  for(const s of [-1,1]){
    box(red,-5+s*1.24,1.36,-5,.13,2.55,1.88);
    box(cream,-5+s*1.24,1.36,-5.94,.14,2.55,.08);
    for(let j=0;j<4;j++){
      box(navy,-5+s*.66,.54,-6.75-j*1.32,.07,.94,.07);
      ball(gold,-5+s*.66,1,-6.75-j*1.32,.076);
    }
    box(red,-5+s*.66,.86,-8.73,.05,.078,4);
  }
  box(navy,-5,2.49,-5,3.1,.44,2.25);
  box('#f0f7ff',-5,2.78,-5,3.22,.18,2.44);
  for(let j=0;j<11;j++)ball(gold,-6.43+j*.285,2.27,-6.14,.06);
  if(r===entrance)return;
  box(navy,2.35,.62,-1.27,1,.99,.54);
  box(cream,2.35,1.14,-1.27,1.1,.08,.63);
  for(let i=0;i<3;i++)ball([red,gold,'#1abc82'][i],2.12+i*.22,1.2,-1.27,.074);
  box(navy,-2.57,.64,-2.5,.18,1.12,.24);
  box(gold,-2.57,1.24,-2.5,.32,.13,.38);
  if(r.id==='train'){
    box(navy,5.7,3.28,1.57,10.3,.36,1.38);
    for(const x of [.57,9.6])for(let i=0;i<16;i++){
      const height=.25+i*.21;
      box(i%2?cream:navy,x,height/2,-3.05+i*.26,1.23,height,.27);
    }
    for(const x of [2,5,8,10])box(navy,x,1.59,1.6,.2,3.18,.2);
  }
}
const snowCounters=counters.filter(r=>!r.zone&&!r.lane&&!r.wildlife);
export default function WinterCrowd({session,reducedMotion,stations=snowCounters,zone}){
  const counters=stations;
  const signs=useRef(new Map());
  const compact=useContext(LightBudget)!=='normal';
  const water=!!stations[0]?.lane;
  const stalls=useMemo(()=>{
    const model=batch(false,water?[220,160,1]:zone?[110,80,1]:[560,360,1]);
    model.update(api=>counters.forEach(r=>booth(api,r)));
    return model;
  },[stations,zone,water]);
  const people=useMemo(()=>batch(true,water?[240,760,460]:zone?[120,380,220]:[1400,2700,1200],compact),[compact,zone,water]);
  const last=useRef(-Infinity);
  useEffect(()=>()=>stalls.dispose(),[stalls]);
  useEffect(()=>()=>people.dispose(),[people]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    const x=p.x-snowPark.x,z=p.z-snowPark.z;
    const far=zone?Math.abs(p.z-zone.z)>85||Math.abs(x-counters[0].x)>135:Math.hypot(x,z)>135;
    if(far){
      if(last.current!==-Infinity)people.update(()=>{});
      last.current=-Infinity;
      return;
    }
    if(!counters.some(r=>r.id===p.ride?.id)&&Math.abs(t-last.current)<(compact?.06:.03))return;
    last.current=t;
    people.update(api=>{
      function draw(pos,i,role){
        const d=Math.hypot(pos.x-x,pos.z-z);
        if(d>(compact?43:85))return;
        person(api,pos,i,reducedMotion?0:t,d<(compact?12:24),role);
      }
      if(!zone)for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5+t*.39,radius=5.7+.56*Math.sin(3*a);
        draw({x:radius*Math.sin(a),z:radius*Math.cos(a),yaw:a-Math.PI/2,y:.14,skating:true},i+3);
      }
      if(p.ride&&counters.some(r=>r.id===p.ride.id))inspectRide(api,p,t,draw);
      counters.forEach((r,j)=>{
        const closed=rideParked(r.id,car);
        const sign=signs.current.get(r.id);
        if(sign){sign.children[0].visible=!closed;sign.children[1].visible=closed}
        if(closed){
          api.origin(r.x,0,r.z,r.angle);
          api.box(red,-5,1.04,-6.28,1.62,.21,.09);
          for(const dx of [-.55,0,.55])api.box(cream,-5+dx,1.04,-6.34,.18,.23,.02,.32);
          draw({...stationPoint(r,-2,-1.94),yaw:r.angle,inspect:.65},j+1,'checker');
          return;
        }
        let payment=0;
        for(let i=0;i<5*r.seats;i++){
          const pos=guestAtCounter(r,i,t,p.admission);
          if(!pos||r.id==='cable'&&(pos.phase==='ride'||pos.phase==='board'))continue;
          if(pos.phase==='ticket')payment=pos.reach;
          pos.ski=r.id==='ski'&&pos.phase==='ride';
          draw(pos,i+7*j);
        }
        const q=p.admission?.id===r.id?p.admission:null;
        const scan=q?.stage==='scan',pay=q?.stage==='exchange';
        const u=q?.motion??0;
        const reach=Math.sin(Math.PI*(scan?u:(u*2)%1));
        if(pay)payment=reach;
        if(r!==entrance){
        draw({...stationPoint(r,-2,-1.94),yaw:r.angle,reach:scan?reach:.14},j+1,'checker');
        api.origin(r.x,0,r.z,r.angle);
        api.ball(q?.stage==='enter'||scan&&u>.62?'#5bff91':'#ff5242',-2.57,1.32,-2.5,.08);
        }
        if(pay||scan){
          api.origin(r.x,0,r.z,r.angle);
          const money=pay&&u<.5;
          const progress=scan?u:money?u*2:2-2*u;
          const z=(scan?-3:-6.45)+.21+progress*.82;
          const y=1.08+.24*reach;
          api.box(money?'#45b987':gold,scan?-2.22:-5.22,y,z,.22,.025,.14);
          api.box(money?cream:navy,scan?-2.27:-5.27,y+.015,z,.034,.008,.14);
          if(scan)api.ball(u>.62?'#57ff97':gold,-2.27,1.36,-2.37,.065);
        }
        draw({...stationPoint(r,-5,-5.19,.22),yaw:r.angle,reach:payment},j,'cashier');
        if(r===entrance)return;
        const boarding=t%r.period<5;
        draw({...stationPoint(r,2.35,-1.95),reach:boarding?.9:.24+.2*Math.sin(t*1.9)},j,'operator');
        api.origin(r.x,0,r.z,r.angle);
        api.ball(boarding?'#5bff91':'#ff5242',2.35,1.51,-1.27,.127);
      });
    });
  });
  return <>
    {[...stalls.meshes,...people.meshes].map(mesh=><primitive key={mesh.uuid} object={mesh}/>)}
    {counters.map(r=><group key={r.id} position={[r.x,0,r.z]} rotation-y={r.angle}>
      {!r.harbor&&!r.zone&&<Sign text={parkPlaces.find(p=>p.id===r.id).number+'  •  '+r.name}
        position={[-5,r===entrance?4:3.25,-5]} rotation={Math.PI} width={4.85} height={.69} color={navy} ink={gold} post={false}/>}
      {r!==entrance&&<Sign text="SOÁT VÉ" position={[-2.55,2.31,-1.7]} rotation={Math.PI} width={1.78} height={.45} color={navy} ink={cream} post={false}/>}
      {r===entrance&&<Sign text="24 TRÒ  •  KHÔNG GIỚI HẠN" position={[-5,3.24,-5]} rotation={Math.PI} width={4.7} height={.72} color={navy} ink={cream} post={false}/>}
      <group ref={node=>{if(node)signs.current.set(r.id,node);else signs.current.delete(r.id)}}>
      <Sign text={r.harbor?'DU THUYỀN · 30.000 ₫':r===entrance?'TRỌN GÓI · 300.000 ₫':r.id==='cable'?'CÁP TREO · 50.000 ₫':'QUẦY VÉ · 10.000 ₫'}  position={[-5,2.49,-6.15]} rotation={Math.PI} width={2.65} height={.44} color={navy} ink={cream} post={false}/>
        <group visible={false}><Sign text="TẠM ĐÓNG" position={[-5,2.49,-6.15]} rotation={Math.PI} width={2.65} height={.44} color={red} ink={cream} post={false}/></group>
      </group>
    </group>)}
  </>;
}
