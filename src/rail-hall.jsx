import React,{useMemo,useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {staticModel} from './static-model.js';
import {WalkerModel} from './dat-people.jsx';
import {Sign} from './yard.jsx';

function build(){
  const {box,finish}=staticModel();
  const teal='#196058',gold='#f6bb55',metal='#354e58',cream='#f6ebce';
  box('#b2d2e4',0,-.6,0,160,.4,80);
  box('#677579',0,-.18,11,50,.25,9);
  box('#e3d7bd',0,-.15,0,30,.3,16);
  for(let i=-14;i<=14;i++)box('#c9bb9b',i,.005,0,.02,.01,16);
  box(gold,0,.02,-6.2,30,.02,.2);
  for(const x of [-13,-9,-5,-1.5,1.5,5,9,13]){
    box(teal,x,2.4,-1,.23,4.8,.23);
    box(cream,x,4.8,-1,3.8,.24,1);
    box('#9faea6',x,.51,-1,.48,1,.5);
  }
  for(const x of [-3,3,-10,10]){
    box(teal,x,.53,2.2,3,1.06,.95);
    box(gold,x,1.09,2.2,3.2,.1,1);
    box(metal,x,1.38,2.2,.7,.46,.16);
    box(cream,x,2.9,2.2,3.1,.17,1.5);
  }
  for(const x of [-.72,.72]){
    box(metal,x,.52,-1,.38,1,2);
    box('#60dd96',x,1.05,-.25,.3,.06,.2);
  }
  for(const x of [-7,7]){
    box('#97633a',x,.45,-3.6,4,.19,.6);
    box('#97633a',x,.84,-3.9,4,.68,.12);
    for(const dx of [-1.4,1.4])box(metal,x+dx,.24,-3.6,.12,.47,.3);
  }
  for(const x of [-5.2,5.2]){
    box(cream,x,1.44,-9.4,10.2,3.2,2.8);
    box('#125577',x,1.75,-9.4,10.2,1.25,2.85);
    box('#b73d2b',x,.65,-9.4,10.2,.18,2.88);
    box(metal,x,3.1,-9.4,10.1,.15,2.7);
    for(let i=-2;i<=2;i++)box('#172d39',x+i*1.55,1.83,-7.95,1.25,.88,.06);
  }
  for(const x of [-8,-3,3,8])box('#2e666e',x,1.28,-7.9,1.23,2.52,.17);
  for(const x of [-8,0,8]){
    box(metal,x,1.45,8.1,.12,3,.12);
    box(teal,x,2.9,8.1,3,.11,1.25);
  }
  // Six queues baked into the hall mesh, with a clear central aisle.
  for(const x of [-11,-8,-3,3,8,11])for(let i=0;i<8;i++){
    const z=3+i*.61, h=1.48+(i%4)*.07;
    box('#334757',x,.38,z,.34,.75,.28);
    box(['#b95936','#3c8491','#e2ae53','#53678b'][i%4],x,h/2+.22,z,.45,h-.98,.32);
    box('#d69870',x,h-.14,z,.29,.31,.28);
    box('#453127',x,h,z,.32,.13,.31);
  }
  return finish();
}
function Interior({target,station,platform,door}){
  const geometry=useMemo(build,[]);
  const walker=useRef(),pose=useRef({distance:0,moving:false});
  useFrame(({camera},dt)=>{
    const p=walker.current.position,dx=target[0]-p.x,dz=target[1]-p.z;
    const d=Math.hypot(dx,dz),step=Math.min(d,dt*6);
    pose.current.moving=d>.04;
    if(d>.001){
      walker.current.rotation.y=Math.atan2(dx,dz);
      p.x+=step*dx/d;p.z+=step*dz/d;
      pose.current.distance+=step;
    }
    const platformView=Math.min(1,Math.max(0,(-p.z-1)/3));
    camera.position.set(p.x*.96,3.35-.75*platformView,p.z+4.05-.95*platformView);
    camera.lookAt(p.x,1.35,p.z-1.65);
  });
  const sign=(text,x,y,z,w=3)=><Sign key={text+x} position={[x,y,z]} post={false} width={w} height={.67} text={text} color="#12443e" ink="#fff"/>;
  return <>
    <color attach="background" args={['#cbe3f2']}/>
    <hemisphereLight intensity={1.9}/><directionalLight position={[12,22,10]} intensity={1.6}/>
    <mesh geometry={geometry} onAfterRender={({domElement})=>{if(!domElement.dataset.hallReady)domElement.dataset.hallReady="1"}}><meshStandardMaterial vertexColors/></mesh>
    {sign(station+' · Sân '+platform,0,4.35,-.5,5)}
    {[-8,0,8].map((x,i)=>sign(['TRẠM BUÝT','GỬI XE','TAXI'][i],x,2.45,8.12))}
    {[-3,3].map(x=>sign('QUẦY VÉ',x,2.53,2.7))}
    {[-8,-3,3,8].map((x,i)=>sign(['1A','1B','2A','2B'][i],x,2.65,-7.7,1.5))}
    {door&&<mesh position={[door,.04,-5.5]} rotation-x={-Math.PI/2}><ringGeometry args={[.52,.7,32]}/><meshBasicMaterial color="#008644"/></mesh>}
    {[-3,3,-10,10].map((x,i)=><group key={x} position={[x,0,1.35]}><WalkerModel index={i} color="#194766" state={()=>null}/></group>)}
    <group ref={walker}><WalkerModel index={1} color="#ba5625" state={()=>pose.current}/></group>
  </>;
}
export default function RailHall(props){
  return <Canvas dpr={1} camera={{fov:52,far:90}}><Interior {...props}/></Canvas>;
}
