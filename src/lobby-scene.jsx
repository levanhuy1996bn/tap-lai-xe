import {readLook} from './game/appearance.js';
import React,{useLayoutEffect,useRef} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Exterior} from './vehicle-model.jsx';
import {WalkerModel} from './dat-people.jsx';
import {RoadTrafficBody,TwoWheelerBody} from './dat-vehicles.jsx';
import {DAT_CARS} from './dat-vehicle-types.js';
import {StreetTree,Lamp} from './dat-art.jsx';
import {Box,Sign} from './yard.jsx';
import {usePlate} from './plate-editor.jsx';
import {outfits} from './game/on-foot.js';

function Lighting({night}){
  const {scene,gl}=useThree();
  useLayoutEffect(()=>{
    const gen=new THREE.PMREMGenerator(gl),room=new RoomEnvironment();
    // Bake two strip lights into the existing reflection map once per lighting change.
    for(const side of [-1,1]){
      const color=new THREE.Color(side<0?(night?'#66bfff':'#deefff'):'#ffcb82').multiplyScalar(night?5:3);
      const strip=new THREE.Mesh(new THREE.BoxGeometry(.12,.44,5),new THREE.MeshBasicMaterial({color}));
      strip.position.set(side*3,1.4,-.5);
      room.add(strip);
    }
    const env=gen.fromScene(room,.04);
    scene.environment=env.texture;
    scene.environmentIntensity=night?.44:.78;
    return ()=>{scene.environment=null;room.dispose();env.dispose();gen.dispose()};
  },[scene,gl,night]);
  return <>
    <fog attach="fog" args={[night?'#394c70':'#ffe5be',13,75]}/>
    <hemisphereLight args={['#ddeaff','#c8b39d',night?.76:1.42]}/>
    <directionalLight position={[-7,10,-5]} color={night?'#c3d8ff':'#ffeed3'} intensity={night?1.1:2.25}
      castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0004}
      shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9}/>
    <directionalLight position={[4,3,5]} color="#ffbc79" intensity={1.45}/>
  </>;
}

// Batch identical plaza tiles and lane dashes into two draw calls.
function RepeatedBoxes({count,size,color,position}){
  const mesh=useRef();
  useLayoutEffect(()=>{
    const matrix=new THREE.Matrix4();
    for(let i=0;i<count;i++){
      matrix.makeRotationY(position==='grid'&&i%2?Math.PI/2:0);
      const offset=Math.floor(i/2);
      if(position==='grid')matrix.setPosition(i%2?0:offset*1.7-11,0,i%2?offset*1.32-11.6:0);
      else matrix.setPosition(i*3-27,.017,10);
      mesh.current.setMatrixAt(i,matrix);
    }
    mesh.current.instanceMatrix.needsUpdate=true;
    mesh.current.computeBoundingSphere();
  },[count,position]);
  return <instancedMesh ref={mesh} args={[undefined,undefined,count]}>
    <boxGeometry args={size}/><meshStandardMaterial color={color}/>
  </instancedMesh>;
}
const Street=React.memo(function Street({night,season}){
  return <>
    <mesh rotation-x={-Math.PI/2} position-y={-.008} receiveShadow>
      <planeGeometry args={[130,100]}/>
      <meshStandardMaterial color={night?'#465474':'#c6b9a4'} metalness={night?.32:.09} roughness={night?.31:.54}/>
    </mesh>
    {[-1,1].map(side=><group key={side} position={[side*4.8,0,5]}>
      <Box position={[0,1.8,0]} size={[.08,3.6,.08]} color="#29473d"/>
      <Box position={[0,3.55,0]} size={[2.2,.07,.08]} color="#29473d"/>
      {season.colors.map((color,i)=><group key={i} position={[(i-1)*.76,i===1?2.85:3.08,0]}>
        <Box position={[0,.36,0]} size={[.025,.68,.025]} color="#7a5326"/>
        <mesh scale={[1,1.3,1]}><sphereGeometry args={[.26,12,8]}/>
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={night?1.4:.18}/></mesh>
        <Box position={[0,-.44,0]} size={[.06,.23,.06]} color="#fcc765"/>
      </group>)}
      {night&&<pointLight position={[0,2.6,-.4]} color={season.colors[0]} intensity={10} distance={7}/>}
    </group>)}
    <RepeatedBoxes count={28} position="grid" size={[.012,.004,25]} color="#847f79"/>
    <Box position={[0,0,10]} size={[120,.025,7]} color="#505867"/>
    <RepeatedBoxes count={19} position="lane" size={[1.55,.008,.09]} color="#ffdf78"/>
    {[-16,-10,-6,7,11,16].map((x,i)=><group key={x} position={[x,0,5.85]}>
      <Box position={[0,.19,0]} size={[1.75,.38,1.04]} color="#ebe2cf"/>
      <Box position={[0,.41,0]} size={[1.56,.12,.9]} color="#64764c"/>
      <StreetTree seed={i===2?3:i} scale={1.34}/>
    </group>)}
    {[-5,5,14,-14].map(x=><group key={x} position={[x,0,14.5]}>
      <Box position={[0,2.28,0]} size={[.1,4.56,.1]} color="#344952"/><Lamp evening={night}/>
    </group>)}
    {[-3,-2,2,3].map((i,k)=><group key={i} position={[i*6,0,18]}>
      <Box position={[0,4,0]} size={[5.9,8,5]} color={['#cb8468','#f1c278','#6db6a4','#fff2d6'][k]}/>
      {[1.6,5.6].map(y=><group key={y}>
        <Box position={[0,y,-2.53]} size={[4.9,2.5,.16]} color={night?'#f4ae58':'#39596b'}/>
        {[-1.6,0,1.6].map(x=><Box key={x} position={[x,y,-2.67]} size={[.1,2.5,.1]} color="#f1ecdf"/>)}
        <Box position={[0,y+1.32,-2.7]} size={[6,.18,.8]} color="#f5efe2"/>
      </group>)}
      <Sign text={['GẠO','CÀ PHÊ PHỐ','BÁNH MÌ','HOA TƯƠI'][k]} position={[0,3.58,-2.68]} rotation={Math.PI}
        color={k%2?'#0c655d':'#a33a37'} ink="#fff4cf" width={5.75} height={1.12} post={false} fontSize={98}/>
    </group>)}
    <Box position={[0,.01,22]} size={[110,.015,10]} color="#63a5be"/>
    {Array.from({length:29},(_,i)=>{
      const h=4+(i*13%9)*1.56;
      return <group key={i} position={[(i-14)*3.5,0,34+i%4*4]}>
        <Box position={[0,h/2,0]} size={[3.4,h,4]} color={night?'#304664':['#75a0b9','#9db8c8','#dfc8b2'][i%3]}/>
        {[-1,0,1].map(x=><Box key={x} position={[x,h/2,-2.04]} size={[.4,h-.6,.08]} color={night && (i+x)%3===0?'#f4bb70':'#547891'}/>)}
      </group>
    })}
    {[-4,4].map(x=><group key={x} position={[x,0,24]}>
      <Box position={[0,3.2,0]} size={[.32,6.4,.35]} color="#e44d35"/>
      {[-1,1].flatMap(side=>[1,2,3,4].map(n=>{
        const dx=side*n*1.45,dy=3+n*.45;
        return <Box key={side*n} position={[dx/2,1.52+dy/2,0]} rotation={[0,0,Math.atan2(dx,dy)]} size={[.045,Math.hypot(dx,dy),.05]} color="#ffdfb7"/>
      }))}
    </group>)}
    <Box position={[0,1.4,24]} size={[64,.36,.65]} color="#ce5339"/>
  </>;
});

function Motion({angle,paused,truck}){
  const car=useRef(),walk=useRef(),wheels=useRef([]),time=useRef(0);
  const state=useRef({distance:0,moving:true});
  useFrame(({camera,size},dt)=>{
    if(!paused) time.current+=Math.min(dt,.05);
    const t=time.current, a=angle.current+Math.sin(t*.23)*.065;
    const aspect=size.width/size.height;
    const portrait=aspect<=1.04;
    const distance=(truck?10.8:7.75)*Math.max(1,(portrait?1.04:1.55)/aspect);
    const focus=portrait?0:distance*aspect*.126;
    camera.position.set(Math.sin(a)*distance,1.12+distance*.112,-Math.cos(a)*distance);
    camera.lookAt(focus*Math.cos(a),.8 + distance*(portrait ? .035 : -.035),focus*Math.sin(a));
    car.current.position.x=24-(t*5.6)%48;
    wheels.current.forEach(w=>{if(w)w.rotation.x=-t*16});
    walk.current.position.x=(t*1.21+15)%34-17;
    state.current.distance=t*1.21;
    state.current.moving=!paused;
  });
  return <>
    <group ref={car} position={[0,.03,8.3]} rotation-y={Math.PI/2}>
      <RoadTrafficBody vehicle={DAT_CARS.find(v=>v.id==='dat-mpv')} wheelRefs={wheels}/>
    </group>
    <group ref={walk} position={[0,0,14]} rotation-y={-Math.PI/2}>
      <WalkerModel index={3} color="#f09b42" state={()=>state.current}/>
    </group>
  </>;
}

function Display({vehicle,outfit}){
  const plate=usePlate(vehicle.id);
  const front=useRef([]),spin=useRef([]),signals=useRef({});
  const center=(vehicle.body.front+vehicle.body.rear)/2;
  return <>
    {['bicycle','motorcycle'].includes(vehicle.kind)?<group position={[.05,.015,.65]} rotation={[0,-1.04,.1]}>
      <TwoWheelerBody parked bot={{vehicle,travel:0}} wheelRefs={spin}/>
    </group>:<group position={[-.57,.01,0]} rotation-y={-.77}>
      <group position-z={-center}>
        <Exterior key={vehicle.id} vehicle={vehicle} plate={plate} frontWheels={front} spinningWheels={spin} signals={signals} decal=""/>
      </group>
    </group>}
    <group position={[(vehicle.licence==='C1'||vehicle.commercial)?3.48:1.94,.02,-1.22]} rotation-y={-.27}>
      <mesh rotation-x={-Math.PI/2} position-y={.004} scale={[.38,.24,1]}>
        <circleGeometry args={[1,24]}/><meshBasicMaterial color="#0d1825" transparent opacity={.32} depthWrite={false}/>
      </mesh>
      <WalkerModel look={readLook()} index={outfit} color={outfits[outfit][1]} state={()=>null}/>
    </group>
  </>;
}

export default function LobbyScene({season,vehicle,outfit,paused,night}){
  const angle=useRef(0),drag=useRef(null),invalidate=useRef();
  const mobile=matchMedia('(pointer: coarse)').matches;
  React.useEffect(()=>{
    if(!mobile||paused)return;
    const timer=setInterval(()=>{if(!document.hidden)invalidate.current?.()},1000/30);
    return ()=>clearInterval(timer);
  },[mobile,paused]);
  return <div className={'lobby-scene'+(night?' night':'')} aria-label="Kéo để xoay góc nhìn"
    onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{if(drag.current!=null && e.currentTarget.hasPointerCapture(e.pointerId)){
      angle.current-=(e.clientX-drag.current)*.007;drag.current=e.clientX;invalidate.current?.();
    }}}
    onLostPointerCapture={()=>{drag.current=null}}>
    <Canvas camera={{fov:40,near:.06,far:100}} shadows={!mobile} dpr={mobile?1:[1,1.35]} gl={{alpha:true,antialias:!mobile}}
      frameloop={paused||mobile?'demand':'always'} onCreated={state=>{invalidate.current=state.invalidate}}>
      <Lighting night={night}/><Street night={night} season={season}/>
      <Motion angle={angle} paused={paused} truck={(vehicle.licence==='C1'||vehicle.commercial)}/>
      <Display vehicle={vehicle} outfit={outfit}/>
    </Canvas>
  </div>;
}
