import React,{useLayoutEffect,useRef} from 'react';
import {Color,Object3D} from 'three';
import {useFrame} from '@react-three/fiber';
import {Sign} from './yard.jsx';
import {trainState} from './game/railway.js';

// Batch repeated sleepers, windows, stripes and beams into one draw per moving part.
function Parts({parts,trainRef}){
  const mesh=useRef();
  useLayoutEffect(()=>{
    const t=new Object3D();
    parts.forEach(([x,y,z,w,h,d,color],i)=>{
      t.position.set(x,y,z);
      t.scale.set(w,h,d);
      t.updateMatrix();
      mesh.current.setMatrixAt(i,t.matrix);
      mesh.current.setColorAt(i,new Color(color));
    });
    mesh.current.instanceMatrix.needsUpdate=true;
    mesh.current.instanceColor.needsUpdate=true;
    mesh.current.computeBoundingSphere();
  },[parts]);
  const transform=useRef(new Object3D());
  useFrame(()=>{
    // Trim each carriage at the portals instead of popping the whole train in.
    if(!trainRef?.current?.visible||!trainRef.current.parent.visible)return;
    const head=trainRef.current.position.z,t=transform.current;
    parts.forEach(([x,y,z,w,h,d],i)=>{
      const from=Math.max(-42-head,z-d/2),to=Math.min(42-head,z+d/2);
      t.position.set(x,y,(from+to)/2);
      t.scale.set(w,h,Math.max(0,to-from));
      t.updateMatrix();
      mesh.current.setMatrixAt(i,t.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate=true;
  });
  return <instancedMesh ref={mesh} args={[null,null,parts.length]}>
    <boxGeometry/><meshStandardMaterial/>
  </instancedMesh>;
}

const steel='#485463',white='#faf2d9',red='#c33731',blue='#125577',glass='#183343';
const track=[[0,.022,0,3.6,.07,86,'#736f66'],[0,.068,0,3.4,.05,20,'#777f80'],
  [3.9,.18,-21,8,.46,17,'#bcac98'],[6,1.83,-21,5,3,12,'#f3d196'],
  [5.3,3.49,-21,7,.32,14,'#a04127'],[3.5,1.58,-21,.09,2.4,2,glass]];
for(let i=-53;i<=53;i++)if(Math.abs(i)>12)track.push([0,.082,i*.8,2.6,.09,.26,'#533f36']);
for(const side of [-1,1]){
  track.push([side*.72,.126,0,.105,.075,86,steel],[side*1.5,.108,0,.09,.03,20,white],
    [side*5.5,.106,side*4.2,.28,.03,8.4,white]);
  for(const offset of [2.4,4.5])track.push([3.48,1.98,-21+side*offset,.1,1.48,1.44,glass]);
  for(const end of [-1,1])track.push([side*2.3,2,end*42,.9,4,3,steel]);
  track.push([0,4.4,side*42,5.6,1,3,steel]);
}
const train=[];
for(let i=0;i<3;i++){
  const z=-4.5-9*i;
  train.push([0,1.87,z,2.78,2.48,8.68,i?white:blue],[0,3.19,z,2.64,.19,8.5,steel],
    [0,1.33,z,2.82,.44,8.7,i?blue:red],[0,.59,z,2.2,.52,9,steel]);
  for(const side of [-1,1]){
    for(let j=0;j<6;j++)train.push([side*1.4,2.24,z-3.35+j*1.34,.04,1.02,1.07,glass]);
    for(const n of [-3,-2,2,3])train.push([side*1.04,.51,z+n,.4,.72,.75,'#232934']);
  }
}
train.push([0,2.26,-.12,2.42,1,.11,glass],[0,1.34,-.1,2.78,.41,.15,red]);
for(const side of [-1,1])train.push([side*.92,1.35,0,.42,.33,.12,'#fff5af']);

function Gate({side,width,session}){
  const arm=useRef(),lamps=useRef([]);
  useFrame(()=>{
    if(!arm.current.parent.parent.visible)return;
    const state=trainState(session.current);
    arm.current.rotation.x=(1-state.down)*Math.PI/2;
    lamps.current.forEach((lamp,i)=>{lamp.color.set(state.warning&&state.flash===i?'#ff2516':'#501b1b')});
  });
  const span=width+.35;
  return <group position={[-4.5*side,0,span*side]} rotation-y={side===1?0:Math.PI}>
    <Parts parts={[[0,1.65,0,.18,3.3,.18,steel],[0,2.32,0,.32,.65,1.26,'#202429'],[0,.55,0,.52,1.1,.52,'#e6a52c']]}/>
    {[0,1].map(i=><mesh key={i} position={[-.18,2.32,i*.56-.28]}>
      <sphereGeometry args={[.216,12,8]}/><meshBasicMaterial ref={m=>lamps.current[i]=m} toneMapped={false}/>
    </mesh>)}
    <group ref={arm} position={[.32,1.03,0]}>
      <Parts parts={Array.from({length:14},(_,i)=>[0,0,-(i+.5)*span/14,.15,.21,span/14,i%2?white:red])}/>
    </group>
    <Sign text="ĐƯỜNG SẮT" position={[0,3.04,0]} rotation={-Math.PI/2} post={false} color="#ffdc73" width={2.15}/>
  </group>;
}

function Crossing({site,session}){
  const group=useRef(),cars=useRef();
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    group.current.visible=Math.hypot(p.x-site.x,p.z-site.z)<200;
    if(!group.current.visible)return;
    const {z}=trainState(car);
    cars.current.visible=z>-42&&z<69;
    cars.current.position.z=z;
  });
  return <group ref={group} position={[site.x,site.y,site.z]} rotation-y={-site.angle}>
    <Parts parts={track}/>
    <Sign text="GA LIÊN VÙNG" position={[2.9,3.27,-21]} rotation={-Math.PI/2} color={blue} ink={white} width={4.1} height={.85} post={false}/>
    <Sign text="GA LIÊN VÙNG" position={[6,2.42,-14.94]} color={blue} ink={white} width={4} height={.8} post={false}/>
    {[-1,1].map(side=><Gate key={side} side={side} width={site.width} session={session}/>)}
    <group ref={cars}><Parts parts={train} trainRef={cars}/></group>
  </group>;
}

export default React.memo(function Railway({route,session}){
  return route.railway.map(site=><Crossing key={site.at} site={site} session={session}/>);
});
