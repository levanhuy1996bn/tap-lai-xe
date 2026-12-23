import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Vector3} from 'three';
import {advanceTour,navigateTour,newTour,shuttlePose,stops} from './game/carrier-tour.js';
import {travelAlbum} from './game/travel-album.js';
import {Hull} from './harbor-helm.jsx';
import {vessels} from './game/harbor-helm.js';
import {harborGeometry} from './harbor-model.js';
import {shipGeometry,liftGeometry,deckPlaneGeometry} from './deck-lab-model.js';
import {SavedWalker,WalkerModel} from './dat-people.jsx';
import {Box,Sign} from './yard.jsx';

const shuttle={kind:'passenger',spec:vessels.passenger};
const views=['Chân dung','Nhìn về mũi','Nhìn về đuôi'];
function Scene({tour,keys,shirt,report,capture,guide}){
  const visitors=useRef(),boat=useRef(),guest=useRef(),wake=useRef(),elapsed=useRef(0);
  const [port,ship,lift,plane]=useMemo(()=>[harborGeometry(),shipGeometry(),liftGeometry(),deckPlaneGeometry()],[]);
  const tangent=useMemo(()=>new Vector3(),[]);
  useFrame(({camera,clock,gl,scene},delta)=>{
    const before=tour.phase;
    advanceTour(tour,Math.min(delta,.25),Number(keys.has('right'))-Number(keys.has('left')));
    const b=boat.current;
    b.rotation.y=shuttlePose(tour,b.position,tangent);
    b.position.y=.09*Math.sin(clock.elapsedTime*2);
    wake.current.visible=tour.phase==='out'||tour.phase==='back';
    const visiting=tour.phase==='visit';
    guest.current.visible=visiting&&tour.view===0;
    const wide=camera.aspect>=1;
    if(visiting){
      const stop=stops[tour.stop],x=164+tour.x,y=12+stop.y,z=364+stop.z;
      if(visitors.current)visitors.current.position.set(x,y,z);
      guest.current.position.set(x,y,z);
      const lookout=tour.stop===2;
      guest.current.rotation.y=tour.moving?tour.yaw:(lookout?Math.PI:0);
      if(!tour.view){
        const d=wide?5:6;
        camera.position.set(x-1,y+2.1,z+(lookout?-d:d));
        camera.lookAt(x,y+.85,z);
      }else{
        const side=tour.view===1?1:-1;
        camera.position.set(x,y+1.7,z-(lookout?2:0));
        camera.lookAt(x+side*26,y+(lookout?-7:1),z-(lookout?18:6));
      }
    }else{
      const distance=wide?26:38;
      camera.position.set(8,11,-distance).applyQuaternion(b.quaternion).add(b.position);
      // Keep the camera seaward of the carrier on both approaches.
      const berth=Math.min(1,Math.max(0,(tour.progress-.77)/.13));
      camera.position.z+=berth*Math.max(0,b.position.z+distance-camera.position.z);
      camera.position.y+=berth*6;
      camera.lookAt(b.position.x,2+berth*4,b.position.z);
    }
    elapsed.current+=delta;
    if(before!==tour.phase||elapsed.current>.2){elapsed.current=0;report({...tour})}
    if(capture.current){
      const save=capture.current;
      capture.current=null;
      gl.render(scene,camera);
      gl.domElement.toBlob(save,'image/jpeg',.93);
    }
  });
  return <>
    <color attach="background" args={['#acdce9']}/><fog attach="fog" args={['#b9dce6',180,620]}/>
    <hemisphereLight args={['#fffcec','#bdd5df',1.9]}/>
    <directionalLight position={[30,65,45]} intensity={2}/>
    <mesh position={[100,-.4,220]} rotation-x={-Math.PI/2}><planeGeometry args={[4000,4000]}/><meshStandardMaterial color="#097993"/></mesh>
    <mesh geometry={port}><meshStandardMaterial vertexColors/></mesh>
    <group ref={boat}>
      <Hull boat={shuttle}/>
      <group ref={wake}>{[-1,1].map(i=><Box key={i} position={[i*3.6,-.26,-14]} rotation={[0,-i*.17,0]} size={[.65,.05,14]} color="#b5e7ea"/>)}</group>
    </group>
    <group position={[164,12,364]}>
      <mesh geometry={ship}><meshStandardMaterial vertexColors/></mesh>
      <mesh geometry={lift} position={[-32,0,14]}><meshStandardMaterial vertexColors/></mesh>
      {[-70,-50,-30,-10,10,30,50,70].map(x=><group key={x}>
        <mesh geometry={plane} position={[x,0,-14]}><meshStandardMaterial vertexColors/></mesh>
        <mesh geometry={plane} position={[x,-8,-2]}><meshStandardMaterial vertexColors/></mesh>
      </group>)}
      <Box position={[16,9.85,8.5]} size={[24,.3,5]} color="#527180"/>
      <Box position={[16,11,6.1]} size={[24,.09,.09]} color="#ffbe4a"/>
      {Array.from({length:13},(_,i)=><Box key={i} position={[4+i*2,10.5,6.1]} size={[.07,1,.07]} color="#ebf1ed"/>)}
      <Box position={[-32,-11.2,23.5]} size={[22,.5,3]} color="#627e88"/>
      {Array.from({length:12},(_,i)=><Box key={i} position={[-32,-11+i*.25,22.5-i*.32]} size={[4,.3,.4]} color="#e6c071"/>)}
      <Sign text="HẢI ÂU 71" position={[16,11.7,10.6]} rotation={Math.PI} width={9} height={1.8} color="#153546" ink="#fff" post={false}/>
    </group>
    {guide&&tour.phase==='visit'&&<group ref={visitors}>{[-1,1].map((side,i)=>
      <group key={i} position={[side*1.25,0,0]} rotation-y={tour.stop===2?Math.PI:0}>
        <WalkerModel state={()=>tour} index={i+1} color={i?'#0f9385':'#4568ba'}/>
      </group>)}</group>}
    <group ref={guest}><SavedWalker state={()=>tour} color={shirt}/></group>
  </>;
}

export default function CarrierTour({owner,shirt,close,guide}){
  const tour=useMemo(()=>{
    const t=newTour();
    if(guide?.step){t.phase='visit';t.progress=1;navigateTour(t,Math.min(2,guide.step))}
    return t;
  },[]),keys=useMemo(()=>new Set(),[]),capture=useRef(null);
  const [h,report]=useState({...tour}),[notice,say]=useState(''),[saving,setSaving]=useState(false);
  const visit=h.phase==='visit',back=h.phase==='back',pier=h.phase==='pier',landed=h.phase==='landed';
  useEffect(()=>{
    const key=e=>{
      if(tour.phase!=='visit')return;
      const dir={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'}[e.code];
      if(!dir)return;
      e.preventDefault();
      if(e.type==='keydown')keys.add(dir);else keys.delete(dir);
    };
    const clear=()=>keys.clear();
    window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear);
    return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)};
  },[]);
  function go(action){
    keys.clear();say('');navigateTour(tour,action);report({...tour});
  }
  function photo(){
    if(saving)return;
    keys.clear();setSaving(true);say('Đang lưu ảnh…');
    const place='Hải Âu 71 · '+stops[tour.stop].name;
    capture.current=async image=>{
      try{
        if(!image?.size)throw Error('empty');
        await travelAlbum(owner,'add',{city:'Hải Minh',place,date:Date.now(),image});
        say('Đã lưu vào Máy ảnh → Album · '+place);
      }catch(e){say(e.message==='full'?'Album đầy. Hãy xóa bớt ảnh trên điện thoại.':'Không lưu được ảnh trên máy này.')}
      finally{setSaving(false)}
    };
  }
  return <main className="hm-city hm-port carrier-tour">
    <Canvas dpr={[1,1.5]} camera={{near:.1,far:1500,fov:59}}><Scene {...{tour,keys,shirt,report,capture,guide}}/></Canvas>
    <header><strong>Hải Âu 71 · {visit?stops[h.stop].name:'Tàu trung chuyển'}</strong>
      {guide?guide.cancel:pier&&<button onClick={close}>Ở lại cảng</button>}</header>
    <section>
      {guide?.panel(h)}
      {pier?<><b>HM01 · Bến khách Hải Minh</b><p>Khứ hồi miễn phí · 24 giây mỗi chiều · Tự do tham quan ba điểm trên tàu.</p>
        <button onClick={()=>go('depart')}>Lên tàu ra Hải Âu 71</button></>:landed?
        (!guide&&<button onClick={close}>Lên bờ tại Hải Minh</button>):visit?<>
          <nav>{stops.map(({name},i)=><button disabled={saving} key={name} aria-pressed={i===h.stop} onClick={()=>go(i)}>{name}</button>)}</nav>
          <p>{stops[h.stop].detail} Giữ A/D hoặc nút để đi.</p>
          <nav>{['left','right'].map((dir,i)=><button key={dir} style={{touchAction:'none'}} onPointerDown={e=>{
            e.currentTarget.setPointerCapture(e.pointerId);keys.add(dir);
          }} onLostPointerCapture={()=>keys.delete(dir)}>{i?'Về mũi →':'← Về đuôi'}</button>)}
          <button disabled={saving} onClick={()=>{tour.view=(tour.view+1)%3;report({...tour})}}>Góc nhìn · {views[h.view]}</button></nav>
          <button disabled={saving} onClick={photo}>Chụp ảnh lưu niệm</button>
          <button disabled={saving||(guide&&guide.step<3)} onClick={()=>go('return')}>Đón tàu về Hải Minh</button>
          <p role="status">{notice}</p>
        </>:<><b>{back?'Đang về bến khách Hải Minh':'Đang ra tàu sân bay Hải Âu 71'}</b>
          <progress value={back?1-h.progress:h.progress} max={1}/></>}
    </section>
  </main>;
}
