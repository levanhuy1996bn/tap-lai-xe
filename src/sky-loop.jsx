import IslandTour from './island-tour.jsx';
import {person} from './winter-crowd.jsx';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Color,MeshStandardMaterial,CylinderGeometry,ConeGeometry,Float32BufferAttribute,PlaneGeometry} from 'three';
import {staticModel} from './static-model.js';
import {batch} from './primitive-batch.js';
import {cabins,dispatch,loopSeconds,cabinPose,passengerPose,supports,cablePoints,loopMetres,skyPose,coastX} from './game/sky-loop.js';

const navy='#20394b',gold='#ffba40',ivory='#fff2d4',red='#cd2946';
function line(compact){
  const wire=batch(false,[130,90,cablePoints.length+supports.length*6],compact);
  wire.update(({origin,rod,box,ball})=>{
    for(let i=1;i<cablePoints.length;i++){
      const a=cablePoints[i-1],b=cablePoints[i];
      rod(navy,a.x,a.y+3.62,a.z,b.x,b.y+3.62,b.z,.058);
    }
    for(const {x,y,z,at} of supports){
      const h=y+4.45;
      origin(x,0,z,skyPose(at/loopMetres).yaw);
      for(const s of [-1,1]){
        rod(navy,4,-4,s*2,4,h,s*.38,.36);
        rod(ivory,4,0,s*2,4,h*.74,-s*.42,.16);
        rod(navy,0,h-.66,s*.42,0,h,s*.42,.128);
      }
      box(navy,2,h,0,6,.52,1.46);
      box(gold,0,h-.52,0,1.56,.35,1.28);
      ball('#ff623f',4,h+.47,0,.28);
    }
  });
  return wire;
}
function gondola(){
  const m=staticModel(),{box,disk}=m;
  box(navy,0,-.18,0,2.78,.32,2.65);
  box('#3d5361',0,0,0,2.74,.04,2.6);
  for(const s of [-1,1]){
    box(red,0,.12,s*1.31,2.8,.24,.09);
    box(navy,0,.27,s*1.31,2.8,.075,.09);
    box(red,-1.34,.28,s*.97,.09,.56,.67);
    box(gold,-1.34,.59,s*.97,.09,.064,.67);
    box(navy,-1.34,1.15,s*.635,.07,2.3,.07);
    box(ivory,0,2.25,s*.86,1.8,.045,.09);
  }
  box(red,1.34,.12,0,.09,.24,2.65);
  box(gold,1.34,.29,0,.09,.064,2.65);
  for(let i=-5;i<=5;i++)box('#718490',i*.24,.025,0,.012,.012,2.51);
  box(navy,0,.26,.61,2.38,.46,.54);
  box('#30596b',0,.49,.61,2.42,.14,.57);
  box('#30596b',0,.83,.95,2.42,.74,.13);
  box(navy,-1.36,2.22,0,.14,.18,2.65);
  for(const s of [-1,1]){
    box(gold,0,.32,s*1.32,2.78,.04,.1);
    for(const k of [-1,1])box(navy,k*1.33,1.25,s*1.27,.093,2.25,.093);
    box(navy,0,2.94,s*.48,.11,1.36,.12,s*.66);
  }
  box(ivory,0,2.38,0,2.99,.2,2.91);
  box(red,0,2.52,0,2.74,.13,2.68);
  disk(navy,0,3.59,0,.18,.48,0,Math.PI/2);
  return m.finish();
}
function doorPanel(){
  const m=staticModel();
  m.box(red,0,.28,0,.068,.56,.63);
  m.box(gold,0,.59,0,.082,.064,.63);
  for(const s of [-1,1])m.box(navy,0,1.36,s*.299,.055,1.56,.035);
  m.box(ivory,0,.86,0,.06,.036,.61);
  return m.finish();
}
function panes(){
  const m=staticModel();
  for(const s of [-1,1]){
    m.box('#ffffff',0,1.31,s*1.31,2.63,1.96,.013);
    m.box('#ffffff',-1.34,1.45,s*.97,.013,1.67,.61);
  }
  m.box('#ffffff',1.34,1.31,0,.013,1.96,2.56);
  return m.finish();
}
function sea(compact){
  const mesh=new PlaneGeometry(1050,1500,compact?60:120,compact?90:180);
  mesh.rotateX(-Math.PI/2);
  mesh.translate(-1160,-.33,625);
  const pos=mesh.attributes.position,colors=[],c=new Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),depth=coastX(z)-x;
    const wave=Math.sin(x*.063+Math.sin(z*.09))+Math.cos(z*.078+x*.037);
    c.set('#68e1cf').lerp(new Color('#058baf'),Math.min(1,Math.max(0,depth/82)))
      .lerp(new Color('#14558d'),Math.min(1,Math.max(0,(depth-60)/285))).multiplyScalar(1+.057*wave);
    colors.push(c.r,c.g,c.b);
    pos.setY(i,-.33+wave*.062);
  }
  mesh.setAttribute('color',new Float32BufferAttribute(colors,3));
  mesh.computeVertexNormals();
  return mesh;
}
function scenery(){
  // Split the coast into independently culled cells, sharing one material.
  const cells=new Map();
  function cell(x,z){
    const key=Math.floor(x/150)*100+Math.floor(z/150);
    if(!cells.has(key))cells.set(key,staticModel());
    return cells.get(key);
  }
  const disk=(c,x,y,z,...args)=>cell(x,z).disk(c,x,y,z,...args);
  const bush=(c,x,y,z,...args)=>cell(x,z).bush(c,x,y,z,...args);
  const box=(c,x,y,z,...args)=>cell(x,z).box(c,x,y,z,...args);
  const add=(g,c,x,y,z,...args)=>cell(x,z).add(g,c,x,y,z,...args);
  let seed=379;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function pine(x,y,z,h){
    disk('#704933',x,y+h*.23,z,h*.053,h*.5);
    add(new ConeGeometry(1,1,7),rand()<.5?'#197763':'#438658',x,y+h*.64,z,h*.32,h*.78,h*.32);
  }
  for(let z=155;z<990;z+=4){
    const x=coastX(z);
    bush('#edcd89',x+4,.14,z,9,1.36);
    bush('#f9ffff',x-5,-.24,z,2.5,.12);
    if(rand()<.74)pine(x+11+rand()*46,0,z,5+rand()*12);
    if(rand()<.4)bush('#576664',x-5,-.7,z,3+rand()*4,2+rand()*3);
  }
  // A pine ridge along the return leg, clear of the park and access road.
  for(let j=0;j<24;j++){
    const x=-707+rand()*48,z=212+rand()*169,h=5+rand()*14;
    bush('#517e5c',x,-3,z,22,h);
    for(let i=0;i<12;i++){
      const a=i*2.4,r=rand()*16;
      pine(x+r*Math.cos(a),h*Math.sqrt(1-(r/22)**2)-5,z+r*Math.sin(a),6+rand()*7);
    }
  }
  for(const [x,z,r,h] of [[-937,692,44,47],[-1120,868,37,39],[-1060,665,25,47],[-1230,620,22,34],[-1195,412,32,39],[-1068,345,36,26],[-1402,657,49,58],[-1352,492,29,35],[-1277,807,42,50],[-1020,552,26,13],[-866,346,21,14],[-825,885,36,38]]){
    // Shallow reef, surf, sand, then stepped basalt outcrops.
    disk('#2fc5bc',x,-.29,z,r*1.39,.53);
    disk('#88e8ce',x,-.24,z,r*1.23,.58);
    disk('#f1fff0',x,-.16,z,r*1.12,.59);
    add(new CylinderGeometry(.87,1,1,26),'#ffe3a9',x,.64,z,r*1.1,1.22,r*1.1);
    for(let j=0;j<25;j++){
      const a=j*2.399,d=r*.82*Math.sqrt(j/25),u=x+d*Math.sin(a),v=z+d*Math.cos(a),k=h*(1-d/r*.91);
      const width=r*(.19+rand()*.13);
      add(new CylinderGeometry(.62,1,1,9),j%2?'#697579':'#889088',u,k/2,v,width,k,width);
      bush(j%3?'#367c58':'#69a256',u,k,v,width*.78,k*.13+1);
      if(j)pine(u,k,v,4+rand()*6);
      if(j%2)bush('#4f6772',x+Math.cos(a)*r*1.07,.35,z+Math.sin(a)*r*1.07,r*.048,1+rand()*2);
    }
  }
  for(let i=0;i<6;i++)disk(i%2?red:ivory,-1020,14+i*3,552,3.5-i*.27,3.08);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    disk(ivory,-1020+3.43*Math.cos(a),31.9,552+3.43*Math.sin(a),.08,1.6);
    if(i%2===0)disk(navy,-1020+1.98*Math.cos(a),32.8,552+1.98*Math.sin(a),.13,3.2);
  }
  for(let i=0;i<4;i++)box(navy,-1020,16+i*3.5,552,6.9-i*.56,1,.67);
  disk(navy,-1020,31,552,3.63,.63);
  disk('#ffe29a',-1020,32.8,552,1.85,3);
  add(new ConeGeometry(1,1,10),red,-1020,35.7,552,3.35,3,3.35);
  for(let i=0;i<850;i++){
    const x=-780-rand()*520,z=240+rand()*760;
    box(i%4?'#73cbd4':'#d2f9ee',x,-.134,z,1+rand()*6,.026,.12+rand()*.24);
  }
  return Array.from(cells.values(),m=>m.finish());
}
function boats(){
  const m=staticModel();
  for(let i=0;i<14;i++){
    const x=i%3===0?-1207:-850-227*Math.sin(i*2.4)**2,z=354+i*36;
    if(i!==6&&(x< -910||Math.abs(z-404)<48||Math.abs(z-830)<48))continue;
    m.add(new CylinderGeometry(1,.66,1,8),ivory,x,.44,z,4.8,1.16,1.73);
    m.box(navy,x,1.1,z,4.5,.26,1.9);
    m.disk(navy,x,5,z,.074,10);
    m.add(new ConeGeometry(1,1,4),i%2?ivory:gold,x+1.4,5.7,z,2.3,8,.64,0,.29);
    m.add(new ConeGeometry(1,1,4),i%2?red:ivory,x-1.6,4.7,z,1.56,6,.57,0,-.33);
    m.box('#8be6e5',x-4,-.08,z,6,.036,.61);
  }
  return m.finish();
}
export default function SkyLoop({session,compact}){
  const panels=useRef([]);
  const group=useRef(),fleet=useRef(),sails=useRef(),beacon=useRef();
  const route=useMemo(()=>line(compact),[compact]);
  const coast=useMemo(()=>new MeshStandardMaterial({vertexColors:true}),[]);
  const riders=useMemo(()=>batch(true,[48,160,100],true),[]);
  const water=useMemo(()=>sea(compact),[compact]);
  const [cabin,land,ships,panel,glass]=useMemo(()=>[gondola(),scenery(),boats(),doorPanel(),panes()],[]);
  useEffect(()=>()=>{water.dispose();route.dispose()},[water,route]);
  useEffect(()=>()=>{coast.dispose();riders.dispose();for(const g of [cabin,...land,ships,panel,glass])g.dispose()},[coast,riders,cabin,land,ships,panel,glass]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    group.current.visible=p.x<0&&p.z>0&&p.z<1150;
    if(!group.current.visible)return;
    sails.current.position.x=Math.sin(t*.044)*13;
    sails.current.position.y=.09*Math.sin(t*2);
    beacon.current.scale.setScalar(.86+.11*Math.cos(t*3));
    riders.update(api=>fleet.current.children.forEach((node,i)=>{
      const age=((t-i*dispatch)%loopSeconds+loopSeconds)%loopSeconds;
      const pose=cabinPose(age);
      const distance=Math.hypot(p.x-pose.x,p.z-pose.z);
      node.visible=distance<235;
      if(!node.visible)return;
      for(let j=0;j<2;j++)panels.current[i*2+j].position.z=(j?1:-1)*(.315+.62*pose.door);
      node.position.set(pose.x,pose.y,pose.z);
      node.rotation.y=pose.yaw;
      if(distance>85)return;
      for(const s of [-1,1]){
        person(api,passengerPose(pose,age,s),2*i+1+s,t,true);
      }
    }));
  });
  return <group ref={group}>
    <IslandTour session={session}/>
    {[...route.meshes,...riders.meshes].map(m=><primitive key={m.uuid} object={m}/>)}
    <mesh geometry={water}><meshStandardMaterial vertexColors roughness={.41} emissive="#032536"/></mesh>
    {land.map(g=><mesh key={g.uuid} geometry={g} material={coast}/>)}
    <mesh ref={sails} geometry={ships}><meshStandardMaterial vertexColors/></mesh>
    <mesh ref={beacon} position={[-1020,32.8,552]}><sphereGeometry args={[2,10,8]}/><meshBasicMaterial color="#fff7ac"/></mesh>
    <group ref={fleet}>{Array.from({length:cabins},(_,i)=><mesh key={i} geometry={cabin}>
      <meshStandardMaterial vertexColors emissive="#311316"/>
      <mesh geometry={glass}><meshStandardMaterial color="#a7e6ff" transparent opacity={.095} depthWrite={false} roughness={.15}/></mesh>
      {[0,1].map(j=><mesh key={j} ref={node=>{panels.current[i*2+j]=node}} position-x={-1.425} geometry={panel}>
        <meshStandardMaterial vertexColors emissive="#281317"/>
        <mesh position-y={1.37}><boxGeometry args={[.015,1.53,.59]}/>
          <meshStandardMaterial color="#a7e6ff" transparent opacity={.095} depthWrite={false} roughness={.15}/>
        </mesh>
      </mesh>)}
    </mesh>)}</group>
  </group>;
}
