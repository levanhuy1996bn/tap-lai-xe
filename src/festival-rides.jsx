import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {ConeGeometry,TorusGeometry,Matrix4,Color} from 'three';
import {staticModel} from './static-model.js';
import {rideTime} from './game/winter.js';

const navy='#193e58',cream='#fff6de',red='#df3550',gold='#ffbf47',aqua='#0b9896';
const colors=[red,gold,aqua,'#9460c6'];
export function festivalGround(base,lights){
  const {box,disk,add}=base;
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      box(navy,6+side*2.35,4,51+s*1.75,.35,9.2,.33,0,side*.53);
      box(navy,9+side*1.95,4,-32+s*2.4,.37,9.3,.39,s*.54);
    }
    box(navy,35,2.55,s*5,1.55,5.1,1.55);
    for(const y of [.4,3.95,4.5])box(gold,35,y,s*5,1.73,.19,1.73);
    box(red,35,6.5,s*6.15,2.2,2.2,2.2);
    add(new ConeGeometry(1,1,8),aqua,35,9,s*6.15,2,3.2,2);
    lights.bush(gold,35,10.7,s*6.15,.3);
    for(let i=0;i<6;i++)lights.bush(cream,35.81,1+i*.49,s*5,.103);
    for(let i=0;i<4;i++)box(gold,36,.08,s*(1.4+i*.62),5,.03,.11);
    for(const x of [34,36])box(aqua,x,.55,s*2.65,.36,1.1,.38);
  }
  box(red,35,7.2,0,1.8,.4,13);
  box(cream,35,7.47,0,2,.22,13.3);
  disk(navy,6,7.9,51,.35,4.2,Math.PI/2);
  disk(gold,9,8,-32,.24,4.4,0,Math.PI/2);
  for(const [x,z,r] of [[-3,-21,4.4],[21,18,5.2],[15,-51,2.3]]){
    disk(navy,x,.12,z,r,.21);
    disk(aqua,x,.24,z,r-.19,.08);
    for(let i=0;i<32;i++)lights.bush(i%2?cream:gold,x+r*Math.cos(i*Math.PI/16),.24,z+r*Math.sin(i*Math.PI/16),.085);
  }
  disk(gold,21,3,18,.43,6);
  add(new ConeGeometry(1,1,12),red,21,7,18,1.34,2.5,1.34);
  disk(gold,-3,.8,-21,.29,1.6);
  add(new ConeGeometry(1,1,12),cream,-3,2,-21,1.03,1.1,1.03);
}
export function festivalCar(m,id){
  const {disk,box,bush,add}=m;
  if(id==='wheel'){
    for(const s of [-1,1]){
      add(new TorusGeometry(7,.105,5,64),red,0,0,s*1.22,1,1,1);
      add(new TorusGeometry(6.56,.066,4,64),gold,0,0,s*1.22,1,1,1);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        box(cream,3.5*Math.sin(a),-3.5*Math.cos(a),s*1.22,.084,7,.1,0,a);
      }
    }
    disk(gold,0,0,0,1.1,3,Math.PI/2);
    return;
  }
  if(id==='ship'){
    for(const s of [-1,1]){
      for(const k of [-1,1])box(gold,s*1.44,3.6,k*1.53,.12,7.77,.15,k*.4);
      box(red,s*1.44,.15,0,.2,.93,6.5);
      box(gold,s*1.44,.65,0,.24,.1,6.6);
      box('#75402d',0,.37,s*3.6,2.94,1.1,1.8,-s*.57);
      bush(gold,0,1.07,s*4.24,.28);
    }
    box('#8a4c30',0,-.24,0,3,.48,6.7);
    for(let i=-2;i<=2;i++)box(navy,0,.19,i*1.1,2.7,.43,.52);
    return;
  }
  if(id==='balloon'){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      bush(i%2?red:cream,1.45*Math.cos(a),6,1.45*Math.sin(a),1.36,3.34);
    }
    disk(gold,0,3.16,0,.86,.52);
    for(const s of [-1,1]){
      box('#ac5931',0,.16,s*.85,2.6,1.12,.13);
      box('#ac5931',s*1.26,.16,0,.13,1.12,1.8);
      for(const k of [-1,1])box(gold,s*.95,1.85,k*.63,.055,2.94,.055);
    }
    box(navy,0,.19,0,2.46,.43,1.6);
    return;
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,x=id==='planes'?3.5*Math.cos(a):3*Math.sin(a),z=id==='planes'?-3.5*Math.sin(a):3*Math.cos(a);
    const c=colors[i];
    if(id==='planes'){
      box(navy,x/2,-.26,z/2,Math.abs(x)+.16,.14,Math.abs(z)+.16);
      bush(c,x,.02,z,.83,.45);
      box(c,x,.09,z,3,.18,1.1);
      box(cream,x,.51,z+.88,.16,.8,.58);
      for(const s of [-1,1])bush(gold,x+s*1.22,.07,z-.5,.18);
    }else{
      disk(cream,x,-.09,z,1.26,.17);
      disk(c,x,.15,z,1.12,.49);
      add(new TorusGeometry(.37,.1,6,14),gold,x+1.16,.39,z,1,1,1);
      disk(gold,x,.4,z,1.14,.07);
    }
  }
}
export function WheelBoxes({ride,session}){
  const model=useMemo(()=>{
    const m=staticModel();
    m.box('#ffffff',0,.03,0,2.42,.7,1.75);
    m.box(cream,0,1.97,0,2.53,.17,1.96);
    for(const s of [-1,1])m.box(navy,s*1.1,1,0,.084,2,.13);
    return m.finish();
  },[]);
  const ref=useRef(),matrix=useMemo(()=>new Matrix4(),[]);
  useEffect(()=>()=>model.dispose(),[model]);
  useFrame(()=>{
    const a=rideTime(ride,session.current.datClock)*Math.PI*2;
    const mesh=ref.current;
    for(let i=0;i<12;i++){
      const angle=a-Math.sin(a)+i*Math.PI/6;
      mesh.setMatrixAt(i,matrix.makeTranslation(6+7*Math.sin(angle),7.9-7*Math.cos(angle),51));
    }
    mesh.instanceMatrix.needsUpdate=true;
  });
  return <instancedMesh ref={ref} args={[model,null,12]} frustumCulled={false}
    onUpdate={mesh=>{for(let i=0;i<12;i++)mesh.setColorAt(i,new Color(colors[i%4]))}}>
    <meshStandardMaterial vertexColors emissive="#291718"/>
  </instancedMesh>;
}
