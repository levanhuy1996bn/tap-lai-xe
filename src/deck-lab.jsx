import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Matrix4,Vector3} from 'three';
import {SavedWalker} from './dat-people.jsx';
import {Box,Sign} from './yard.jsx';
import {deckLab,liftCommand,changeLoad,stepDeck,parked,platform,shipMatrix,travel} from './game/deck-lab.js';
import {shipGeometry,liftGeometry,deckPlaneGeometry} from './deck-lab-model.js';

export function Rig({s,keys,shirt,report}){
  const root=useRef(),lift=useRef(),person=useRef(),plane=useRef(),fleet=useRef(),sock=useRef(),wake=useRef();
  const models=useMemo(()=>[shipGeometry(),liftGeometry(),deckPlaneGeometry()],[]);
  const [ship,platformMesh,aircraft]=models;
  const [point,eye,aim,actual]=useMemo(()=>Array.from({length:4},()=>new Vector3()),[]);
  const frame=useMemo(()=>new Matrix4(),[]);
  const stats=useRef({last:0,frames:0,max:0});
  useLayoutEffect(()=>{
    parked.forEach(({x,z},i)=>fleet.current.setMatrixAt(i,new Matrix4().makeTranslation(x,0,z)));
    fleet.current.instanceMatrix.needsUpdate=true;
  },[]);
  useFrame(({camera,clock,gl},dt)=>{
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    stepDeck(s,held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),Math.min(.1,dt));
    const group=root.current;
    group.position.set(s.x,s.y,s.z);
    group.rotation.set(s.roll,s.heading,s.pitch,'YZX');
    lift.current.position.y=s.lift;
    person.current.position.set(s.person.x,s.person.y,s.person.z);
    person.current.rotation.y=s.person.yaw;
    plane.current.position.set(s.plane.x,s.plane.y,s.plane.z);
    fleet.current.count=s.load;
    sock.current.rotation.set(0,-Math.atan2(s.airZ,s.airX),-.45/(1+Math.hypot(s.airX,s.airZ)),'YZX');
    wake.current.position.set(s.x,0,s.z);
    wake.current.rotation.y=s.heading;
    shipMatrix(s,frame);
    const a=s[s.control],portrait=camera.aspect<1;
    const overview=s.view==='overview';
    if(s.helm){
      eye.set(-210,132,0);aim.set(65,0,0);
    }else if(overview){
      const scale=Math.max(1,1.5/camera.aspect);
      eye.set(-92*scale,108*scale,130*scale);aim.set(0,-3,0);
    }else if(s.view==='follow'&&a.y===-travel&&!s.ride){
      // Stay below the ceiling, switching ends only near the stern.
      const distance=s.control==='plane'?(portrait?31:18):6;
      eye.set(a.x+(a.x<-50?distance:-distance),a.y+4.9,Math.max(-20,Math.min(20,a.z+2)));
      aim.set(a.x,a.y+1,a.z);
    }else if(s.view==='lift'||s.ride){
      const d=portrait?56:36;
      const x=s.view==='lift'?platform.x:a.x;
      eye.set(x-7,s.lift+7,platform.z+d);
      aim.set(x,s.view==='lift'?s.lift:a.y,platform.z);
    }else{
      const d=s.control==='plane'?(portrait?32:19):7;
      eye.set(a.x-d,a.y+d*.51,a.z+d*.18);
      aim.set(a.x+3,a.y+.6,a.z);
    }
    camera.position.copy(eye.applyMatrix4(frame));
    camera.up.set(0,1,0).transformDirection(frame);
    camera.lookAt(aim.applyMatrix4(frame));
    const sample=stats.current;
    sample.frames++;
    if(clock.elapsedTime-sample.last>=.33){
      for(const [obj,local] of [[person.current,s.person],[plane.current,s.plane],[lift.current,{...platform,y:s.lift}]]){
        obj.getWorldPosition(actual);
        point.set(local.x,local.y,local.z).applyMatrix4(frame);
        sample.max=Math.max(sample.max,point.distanceTo(actual));
      }
      report({...s,fps:Math.round(sample.frames/(clock.elapsedTime-sample.last)),calls:gl.info.render.calls,
        triangles:gl.info.render.triangles,drift:sample.max*1000});
      sample.frames=0;sample.last=clock.elapsedTime;
    }
  });
  return <>
    <color attach="background" args={['#a2d6e7']}/><fog attach="fog" args={['#c1dfe5',380,1200]}/>
    <hemisphereLight args={['#fff8ea','#bbd8e0',1.65]}/><directionalLight intensity={2.2} position={[50,70,23]}/>
    <mesh rotation-x={-Math.PI/2}><planeGeometry args={[50000,50000]}/><meshStandardMaterial color="#0d7893"/></mesh>
    {s.helm&&<group position={[s.target[0],0,s.target[1]]}>
      <mesh rotation-x={-Math.PI/2} position={[0,.5,0]}><ringGeometry args={[s.radius-2,s.radius,64]}/><meshBasicMaterial color="#ffcf44"/></mesh>
      <Sign text={s.radius===24?'NEO':'ĐIỂM DẪN'} position={[0,32,0]} rotation={-Math.PI/2} width={42} height={12} color="#164158" ink="#ffe180" post={false}/>
    </group>}
    <group ref={wake} visible={!s.helm||s.speed>0}>
      {[-1,1].map(d=><group key={d} position={[-105,.04,d*21]} rotation-y={d*.17}>
        <Box position={[-30,0,0]} size={[118,.05,3]} color="#a3e4df"/>
        <Box position={[-66,0,d*4]} size={[72,.06,.7]} color="#71c7c9"/>
      </group>)}
    </group>
    <group ref={root}>
      <mesh geometry={ship}><meshStandardMaterial vertexColors/></mesh>
      <mesh ref={lift} geometry={platformMesh} position={[platform.x,0,platform.z]}><meshStandardMaterial vertexColors/></mesh>
      <mesh ref={plane} geometry={aircraft}><meshStandardMaterial vertexColors/></mesh>
      <instancedMesh ref={fleet} args={[aircraft,undefined,parked.length]} frustumCulled={false}><meshStandardMaterial vertexColors/></instancedMesh>
      <group ref={person}><SavedWalker state={()=>s.person} color={shirt}/></group>
      <Sign text="HẢI ÂU   /   71" position={[16,6,21.3]} width={16} height={3} color="#153546" ink="#fff" post={false}/>
      <Box position={[-15,3,22]} size={[.12,6,.12]} color="#e5dace"/>
      <group position={[-15,6,22]} ref={sock}>
        {[0,1,2,3,4].map(i=><mesh key={i} position={[i*.63+.315,0,0]} rotation-z={-Math.PI/2}>
          <cylinderGeometry args={[.38-i*.045,.425-i*.045,.64,12]}/><meshStandardMaterial color={i%2?'#faf3da':'#ff6137'}/>
        </mesh>)}
      </group>
    </group>
  </>;
}
const views={overview:'Toàn tàu',lift:'Thang nâng',follow:'Bám theo'};
export default function DeckLab({shirt,close}){
  const s=useMemo(deckLab,[]),keys=useMemo(()=>new Set(),[]);
  const [h,report]=useState({...s});
  const update=()=>report(prev=>({...prev,...s}));
  useEffect(()=>{
    const key=e=>{
      if(!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
      e.preventDefault();
      if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code);
    };
    const blur=()=>{keys.clear();s.paused=true;update()};
    window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',blur);
    return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',blur)};
  },[]);
  function button(label,on,act,disabled=false){
    return <button key={label} aria-pressed={on} disabled={disabled} onClick={()=>{keys.clear();act();update()}}>{label}</button>;
  }
  return <main className="hm-city hm-port deck-lab">
    <Canvas dpr={[1,1.35]} camera={{fov:55,near:.2,far:2500}}><Rig {...{s,keys,report,shirt}}/></Canvas>
    <header><strong>Hải Âu 71 · Thử boong</strong><button onClick={close}>Về cảng</button></header>
    <aside>Gió tương đối {Math.hypot(h.airX,h.airZ).toFixed(1)} m/s · Nghiêng {(h.roll*57.3).toFixed(1)}°
      <br/>{h.load+1} máy bay · {h.fps??'…'} FPS · {h.calls??0} lệnh vẽ · {(h.triangles??0).toLocaleString('vi')} tam giác
      <br/>Lệch tọa độ tối đa {(h.drift??0).toFixed(3)} mm</aside>
    <section>
      <b role="status">{h.paused?'Tạm dừng':h.message||(h.ride?'Thang đang chạy':h.lift===0?'Boong bay':'Khoang chứa')} · {h.lift.toFixed(1)} m</b>
      {button(h.lift===0?'Hạ thang':'Nâng thang',false,()=>liftCommand(s),h.paused||!!h.ride)}
      {button(h.paused?'Tiếp tục':'Tạm dừng',h.paused,()=>s.paused=!s.paused)}
      <nav>{Object.entries(views).map(([id,label])=>button(label,h.view===id,()=>s.view=id))}
        {button('Đi bộ',h.control==='person',()=>s.control='person')}
        {button('Kéo máy bay',h.control==='plane',()=>s.control='plane')}</nav>
      <nav>{[['KeyW','Mũi ↑'],['KeyS','Đuôi ↓'],['KeyA','Trái ←'],['KeyD','Phải →']].map(([k,label])=>
        <button key={k} disabled={h.paused||!!h.ride} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add(k)}} onLostPointerCapture={()=>keys.delete(k)}>{label}</button>)}</nav>
      <details><summary>Gió, hướng tàu và tải mô hình</summary>
        <nav>{[0,7,16].map(n=>button('Gió '+n+' m/s',h.wind===n,()=>s.wind=n))}</nav>
        <nav>{['Vòng phải','Đi thẳng','Vòng trái'].map((label,i)=>button(label,h.turn===i-1,()=>s.turn=i-1))}
          {[0,4,9].map(n=>button((n+1)+' máy bay',h.load===n,()=>changeLoad(s,n)))}</nav>
        <p>WASD hoặc giữ nút để di chuyển. Đưa cả thân và cánh qua vạch vàng trước khi chạy thang. Chưa mở cất và hạ cánh.</p>
      </details>
    </section>
  </main>;
}
