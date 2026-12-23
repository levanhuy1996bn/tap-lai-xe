import Landscape from './grotto-landscape.jsx';
import {sculpture} from './game/devotional-art.js';
import {enclosedNave,shrineOccluded} from './game/church-view.js';
import React,{useEffect,useMemo,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {CanvasTexture,SRGBColorSpace,Color,DoubleSide} from 'three';
import {batch} from './primitive-batch.js';
import {devotion,pilgrim,shrines,shrineZ} from './game/shrine.js';
import {LightBudget,ChristmasEnabled} from './season.js';
import {datHour} from './dat-clock.js';
import {eveningLight} from './game/christmas.js';

const ivory='#fff2d5',gold='#edb956',leaf='#386443',dark='#38272b';
const sides=[-1,1];
const fire=new Color(12,3,.16),core=new Color(16,11,3);
function garden({ball,box,rod},[,,stone,flower],festive){
  const column=(x,z,h,r,c)=>rod(c,x,0,z,x,h,z,r);
  box(stone,0,.044,3.7,12,.06,12.4);
  for(let i=-4;i<=4;i++)for(let j=0;j<10;j++)
    box((i+j)%2?'#888987':'#a3a29d',i*1.1,.08,j+.23,1.08,.02,.98);
  box(gold,0,.105,6,1.35,.04,1.45);
  box(stone,0,.14,6,1.29,.055,1.38);
  for(const s of sides){
    box(gold,s*1.08,.094,4.8,.055,.01,9.7);
    box(stone,s*5.7,.29,4,1.25,.5,9);
    for(let i=0;i<27;i++){
      const x=s*(5.7+.23*Math.sin(i*4)),z=i*.32;
      ball(leaf,x,.65,z,.56,.35,.45);
      for(let k=0;k<3;k++)ball(k?flower:ivory,x+.28*Math.sin(k*2),1,z+.14*Math.cos(k*2),.14,.11,.14);
    }
    for(const z of [1,4,7]){
      column(s*5.7,z,1.53,.08,dark);
      ball('#ffdb86',s*5.7,1.64,z,.19,.28,.19);
      box(stone,s*5.7,1.94,z,.49,.1,.49);
    }
    box(dark,s*3,.92,1.9,1.75,.1,.66);
    for(const a of sides)column(s*3+a*.69,1.9,.92,.055,gold);
    for(let k=-3;k<=3;k++){
      const x=s*3+k*.215;
      rod(k%2?'#c5363b':ivory,x,.97,1.98,x,1.18,1.98,.077);
    }
    for(let i=0;i<3;i++){
      const x=s*(1.42+i*1.33),z=i===1?8.95:7.74;
      box(stone,x,.105,z,1.01,.035,1.12);
      box(gold,x,.13,z-.47,.88,.018,.024);
    }
    box(gold,s*2.09,.105,6,1.78,.04,1.45);
    box(stone,s*2.09,.14,6,1.71,.055,1.38);
    column(s*3.6,0,1.2,.39,stone);
    for(let k=0;k<15;k++)ball(flower,s*3.6+.36*Math.sin(k*2),1.42+.23*Math.cos(k),.34*Math.cos(k*2),.2);
  }
  for(const side of sides){
    // Trellis, flowering shrubs, tree trunks and warm spiral lights.
    const x=side*4.37;
    rod('#553e30',x,0,0,x,7,0,.19);
    for(let j=0;j<9;j++){
      const u=x+1.2*Math.cos(j*2.4),v=Math.sin(j*2.4);
      rod('#553e30',x,4.1,0,u,6+j*.24,v,.08);
      ball(j%2?leaf:'#245139',u,6+j*.24,v,1.24,1.05,1.15);
    }
    const glow=new Color(2.5,1.9,.9);
    if(festive)for(let i=0;i<144;i++){
      const pt=j=>[x+.21*Math.sin(j*.53),.4+j*.039,.21*Math.cos(j*.53)];
      rod(glow,...pt(i),...pt(i+1),.025);
    }
    for(let i=10;i<24;i++){
      const u=side*(1.7+i*.135),y=.58+.32*Math.sin(i*4);
      ball(i%2?leaf:'#597237',u,y,.73,.42,.5,.35);
      ball(i%3?flower:ivory,u,y+.41,.95,.1);
    }
  }
  for(let j=-12;j<=12;j++){
    const x=j*.16,y=.69+.13*Math.cos(x*3);
    rod(dark,x,.09,1.46,x,y,1.46,.019);
    if(j<12)rod(dark,x,y,1.46,x+.16,.69+.13*Math.cos((x+.16)*3),1.46,.033);
    if(j%2===0)ball(gold,x,y+.028,1.46,.045);
  }
  if(festive)nativity({ball,rod,box});
}
function nativity({ball,rod,box}){
  const face='#efc59b',straw='#efc766',oak='#74422c';
  // A raised straw cradle, with the child facing the prayer aisle.
  box(oak,0,.82,.91,.98,.25,.54);
  for(const s of sides)for(const a of sides)
    box(oak,s*.32,.696,.91+a*.2,.078,.53,.08,s*.53);
  for(let j=-9;j<=9;j++){
    const x=j*.053;
    box(j%2?straw:'#c48b37',x,.966,.96,.055,.11,.64,.17*Math.cos(j),.13*Math.sin(j));
    rod(straw,x,.892,1.2,x*1.12,1.028+.05*Math.cos(j),1.23,.012);
  }
  for(let i=0;i<6;i++)
    ball(i%2?ivory:'#f1ddb7',0,1.059+i*.042,1.129-i*.038,.16+.014*Math.sin(i*.7),.087,.133);
  ball(face,0,1.295,.95,.071,.072,.064);

  for(let i=0;i<24;i++){
    const a=2*Math.PI*i/24;
    ball('#ffda72',.224*Math.cos(a),1.417+.215*Math.sin(a),.691,.031);
  }


  for(const s of sides){

    ball(face,s*.223,1.236,1.045,.048);
    rod(ivory,s*.115,1.253,.99,s*.224,1.235,1.041,.056);
    rod(face,s*.224,1.235,1.041,s*.304,1.335,1.052,.036);
    ball(face,s*.314,1.353,1.052,.047,.053,.039);
    ball(face,s*.066,1.087,1.135,.052,.072,.051);
    for(let finger=0;finger<4;finger++)
      ball(face,s*(.292+.016*finger),1.394-.003*finger,1.058,.009,.022,.013);
    // Long ears on the donkey, curved ivory horns on the ox.
    const ox=s>0,coat=ox?'#ab5c30':'#777783',x=s*.58;
    ball(coat,s*.789,1.044,.149,.42,.39,.276);
    for(const a of sides){
      const hoof=s*(.718+a*.157);
      rod(coat,hoof,.86,.237,hoof,.36,.295,.071);
      ball(dark,hoof,.37,.318,.078,.061,.102);
      for(let j=0;j<4;j++)
        box(straw,hoof+.037*j,.555,.53,.021,.277,.018,a*(.35+j*.23));
    }
    rod(coat,s*.774,1.058,.18,x,1.527,.404,.143);
    ball(coat,x,1.565,.422,.182,.208,.182);
    for(const a of sides){
      if(ox){
        rod(ivory,x+a*.105,1.683,.413,x+a*.206,1.745,.391,.036);
        rod(ivory,x+a*.206,1.745,.391,x+a*.247,1.844,.401,.019);
        ball(coat,x+a*.204,1.648,.453,.088,.05,.041);
      }else{
        rod(coat,x+a*.064,1.695,.436,x+a*.149,1.988,.399,.049);
        ball(coat,x+a*.149,1.988,.399,.048,.071,.046);
        rod('#c39387',x+a*.071,1.736,.481,x+a*.149,1.982,.442,.021);
      }
      ball('#291d18',x+a*.082,1.6,.579,.022);
    }
    ball(ox?'#dfa881':'#cec3b8',x-s*.058,1.473,.59,.144,.088,.117);
    for(const a of sides)ball(dark,x-s*.058+a*.063,1.49,.691,.019,.013,.013);
    // Resting lambs, with a scalloped fleece.
    ball(ivory,s*.966,.59,1.163,.333,.185,.152);
    for(let j=0;j<8;j++)ball('#fff7e1',s*(.79+j*.056),.707+.035*Math.sin(j*.67),1.194,.077);
    ball('#dfbf9e',s*.673,.811,1.238,.105,.129,.106);
    for(const a of sides){
      ball(dark,s*.673+a*.046,.83,1.333,.014);
      ball('#c89877',s*.673+a*.117,.845,1.223,.062,.033,.043);
    }
    ball(ivory,s*.673,.91,1.218,.109,.056,.091);
    ball(dark,s*.673,.763,1.335,.021,.012,.015);
  }
}
function HolyFamily({compact}){
  const parents=useMemo(()=>['father','mother'].map(role=>sculpture(role,compact)),[compact]);
  useEffect(()=>()=>parents.forEach(g=>g.dispose()),[parents]);
  const child=useMemo(()=>sculpture('child',compact),[compact]);
  useEffect(()=>()=>child.dispose(),[child]);
  return <>
    {parents.map((g,i)=><mesh key={i} geometry={g} position={[i?1.19:-1.19,.4,.699]}
      rotation-y={i?-.82:.82} scale={i?1.26:1.34}>
      <meshStandardMaterial vertexColors side={DoubleSide} roughness={.68}/>
    </mesh>)}
    <mesh geometry={child} position={[0,1.414,.914]} rotation-x={-.33} scale={1.15}>
      <meshStandardMaterial vertexColors roughness={.75}/>
    </mesh>
  </>;
}
function inscription(){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=160;
  const c=canvas.getContext('2d');
  c.textAlign='center';c.font='italic bold 112px cursive';
  c.shadowColor='#3026ff';c.shadowBlur=17;c.fillStyle='#e1eeff';
  for(let i=0;i<4;i++)c.fillText('Ave Maria',384,113);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  return map;
}
function Grotto({compact}){
  const map=useMemo(inscription,[]);
  const mary=useMemo(()=>sculpture('mary',compact),[compact]);
  useEffect(()=>()=>mary.dispose(),[mary]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <>
    <mesh position={[0,4.045,1.03]}>
      <cylinderGeometry args={[.49,.55,.13,24]}/><meshStandardMaterial color="#bfa579"/>
    </mesh>
    <mesh position={[0,4.11,1.03]} scale={1.31} geometry={mary}>
      <meshStandardMaterial vertexColors side={DoubleSide} roughness={.63} emissive="#392615" emissiveIntensity={.18}/>
    </mesh>
    <mesh position={[0,3.72,1.84]}><planeGeometry args={[2.58,.56]}/><meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false}/></mesh>
  </>;
}
function visitors({origin,rod,ball},time,votives){
  for(let i=0;i<8;i++){
    const {x,z,yaw,step,reach,lit,kneel:k,bow}=i<2?devotion(time,i):pilgrim(time,i-2);
    const cloth=['#a85554','#547896','#5f8064','#a2744d','#805878','#dfc598','#456778','#804737'][i],skin='#e6aa80',pants='#323947';
    const hip=.88-.34*k,head=hip+.7-.08*bow;
    origin(x,.15,z,yaw);
    rod(cloth,0,hip,0,0,hip+.46,-.07*bow,.19);
    ball(skin,0,head,-.13*bow,.154,.2,.17);
    ball(dark,0,head+.096,.035-.13*bow,.17,.136,.176);
    if(i%2===0)ball(dark,0,head+.04,.185-.13*bow,.1);
    for(const s of sides){
      const knee=.46-.36*k,foot=.38*s*step+.37*k;
      rod(pants,s*.105,hip,0,s*.105,knee,foot*.45-.36*k,.098);
      rod(pants,s*.105,knee,foot*.45-.36*k,s*.105,.1,foot,.083);
      ball(dark,s*.105,.072,foot-.04,.095,.07,.15);
      const hand=s===1?reach:0;
      const end=[s*(.224-.19*k-.224*hand),hip-.07+.55*k+.19*hand,.28*s*step-.39*k-.74*hand];
      rod(cloth,s*.205,hip+.44,0,s*.247,hip+.18,-.11*k-.32*hand,.079);
      rod(skin,s*.247,hip+.18,-.11*k-.32*hand,...end,.058);
      ball(skin,...end,.076);
      if(hand>.1)rod(gold,...end,0,end[1]+.07,end[2]-.08,.018);
    }
    origin();
    if(i>=2)continue;
    for(let j=-3;j<=3;j++){
      if(!lit&&j===0)continue;
      if(j===(i?-3:3)&&!votives?.[i?1:-1])continue;
      const flicker=Math.sin(time*9+j*4);
      const px=(i?3:-3)+j*.215;
      ball(fire,px,1.26,1.98,.048,.11+.018*flicker,.048);
      ball(core,px,1.234,2.003,.033,.068,.033);
    }
  }
}

function Sanctuary({site,session,reducedMotion}){
  const theme=shrines[site.id];
  const compact=React.useContext(LightBudget)!=='normal';
  const festive=React.useContext(ChristmasEnabled);
  const last=React.useRef(-1);
  const {fixed,people}=useMemo(()=>{
    const fixed=batch(false,[400,650,490],compact),people=batch(true,[1,110,92],compact);
    fixed.update(api=>garden(api,theme,festive));
    people.update(api=>visitors(api,19));
    return {fixed,people};
  },[theme,compact,festive]);
  useEffect(()=>()=>{fixed.dispose();people.dispose()},[fixed,people]);
  const [night,setNight]=useState(false);
  const detail=React.useRef();
  useFrame(({clock,camera})=>{
    if(enclosedNave(session.current,camera.position))return;
    const dark=eveningLight(datHour(session.current))>.25;
    if(dark!==night)setNight(dark);
    detail.current.visible=!shrineOccluded(site,camera.position,session.current.photo);
    if(!detail.current.visible)return;
    const far=Math.hypot(camera.position.x-site.x,camera.position.z-site.z-shrineZ)>28;
    if(clock.elapsedTime-last.current<(far?.1:compact?.032:0))return;
    last.current=clock.elapsedTime;
    people.update(api=>visitors(api,reducedMotion?19:clock.elapsedTime,site.votives));
  });
  return <group position={[0,0,shrineZ]}>
    <group ref={detail}>
    <Landscape id={site.id} compact={compact} night={night} festive={festive} still={reducedMotion}/>
    <Grotto compact={compact}/>
    {festive&&<HolyFamily compact={compact}/>}
    {[...fixed.meshes,...people.meshes].map(m=><primitive key={m.uuid} object={m}/>)}
    </group>
    {night&&<pointLight position={[0,4.2,3.7]} color="#ffd6a0" distance={11} intensity={42}/>}
  </group>;
}
export default function Shrine(props){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const {site,session}=props,p=session.current.onFoot??session.current;
    const visible=Math.hypot(p.x-site.x,p.z-site.z-shrineZ)<(near?110:98);
    if(visible!==near)setNear(visible);
  });
  return near?<Sanctuary {...props}/>:null;
}
