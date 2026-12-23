import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {marketOpen,marketStalls} from './game/night-market.js';
import {staticModel} from './static-model.js';
import {batch} from './primitive-batch.js';
import {person} from './winter-crowd.jsx';
import {Sign} from './yard.jsx';

const wood='#733d2a',cream='#ffedbd',gold='#ffc552',pink='#ed6262';
function stalls(){
  const {box,disk,bush,finish}=staticModel(),lit=staticModel(),goods=staticModel(),shutters=staticModel();
  for(const [i,{x,z,color}] of marketStalls.entries()){
    const front=z-1.45;
    box(color,x,.55,front,5.95,1,.85);
    box(cream,x,1.08,front,6,.12,.95);
    box(wood,x,1.52,z-3.46,5.9,2.9,.12);
    for(const s of [-1,1])disk(wood,x+s*2.84,1.59,front,.085,3.12);
    for(let j=-6;j<=6;j++){
      box(j%2?cream:color,x+j*.5,3.08,z-2.3,.5,.15,3.8,.17);
      box(j%2?cream:color,x+j*.5,2.64,z-.45,.5,.25,.1);
    }
    for(let j=-4;j<=4;j++){
      const u=x+j*.65,h=2.17+.016*j*j;
      disk(wood,u,(2.76+h)/2,z-.63,.012,2.76-h);
      lit.bush(j%2?gold:pink,u,h,z-.63,.147,.204);
      lit.disk(gold,u,h-.24,z-.63,.025,.13);
    }
    shutters.box(wood,x,1.93,front,5.65,1.66,.16);
    for(let j=-5;j<=5;j++)shutters.box(color,x+j*.5,1.93,front+.1,.45,1.65,.03);
    for(const s of [-1,1]){
      const u=x+s*1.52;
      goods.box(wood,u,1.161,front,1.93,.06,.76);
      for(let j=-2;j<=2;j++){
        const a=u+j*.34;
        if(i===0){
          goods.disk(cream,a,1.22,front,.019,.72,Math.PI/2);
          for(let k=-1;k<=1;k++)goods.bush(s<0?'#b5502d':gold,a,1.26,front+k*.16,.097);
        }else if(i===1){
          goods.disk(s<0?'#edaa5a':'#86b95c',a,1.25,front,.15,.12);
          goods.bush(cream,a,1.33,front,.065,.027);
        }else if(i===2){
          goods.disk(s<0?pink:'#c9e778',a,1.36,front,.123,.34);
          goods.disk(cream,a+.04,1.57,front,.015,.21,.17);
        }else if(s<0){
          goods.bush(pink,a,1.44,front,.156,.17);
          for(const d of [-1,1]){
            goods.bush(pink,a+d*.069,1.64,front,.051,.141);
            goods.bush(wood,a+d*.06,1.46,front+.142,.022);
          }
          goods.bush(cream,a,1.29,front,.112);
        }else if(j%2)goods.bush(pink,a,1.43,front,.14,.23);
        else goods.box('#69babc',a,1.34,front,.31,.28,.03,-.16);
      }
    }
  }
  return [finish(),lit.finish(),goods.finish(),shutters.finish()];
}
export default function NightMarket({session}){
  const models=useMemo(stalls,[]),crowd=useMemo(()=>batch(true,[48,180,120],true),[]);
  const light=useRef(),open=useRef(),closed=useRef(),last=useRef(-1);
  useEffect(()=>()=>{models.forEach(m=>m.dispose());crowd.dispose()},[models,crowd]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    const active=marketOpen(car);
    open.current.visible=active;
    closed.current.visible=!active;
    if(!active||Math.hypot(p.x+485,p.z-619)>75||Math.abs(t-last.current)<.05)return;
    last.current=t;
    light.current.position.x=Math.max(-502,Math.min(-469,p.x));
    crowd.update(api=>{
      for(const [i,site] of marketStalls.entries()){
        const {x,z}=site,order=p.order;
        const giving=order?.site===site&&['snack','souvenir'].includes(order.phase);
        const reach=giving?Math.sin(Math.PI*Math.min(1,t-order.start)):0;
        person(api,{x,z:z-2.26,y:.1,yaw:Math.PI,reach},i,t,true,'cashier');
        if(giving){
          api.origin(x,1.32,z-1.65+1.22*Math.min(1,t-order.start),0);
          if(site.gift){
            api.box(pink,0,0,0,.32,.3,.25);
            api.box(gold,0,0,0,.046,.31,.26);
          }else api.ball(gold,0,0,0,.135,.12,.13);
        }
        person(api,{x:x+1.6,z:z+.15,y:.09,yaw:0,reach:.48},i+3,t,true);
        person(api,{x:x+3.6*Math.sin(t*.29+i),z:z+2.85,y:.1,yaw:Math.cos(t*.29+i)>0?-1.57:1.57,walking:true},i+1,t,true);
      }
    });
  });
  return <>
    <mesh geometry={models[0]}><meshStandardMaterial vertexColors/></mesh>
    <mesh ref={closed} geometry={models[3]}><meshStandardMaterial vertexColors/></mesh>
    <group ref={open}>
      <pointLight ref={light} position={[-485,2.26,619]} color="#ffcc86" intensity={14} distance={9} decay={1.5}/>
      <mesh geometry={models[1]}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
      <mesh geometry={models[2]}><meshStandardMaterial vertexColors emissive="#30201a"/></mesh>
      {crowd.meshes.map(m=><primitive key={m.uuid} object={m}/>)}
    </group>
    {marketStalls.map(s=><Sign key={s.x} position={[s.x,3.31,s.z-.49]} text={s.name.toUpperCase()} width={4.5} height={.84} color={s.color} ink={cream} post={false}/>)}
    <Sign position={[-506,2.12,623]} text="CHỢ ĐÊM  •  18H – 5H  →" width={5.2} height={.84} color="#7c2630" ink={gold}/>
  </>;
}
