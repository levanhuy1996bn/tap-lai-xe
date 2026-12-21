import {enclosedNave} from './game/church-view.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {batch} from './primitive-batch.js';
import {goods,shops,shopX,shopZ} from './game/gift-shop.js';
import {WalkerModel} from './dat-people.jsx';
import {Sign} from './yard.jsx';

const oak='#965837',cream='#fff2d7',gold='#f6bf62',ink='#302531',sides=[-1,1];
function shopModel({box,ball,rod,origin},theme){
  const [,,paint,accent,style]=theme;
  box(cream,0,.03,0,12.4,.07,12.5);
  box('#d5b68d',0,.036,9.9,4,.06,7.7);
  for(let i=-8;i<=8;i++)box(i%2?'#dba477':'#e5b687',.69*i,.07,0,.68,.025,11.95);
  box(paint,0,.09,1.4,3.3,.02,8.6);
  box(cream,0,2,-6,12,4,.24);
  box(paint,0,2,-5.84,5,3.94,.08);
  box(cream,0,4.05,0,12.65,.24,12.8);
  box(paint,0,.54,-4.3,4.5,.96,.9);
  box(oak,0,1.05,-4.3,4.65,.11,1);
  for(let j=-12;j<=12;j++)box(gold,j*.17,.53,-3.83,.033,.77,.04);
  box(ink,1.42,1.32,-4.4,.54,.44,.11);
  box('#8dd4bd',1.42,1.33,-4.33,.46,.34,.04);
  for(const s of sides){
    box(gold,s*1.53,.106,1.4,.044,.012,8.4);
    box(cream,s*6,2,0,.24,4,12);
    box(paint,s*3.85,2,6,4.3,4,.24);
    box(oak,s*3.9,2,6.14,3.45,2.74,.12);
    for(let i=-1;i<=1;i++)for(const y of [1.43,2.62])
      box(i?'#ffc970':'#ffe4a2',s*3.9+i*1.05,y,6.23,.96,1.1,.08);
    for(const x of [1.78,5.85])box(accent,s*x,2,6.24,.26,4,.32);
    box(oak,s*3.9,.57,6.49,3.43,.43,.47);
    for(let j=-7;j<=7;j++){
      ball('#497751',s*3.9+j*.21,.88,6.49,.21);
      ball(j%2?accent:cream,s*3.9+j*.21,1+.06*Math.sin(j),6.57,.13);
    }
    for(const z of [-3,0,3]){
      rod(ink,s*2,4,z,s*2,3.31,z,.035);
      ball(gold,s*2,3.27,z,.37,.24,.37);
      ball(cream,s*2,3.13,z,.26,.17,.26);
    }
  }
  box(paint,0,3.64,6.04,5.3,.85,.48);
  box(accent,0,3.14,6.15,5.4,.09,.54);
  box(paint,0,4.29,0,13,.3,13.5);
  for(let i=-15;i<=15;i++){
    const x=.41*i,t=i/15,u=Math.sqrt(1-t*t);
    if(style==='star'){
      box(paint,x,4.63,6,.42,.6+1.2*(1-Math.abs(t)),.56);
      if(i%4===0)for(let j=0;j<3;j++)box(gold,x,4.75,6.33,.075,.51,.08,j*Math.PI/3);
    }else if(style==='tile'||style==='timber'){
      const h=(1-Math.abs(t))*(style==='tile'?1.9:2.85);
      box(i%3?paint:accent,x,4.35+h/2,0,.406,h+.13,13.5);
      box(oak,x,4.46+h,0,.45,.18,13.75);
    }else if(style==='dome'||style==='rose'){
      const h=style==='dome'?u*2.45:Math.abs(Math.cos(t*Math.PI*1.5))*1.65;
      box(paint,x,4.31+h/2,0,.42,h+.16,13.4);
      ball(accent,x,4.43+h,6.68,.22);
    }else if(style==='portico'){
      box(cream,x,4.36+1.1*(1-Math.abs(t)),6.3,.46,.29,1.32);
      if(i%5===0&&Math.abs(i)>=5)rod(cream,x,0,6.38,x,4.25,6.38,.18);
    }else if(style==='lotus'||style==='crown'){
      const h=1.28+.63*Math.cos(t*Math.PI*4);
      rod(i%2?accent:paint,style==='lotus'?x*.55:x,4.38,6,x,4.38+h,6,.22);
      if(style==='crown'&&i%4===0)ball(gold,x,4.38+h,6,.26);
    }else{
      const h=style==='wave'?Math.sin(t*5)*.45:Math.cos(t*9)*.37;
      box(i%2?accent:paint,x,4.45+h,6.38,.41,.21,2.2,0,.28);
      ball(accent,x,4.05+h,7.35,.21);
    }
  }
  for(const g of goods){
    origin(g.x,0,g.z,-Math.sign(g.x)*Math.PI/2);
    box(paint,0,1.1,-.45,2.8,2.2,.1);
    for(const s of sides)box(oak,s*1.37,1.1,0,.09,2.2,1);
    for(const y of [.53,1.25,1.97]){
      box(oak,0,y,0,2.8,.1,1);
      box(gold,0,y,.51,2.8,.028,.02);
      if(y>1.9)continue;
      for(let i=-1;i<=1;i++){
        const x=i*.81,c=i?accent:cream;
        if(g.id==='candle'){
          rod(c,x,y+.06,.15,x,y+.46,.15,.16);
          rod(ink,x,y+.46,.15,x,y+.52,.15,.014);
          box(paint,x,y+.26,.307,.18,.14,.02);
        }else if(g.id==='cross'){
          box(gold,x,y+.34,.18,.1,.56,.09);
          box(gold,x,y+.44,.18,.39,.085,.09);
          box(ink,x,y+.09,.18,.39,.07,.23);
        }else if(g.id==='rosary'){
          for(let j=0;j<18;j++)ball(c,x+.17*Math.sin(j*.349),y+.38+.2*Math.cos(j*.349),.17,.036);
          box(gold,x,y+.13,.17,.03,.13,.035);
          box(gold,x,y+.15,.17,.1,.03,.035);
        }else{
          box(gold,x,y+.34,.19,.53,.55,.09);
          box('#8cbcc9',x,y+.34,.24,.45,.46,.02);
          box(cream,x,y+.25,.26,.25,.23,.02);
          box(paint,x,y+.41,.28,.23,.23,.02,.785);
        }
      }
    }
  }
}

function Store({site,session,reducedMotion}){
  const theme=shops[site.id],pose=useRef({}),parcel=useRef();
  const hand=useRef({hand:0,reach:0,lift:.24});
  const fixed=useMemo(()=>{
    const b=batch(false,[420,260,64]);
    b.update(api=>shopModel(api,theme));
    return b;
  },[theme]);
  useEffect(()=>()=>fixed.dispose(),[fixed]);
  useFrame(({camera})=>{
    if(enclosedNave(session.current,camera.position))return;
    const p=session.current.onFoot,now=performance.now();
    const close=p&&Math.hypot(p.x-site.x-shopX,p.z-site.z-shopZ+4)<3;
    if(close&&!pose.current.close&&!reducedMotion)pose.current.waveUntil=now+1200;
    pose.current.close=close;
    const t=(now-(site.giftTime??-5000))/1700;
    parcel.current.visible=t>=0&&t<1;
    hand.current.reach=0;
    if(parcel.current.visible){
      const f=reducedMotion ? .5 : Math.min(1,t*1.4);
      parcel.current.position.set(.32+.41*f,1.27+.04*Math.sin(f*Math.PI),-4.68+.97*f);
      pose.current.waveUntil=0;
      hand.current.reach=reducedMotion?0:Math.min(1,t*5,(1-t)*4);
    }
  });
  return <group position={[shopX,0,shopZ]}>
    {fixed.meshes.map(m=><primitive key={m.uuid} object={m}/>)}
    <Sign text={'LƯU NIỆM · '+theme[0].toUpperCase()} width={5.1} height={.74} color={theme[2]} ink={cream} position={[0,3.65,6.31]} post={false}/>
    <Sign text={site.label} width={3.7} height={.69} color={theme[2]} ink={cream} position={[0,2.64,-5.76]} post={false}/>
    {goods.map(g=><Sign key={g.id} text={g.name} position={[g.x,2.2,g.z]} rotation={-Math.sign(g.x)*Math.PI/2} width={2.45} height={.45} color={theme[2]} ink={cream} post={false}/>)}
    <group position={[0,.08,-5.18]} rotation-y={Math.PI}><WalkerModel exchange={hand.current} state={()=>pose.current} color={theme[2]} index={2}/></group>
    <group ref={parcel} visible={false}>
      <mesh><boxGeometry args={[.46,.3,.34]}/><meshStandardMaterial color={theme[3]}/></mesh>
      <mesh><boxGeometry args={[.09,.31,.35]}/><meshStandardMaterial color={theme[2]}/></mesh>
    </group>
    <pointLight position={[0,3.4,-1]} distance={9} color="#ffdfa8" intensity={19}/>
  </group>;
}
export default function GiftShop(props){
  const [near,setNear]=useState(false);
  useFrame(()=>{
    const {site,session}=props,p=session.current.onFoot??session.current;
    const visible=Math.hypot(p.x-site.x-shopX,p.z-site.z-shopZ)<(near?105:94);
    if(near!==visible)setNear(visible);
  });
  return near?<Store {...props}/>:null;
}
