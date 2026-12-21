import {LightBudget} from './season.js';
import {enclosedNave} from './game/church-view.js';
import React,{useEffect,useMemo,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {batch} from './primitive-batch.js';
import {schoolX,schoolZ,schools,classrooms,schoolPlan,schoolSchedule,slidePose,playSide,sandSide} from './game/preschool.js';
import {Sign} from './yard.jsx';

const cream='#fff1d2',wood='#9e6742',yellow='#ffbf45',leaf='#509b67',dark='#253942',blue='#4f91b5';
const sides=[-1,1],tau=2*Math.PI;
const paints=['#ed7864','#58b7a7','#f9b949','#687fc6','#d884b9','#88b85c'];



function building({box,ball,rod},id){
  const [,kind,roof,accent,third]=schools[id];
  const palette=[roof,accent,third];
  const dir=playSide(id),outer=sandSide(id);
  box('#eecf99',0,.048,-2.38,24.7,.084,10.3);
  box('#8ab788',0,.047,6.63,24.93,.083,7.71);
  box('#f6ddae',0,.1,6.4,3.7,.032,8.7);
  box('#ece2c2',0,.086,13.14,23,.046,2.15);
  box('#697476',0,.038,21.18,40,.046,5.4);
  for(let j=-6;j<=6;j++)box(cream,3*j,.065,23.44,1.42,.012,.077);
  for(let i=0;i<7;i++){
    const z=3.42+i;
    if(['nest','cloud','flower','lotus'].includes(kind)){
      const x=i%2?.41:-.41;
      for(let k=0;k<5;k++)ball(palette[i%3],x+.31*Math.cos(k*tau/5),.128,z+.31*Math.sin(k*tau/5),.24,.027,.24);
      ball(cream,x,.14,z,.23,.032,.23);
    }else if(['star','castle','forest'].includes(kind)){
      for(let k=0;k<6;k++)ball(palette[i%3],.34*Math.cos(k*tau/6),.14,z+.34*Math.sin(k*tau/6),.155,.025,.155);
      ball(cream,0,.165,z,.15,.02,.15);
    }else box(paints[i%6],0,.127,z,1.47,.018,.79);
  }
  for(const s of sides){
    const mat=s===dir?third:accent;
    if(['cloud','flower','sun','sail'].includes(kind))ball(mat,s*6,.102,5.78,2.77,.041,3.39);
    else box(mat,s*6,.101,5.78,5.28,.047,6.55);
    box('#f2af73',s*10.12,.1,5.72,2.91,.045,5.97);
  }
  function fence(x,z,length,alongX){
    for(const y of [.36,.86])box(cream,x,y,z,alongX?length:.12,.13,alongX?.12:length);
    for(let i=0;i<25;i++){
      const t=(i-12)*length/25;
      const px=x+(alongX?t:0),pz=z+(alongX?0:t);
      box(paints[i%6],px,.64,pz,alongX?.25:.12,1.13,alongX?.12:.25);
      ball(paints[i%6],px,1.2,pz,.13,.12,.13);
    }
  }
  schoolPlan(id,(x,z,w,d,h,type)=>{
    if(type==='wall'||type==='front')box(cream,x,h/2,z,w,h,d);
    if(type==='fence')fence(x,z,Math.max(w,d),w>d);
    if(type==='gate'){
      box(roof,x,1.44,z,w,h,d);
      ball(accent,x,3.08,z,.32);
    }
    if(type==='table'){
      box(accent,x,h,z,w,.11,d);
      for(const s of sides)for(const k of sides)box(wood,x+s*.59,h/2,z+k*.39,.1,h,.1);
      for(let i=-1;i<2;i++)box(paints[i+2],x+i*.4,.64,z,.24,.07,.32,.04*i);
    }
    if(type==='chair'){
      box(third,x,h/2,z,w,h,d);
      box(roof,x,.55,z+Math.sign(z+3.37)*.23,w,.44,.1);
    }
    if(type==='cot'){
      box(wood,x,.28,z,w,.39,d);
      box(cream,x,.51,z,w,.16,d);
      box(third,x+.23,.625,z,1.41,.12,d);
      ball(cream,x-.68,.64,z,.23,.085,.29);
    }
    if(type==='shelf'){
      box(wood,x,h/2,z,w,h,d);
      for(let j=0;j<3;j++)for(let i=0;i<10;i++)
        box(paints[(i+j)%6],x-.81+i*.18,.22+j*.4,z+.31,.145,.26+.08*(i%2),.16);
    }
    if(type==='sand'){
      box(wood,x,.21,z,w,.35,d);
      box('#efcc90',x,.4,z,w-.35,.09,d-.35);
      for(let j=0;j<9;j++)ball(paints[j%6],x+Math.sin(j*8)*.86,.58,z+Math.cos(j*5),.18);
    }
  });
  for(const s of sides){
    box('#677378',s*6, .041,16.9,10,.04,5.22);
    for(const x of [2,6,10])box(cream,s*x,.072,16.9,.088,.02,5);
    box(yellow,s*6,.074,14.6,9.9,.022,.09);
  }
  box(roof,0,2.96,10.5,4.27,.52,.54);
  box(cream,0,3.66,-3,24.6,.25,10.01);
  box(roof,0,3.83,-3,25.34,.18,10.46);
  for(let i=0;i<3;i++){
    const x=i*8-8,c=palette[i];
    box(c,x,3.07,0,2.46,1.18,.24);
    for(const s of sides){
      box(c,x+s*1.16,1.37,.09,.19,2.74,.38);
      box(c,x+s*2.64,1.82,.14,2.27,2.12,.12);
      for(const face of sides){
        box('#83c8dc',x+s*2.64,1.82,face*.22,2.06,1.89,.09);
        box(cream,x+s*2.64,1.82,face*.29,.095,1.89,.08);
        box(cream,x+s*2.64,2.12,face*.29,2.08,.1,.08);
      }
      box(c,x+s*2.64,.73,.34,2.47,.32,.52);
      for(let j=-3;j<=3;j++){
        ball(leaf,x+s*2.64+j*.31,.95,.45,.22);
        ball(paints[(j+3+i)%6],x+s*2.64+j*.31,1.12,.5,.125);
      }
    }
    box('#427768',x,1.48,-7.12,3.33,1.69,.12);
    for(let j=-2;j<=2;j++){
      box(paints[(j+2+i)%6],x+j*.57,1.55,-7.04,.36,.36,.055,j*.41);
      box(cream,x+j*.57,.135,-3.5,.53,.03,2.64);
    }
    for(let j=0;j<12;j++)ball(paints[j%6],x-3.44+j*.63,3.22,1.99,.34,.38,.21);
    box('#ffefaf',x,3.44,-3.5,2.51,.12,.75);
    function gable(at,y,r,rise,color){
      for(const s of sides)box(color,at+s*r/2,y+rise/2,-3,Math.hypot(r,rise)+.17,.21,10.7,-s*Math.atan2(rise,r));
      for(let j=0;j<10;j++)box(cream,at,y+rise*(j+.5)/10,2,r*2*(1-j/10),rise/10,.18);
    }
    if(kind==='star'||kind==='forest'||kind==='nest'){
      const rise=kind==='forest'?3.7:kind==='nest'?1.42:i===1?3:1.87;
      gable(x,3.96,4.12,rise,c);
      if(kind==='forest')for(const s of sides)gable(x+s*2.43,3.95,1.73,1.51,roof);
      if(kind==='nest')for(let j=-1;j<=1;j++)ball(wood,x+j*.83,4.51,2.16,.31,.31,.09);
      if(kind==='star')for(let j=0;j<5;j++)box(yellow,x,4.84,2.26,.18,1.17,.13,j*Math.PI/5);
    }
    if(kind==='castle'){
      box(c,x,4.46,-3,6.25,.99,10.5);
      for(let j=-3;j<=3;j++)box(c,x+j*.92,5.24,2,.62,.61,.53);
    }
    if(kind==='sail')for(const s of sides)box(c,x+s*1.93,4.94,-3,4.61,.19,10.65,s*.47);
    if(kind==='lotus')for(let j=-9;j<=9;j++)
      box(roof,x+j*.46,4.18+1.61*(1-Math.abs(j/9))**2+.85*(j/9)**8,-3,.5,.41,10.78);
    if(kind==='cloud')for(let j=-2;j<=2;j++)ball(j%2?cream:'#caedf7',x+j*1.25,4.06,1.43,1.55,2.13-.36*Math.abs(j),.91);
    if(kind==='rainbow')for(let j=0;j<5;j++)for(let k=0;k<18;k++){
      const a=(k+.5)*Math.PI/18,r=3.65-j*.42;
      box(paints[j],x+r*Math.cos(a),3.91+r*Math.sin(a),2.12,.46,.68,.38,a);
    }
    if(kind==='flower'||kind==='sun'){
      const r=kind==='sun'?1.75:1.28;
      for(let j=0;j<12;j++){
        const a=j*tau/12;
        ball(kind==='sun'?yellow:palette[(i+1)%3],x+r*Math.cos(a),5.27+r*Math.sin(a),1.54,.65,.75,.39);
      }
      ball(kind==='sun'?wood:yellow,x,5.27,1.81,r*.84,r*.84,.54);
    }
  }
  // A-frame swings, climbing steps and slide aligned with the actor paths.
  for(const x of [4*dir,8*dir])for(const s of sides)rod(roof,x,.11,5.78+s*1.72,x,2.96,5.78,.094);
  rod(accent,3.88*dir,2.96,5.78,8.12*dir,2.96,5.78,.11);
  box(third,-6*dir,1.64,4.03,1.52,.19,1.23);
  for(const s of sides){
    for(const z of [3.56,4.48])rod(roof,-6*dir+s*.66,.12,z,-6*dir+s*.66,3.02,z,.069);
    rod(yellow,-6*dir+s*.53,1.97,4.33,-6*dir+s*.53,.6,7.95,.096);
    rod(roof,-6*dir+s*.53,.11,2.57,-6*dir+s*.53,1.83,3.78,.075);
    box(accent,-6*dir+s*.51,3.31,4,1.32,.16,1.74,-s*.55);
  }
  for(let j=0;j<8;j++)box(roof,-6*dir,.22+j*.2,2.63+j*.15,1.12,.14,.23);
  box(accent,-6*dir,1,6.144,1.08,.14,3.86,0,.355);
  box(roof,-10*outer,.38,5.6,.56,.63,.72);
}

function activity({origin,ball,box,rod},schedule,t,id,cars){
  const dir=playSide(id),outer=sandSide(id);
  const play=schedule.phase==='play',open=schedule.phase!=='closed';
  function person(i,x,y,z,yaw=0,sit=0,gait=0,adult=false,hold=false,contact=null,riding=false){
    const sister=adult&&i===4&&gait===0&&z<0;
    const k=adult?1:.64,skin=['#ecba93','#c78560','#e2a47d'][i%3],shirt=sister?dark:paints[i%6];
    const stride=gait*Math.sin(t*6+i),hip=k*(.82-.55*sit+.032*Math.abs(stride));
    origin(x,y,z,yaw);
    ball(shirt,0,hip+.3*k,0,.229*k,.338*k,.17*k);
    ball(dark,0,hip,0,.19*k,.131*k,.16*k);
    ball(skin,0,hip+.75*k,0,.185*k,.212*k,.181*k);
    ball('#352622',0,hip+.85*k,-.038*k,.197*k,.158*k,.181*k);
    if(sister){
      ball(dark,0,.63,0,.289,.59,.194);
      ball(cream,0,1.35,0,.216,.083,.16);
      ball(cream,0,1.69,0,.191,.085,.19);
      ball(dark,0,1.55,-.13,.223,.299,.135);
      box(yellow,0,1.13,.178,.026,.22,.022);
      box(yellow,0,1.17,.18,.125,.026,.022);
    }
    if(!adult&&!sit)ball(blue,0,hip+.27*k,-.18*k,.19*k,.22*k,.099*k);
    ball('#ae5345',0,hip+.677*k,.172*k,.034*k,.012*k,.012*k);
    for(const s of sides){
      ball(dark,s*.072*k,hip+.747*k,.171*k,.018*k,.021*k,.012*k);
      if(i%2)ball('#352622',s*.19*k,hip+.82*k,-.055*k,.084*k);
      const knee=hip-.36*k*(1-sit),kz=k*(.42*sit+.12*stride*s);
      const foot=k*(.45*sit+.24*stride*s),fy=k*(.084-.15*sit+.16*Math.max(0,-s*stride));
      rod(dark,s*.1*k,hip,0,s*.1*k,knee,kz,.086*k);
      rod(skin,s*.1*k,knee,kz,s*.1*k,fy,foot,.059*k);
      ball(cream,s*.1*k,fy,foot+.034*k,.082*k,.074*k,.144*k);
      if(contact){
        const dx=contact.x-x,dz=contact.z-z;
        const localX=dx*Math.cos(yaw)-dz*Math.sin(yaw);
        if(s*localX>0){
          const localZ=dx*Math.sin(yaw)+dz*Math.cos(yaw);
          rod(shirt,s*.155*k,hip+.47*k,0,localX,.806,localZ,.064*k);
          ball(skin,localX,.806,localZ,.062*k);
          continue;
        }
      }
      if(riding){
        const reach=adult?.33:.43;
        rod(shirt,s*.155*k,hip+.47*k,0,s*.243*k,hip+.236*k,.124,.074*k);
        rod(skin,s*.243*k,hip+.236*k,.124,s*.255*k,hip+.104*k,reach,.051*k);
        ball(skin,s*.255*k,hip+.104*k,reach,.066*k);
        continue;
      }
      const hand=hold?.32*k:.255*k,hy=hip+k*(hold?.57:.046+.19*sit),hz=k*(hold?0:.26*sit-.17*s*stride);
      rod(shirt,s*.155*k,hip+.47*k,0,s*hand,hy,hz,.071*k);
      ball(skin,s*hand,hy,hz,.078*k);
    }
    origin();
  }
  for(const s of sides){
    const x=6*dir+s,angle=play?.59*Math.sin(2.12*t+s):0;
    const z=5.78+2.38*Math.sin(angle),y=2.96-2.38*Math.cos(angle);
    for(const k of sides)rod(dark,x+k*.28,2.96,5.78,x+k*.28,y,z,.019);
    box(yellow,x,y,z,.75,.12,.49,0,-angle);
    if(play)person(s+2,x,y+.067,z,0,1,0,false,true);
  }
  const tilt=play?.23*Math.sin(2.58*t):0;
  box('#e96750',-10*outer,.75,5.6,.5,.14,3.95,0,tilt);
  if(!open)return;
  person(8,1.28,.13,9.57,0,0,0,true);
  if(play){
    const a=slidePose(t);
    person(5,a.x*dir,a.y,a.z,a.yaw*dir,a.sit,1-a.sit);
    for(const s of sides)person(s+5,-10*outer,.84-s*1.59*Math.sin(tilt),5.6+s*1.59*Math.cos(tilt),s>0?Math.PI:0,1);
    person(3,9.18*outer,.45,6.14,1.8*outer,1);
    person(1,-2.7*dir,.12,5.3,-1.3*dir,0,0,true);
  }
  if(schedule.phase==='class'||schedule.phase==='nap'){
    for(let j=0;j<3;j++){
      const x=8*j-8;
      person(j+3,x,.09,-5.91,0,0,0,true);
      if(schedule.phase==='class')for(const s of sides)for(const k of sides)
        person(j+(s+1)+k+1,x+2.48*s,.35,-3.37+k*.93,k>0?Math.PI:0,1);
      else{
        ball('#f3bd98',x+2.02,.81,-6.67,.14);
        box('#d4e9df',x+2.8,.76,-6.67,1.12,.21,.69);
      }
    }
  }
  function rider(i,pair,child){
    const {vehicle:v,bike}=pair;
    const k=child?.64:1,offset=bike?0:child?.38:-.38,dz=child?.49:-.12;
    const x=v.x+offset*Math.cos(v.yaw)+dz*Math.sin(v.yaw);
    const z=v.z-offset*Math.sin(v.yaw)+dz*Math.cos(v.yaw);
    const y=bike?.79:child?.55:.34;
    person(i,x,y,z,v.yaw+Math.PI,1,0,!child,false,null,true);
    if(bike){
      origin(x,y,z,v.yaw);
      ball(child?yellow:blue,0,1.1*k,0,.222*k,.186*k,.218*k);
      box(dark,0,1.06*k,-.14*k,.365*k,.044*k,.223*k);
      origin();
    }
  }
  function familyVehicle(i,pair){
    const {vehicle:v,bike,door,side}=pair,c=paints[i];
    const {x,z,yaw}=v;
    origin(x,.064,z,yaw);
    const lamps=v.reverse?cream:'#d74036';
    if(bike){
      for(const s of sides){
        rod(dark,-.085,.31,s*.63,.085,.31,s*.63,.309);
        rod(cream,-.091,.31,s*.63,.091,.31,s*.63,.184);
        rod('#b6bec4',s*.1,.31,-.63,s*.1,1,-.41,.035);
      }
      box(dark,0,.28,0,.356,.106,.921);
      ball(c,0,.52,.32,.224,.228,.567);
      box(dark,0,.741,.23,.42,.108,.91);
      box(c,0,.653,-.402,.376,.623,.167,0,.28);
      box(cream,0,.94,-.48,.22,.127,.11);
      box(lamps,0,.56,.87,.25,.106,.04);
      rod(dark,-.357,1,-.36,.357,1,-.36,.031);
      if(!pair.riding)rod(dark,0,.27,.15,-.26,.02,.22,.024);
    }else{
      box(dark,0,.371,0,1.79,.24,3.9);
      box(c,0,.683,0,1.8,.498,3.96);
      box(c,0,1.53,.11,1.61,.11,2.33);
      box(dark,0,.614,-1.99,.82,.21,.042);
      box(cream,0,.55,2,.43,.118,.023);
      for(const k of sides){
        box(dark,k*.38,1.033,.21,.48,.347,.12);
        box(dark,k*.38,1.07,.866,.48,.376,.113);
      }
      for(const s of sides){
        box(c,s*.819,1.21,.13,.083,.65,.095);
        box(cream,s*.58,.76,-2,.38,.16,.06);
        box(lamps,s*.62,.8,2,.34,.18,.05);
        box(dark,s*.961,1,-.916,.19,.108,.155);
        for(const k of sides){
          rod(c,s*.865,.913,.11+1.53*k,s*.768,1.53,.11+1.12*k,.062);
          rod(dark,s*.71,.34,k*1.32,s*.949,.34,k*1.32,.34);
          rod(cream,s*.949,.34,k*1.32,s*.961,.34,k*1.32,.19);
        }
      }
      // Open the door on the pedestrian side of the bay.
      if(door>0){
        origin(x+side*.899,.064,z-.934,side*door*1.13);
        box(c,0,.676,.492,.073,.51,.998);
        box(dark,0,1.19,.97,.055,.557,.065);
        box(dark,0,1.47,.51,.054,.051,.945);
        box(cream,side*.043,.831,.791,.032,.034,.173);
      }
    }
    origin();
    if(pair.riding){
      rider(i+1,pair,false);
      if(pair.together)rider(i+3,pair,true);
    }
  }
  if(schedule.phase==='arrival'||schedule.phase==='pickup'){
    for(let j=0;j<3;j++)person(j+3,8*j-8,.09,-4.4,0,0,0,true);
    for(const [i,v] of cars.entries()){
      const pair=v.pair;
      if(!pair)continue;
      if(pair.vehicle)familyVehicle(i,pair);
      const {adult,child,hand}=pair;
      if(adult)person(i+1,adult.x,adult.y??.11,adult.z,adult.yaw,adult.sit??0,adult.gait,true,false,hand);
      if(child)person(i+3,child.x,child.y??.11,child.z,child.yaw,child.sit??0,child.gait,false,false,hand);
    }
  }

}

function Campus({site,session,reducedMotion}){
  const [name,,roof]=schools[site.id];
  const compact=React.useContext(LightBudget)!=='normal';
  const last=React.useRef(-1);
  const {fixed,actors}=useMemo(()=>{
    const fixed=batch(false,undefined,compact),actors=batch(true,[300,470,400],compact);
    fixed.update(api=>building(api,site.id));
    return {fixed,actors};
  },[site,compact]);
  useEffect(()=>()=>{fixed.dispose();actors.dispose()},[fixed,actors]);
  useFrame(({clock,camera})=>{
    if(enclosedNave(session.current,camera.position))return;
    const far=Math.hypot(camera.position.x-site.x-schoolX,camera.position.z-site.z-schoolZ)>32;
    if(clock.elapsedTime-last.current<(far?.1:compact?.032:0))return;
    last.current=clock.elapsedTime;
    const schedule=schoolSchedule(session.current);
    actors.update(api=>activity(api,schedule,reducedMotion?0:clock.elapsedTime,site.id,site.familyCars));
  });
  return <group position={[schoolX,0,schoolZ]}>
    {[...fixed.meshes,...actors.meshes].map(mesh=><primitive key={mesh.uuid} object={mesh}/>)}
    <Sign text={'MẦM NON · '+name.toUpperCase()} position={[0,3.11,10.84]} width={5.54} height={.82}
      color={dark} ink="#fff3b4" post={false}/>
    {classrooms.map((label,i)=><Sign key={label} text={'LỚP '+label.toUpperCase()}
      position={[8*i-8,2.86,.29]} width={2.21} height={.51} color={dark} ink={cream} post={false}/>)}
    <Sign text="T2 – T6  ·  6h30 – 17h30" position={[-4,1.14,10.76]} width={3.58} height={.67} color={roof} ink={cream} post={false}/>
  </group>;
}

export default function Preschool(props){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const {site,session}=props,p=session.current.onFoot??session.current;
    const visible=Math.hypot(p.x-site.x-schoolX,p.z-site.z-schoolZ)<(near?104:92);
    if(visible!==near)setNear(visible);
  });
  return near?<Campus {...props}/>:null;
}
