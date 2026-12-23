import {crew,voyages} from './game/captain.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {Box} from './yard.jsx';
import {helmCommand,mooring,stepHelm} from './game/harbor-helm.js';

const views=['Bám đuôi','Buồng lái','Cập bến'];
const keys={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',KeyC:'center',Space:'neutral',
  ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyV:'view',KeyP:'pause'};
const gold='#ffbf4e',teal='#155764',ivory='#fff6df',glass='#254359';

export function Hull({boat,wheel}){
  const big=boat.kind==='passenger';
  const {beam:w,length:l}=boat.spec;
  return <>
    <Box position={[0,.27,-l*.06]} size={[w,1.04,l*.88]} color={big?teal:'#c25233'}/>
    {[0,1,2,3].map(i=><Box key={i} position={[0,.27,l*(.395+.03*i)]} size={[w*(.93-.21*i),1.04,l*.031]} color={teal}/>)}
    <Box position={[0,.84,-l*.06]} size={[w+.03,.12,l*.88]} color={ivory}/>
    {[-1,1].map(side=><group key={side}>
      <Box position={[side*w*.49,1.14,0]} size={[.07,.41,l*.76]} color={ivory}/>
      <Box position={[side*w*.49,1.38,l*.32]} size={[.12,.12,.25]} color={side===1?'#ef403a':'#36e990'}/>
      <Box position={[side*w*.34,2.06,l*.28]} size={[.08,2.2,.1]} color={teal}/>
    </group>)}
    {boat.kind==='yacht'&&<group>
      <Box position={[0,1.65,-3]} size={[3.6,1.6,5.4]} color={ivory}/>
      <Box position={[0,2.65,-3]} size={[3.35,.64,5.1]} color={glass}/>
      <Box position={[0,3.1,-3]} size={[3.8,.25,5.5]} color={ivory}/>
      <Box position={[0,3.94,-4]} size={[.11,1.6,.12]} color={gold}/>
    </group>}
    {boat.kind==='express'&&[-1,1].map(d=><group key={d}>
      <Box position={[d*.75,1.18,-1.6]} size={[.8,.65,4.7]} color={glass}/>
      <Box position={[d*1.48,1.93,-.9]} size={[.08,2,.08]} color={gold}/>
      <Box position={[d*.78,2.93,-.9]} size={[1.56,.16,5.3]} color={teal}/>
    </group>)}
    {big?<group>
      <Box position={[0,1.42,-3]} size={[4.4,1,10]} color={ivory}/>
      <Box position={[0,2.42,-3]} size={[4.32,1.25,10]} color={glass}/>
      {Array.from({length:8},(_,i)=><Box key={i} position={[0,2.42,i*1.32-7.65]} size={[4.4,1.3,.12]} color={ivory}/>)}
      <Box position={[0,3.16,-1.5]} size={[4.6,.28,13.5]} color={ivory}/>
      <Box position={[0,3.68,-4]} size={[1.6,.8,2]} color={teal}/>
    </group>:<Box position={[0,1,-l*.48]} size={[.73,1.03,.44]} color={glass}/>}
    <group position={[0,0,l*.28]}>
      <Box position={[0,1.28,0]} size={[w*.7,.84,.44]} color={teal}/>
      <Box position={[0,1.68,-.05]} size={[w*.7,.08,.5]} color={gold}/>
      <group position={[0,1.54,-.31]} ref={wheel}>
        <mesh><torusGeometry args={[.22,.024,8,28]}/><meshStandardMaterial color="#1a2831"/></mesh>
        {[0,1,2].map(i=><group key={i} rotation-z={i*2*Math.PI/3}>
          <Box position={[0,.11,0]} size={[.024,.22,.03]} color={ivory}/>
        </group>)}
      </group>
    </group>
  </>;
}

export function HelmScene({boat}){
  const hull=useRef(),wheel=useRef(),wake=useRef(),marker=useRef();
  const eye=useMemo(()=>new THREE.Vector3(),[]);
  const lift=useRef(0);
  const {length:l,beam:w}=boat.spec;
  useFrame(({camera,size},dt)=>{
    stepHelm(boat,Math.min(dt,.25));
    const {x,z,yaw,heave,pitch,roll,view}=boat,c=Math.cos(yaw),s=Math.sin(yaw);
    const y=heave-.64;
    hull.current.position.set(x,y,z);
    hull.current.rotation.set(pitch,yaw,roll,'YXZ');
    wheel.current.rotation.z=boat.blade*2;
    wake.current.scale.z=Math.min(1,Math.abs(boat.speed)/5);
    wake.current.visible=boat.speed>.25;
    const m=mooring(boat);
    marker.current.position.set(m.x,-.51,28);
    const portrait=size.width<size.height;
    camera.up.set(0,1,0);
    if(boat.rearView){
      camera.position.set(x+s*(l*.55),heave+4,z+c*(l*.55));
      camera.lookAt(x-s*24,heave,z-c*24);
    }else if(view===1){
      eye.set(0,2.12,l*.28-1.57).applyQuaternion(hull.current.quaternion).add(hull.current.position);
      camera.position.copy(eye);
      camera.lookAt(x+s*28,eye.y-5.6-pitch*13,z+c*28);
      camera.rotateZ(roll*.45);
    }else if(view===2){
      const height=(l+14)*(portrait?1.45:1.18);
      camera.position.set(x,height,z+1);
      camera.lookAt(x,0,z+(portrait?height*.13:0));
    }else{
      const dist=(l+6)*(portrait?1.27:1);
      // Lift the chase camera when the freighter or warehouse is behind the boat.
      let obstruction=0;
      for(let i=1;i<=12;i++){
        const px=x-s*dist*i/12,pz=z-c*dist*i/12;
        if(pz<5||Math.abs(px-100)<39&&Math.abs(pz-20)<10||Math.abs(px+10)<5&&Math.abs(pz-30)<12){
          obstruction=1;break;
        }
      }
      lift.current=THREE.MathUtils.damp(lift.current,obstruction,8,dt);
      const back=dist*(1-.78*lift.current);
      camera.position.set(x-s*back,dist*(.53+.55*lift.current),z-c*back);
      camera.lookAt(x+s*(portrait?-3:2),1,z+c*(portrait?-3:2));
    }
  });
  return <>
    <group ref={hull}>
      <Hull boat={boat} wheel={wheel}/>
      <group ref={wake} position={[0,.11,-l/2]}>
        {[-1,1].map(d=><group key={d} rotation-y={d*.25}>
          {[0,1,2].map(i=><Box key={i} position={[d*(w*.39-i*.32),0,-4+i*.6]} size={[.14,.045,8-i*1.3]} color={i?'#6ed5ce':'#e9ffff'}/>)}
        </group>)}
      </group>
    </group>
    {boat.goal&&<group position={[boat.goal[0],0,boat.goal[1]]}>
      <mesh rotation-x={-Math.PI/2} position-y={-.46}><ringGeometry args={[9.6,10,48]}/><meshBasicMaterial color="#ffe16d" side={THREE.DoubleSide}/></mesh>
      <mesh position-y={4}><cylinderGeometry args={[.08,.16,9,8]}/><meshStandardMaterial color={gold}/></mesh>
      <Box position={[1.35,7.5,0]} size={[2.7,1.7,.15]} color="#fa6c30"/>
    </group>}
    <group visible={!boat.goal} ref={marker}>{[-1,1].map(d=><group key={d}>
      <Box position={[d*(w*.5+.75),0,0]} size={[.15,.1,l+3]} color={gold}/>
      <Box position={[0,0,d*(l*.5+1.5)]} size={[w+1.5,.1,.15]} color={gold}/>
    </group>)}</group>
  </>;
}

export function HelmPanel({boat,leave,reset,trip,busy,error,save}){
  const [confirm,ask]=useState(false);
  function exit(){
    if(!trip)return leave();
    boat.paused=true;
    ask(true);
  }
  const [,refresh]=useState(0);
  const draw=()=>refresh(x=>x+1);
  function command(cmd){if(cmd==='view')boat.rearView=false;helmCommand(boat,cmd);draw()}
  useEffect(()=>{
    const down=e=>{
      if(e.code==='Escape'){exit();return}
      if(confirm||busy)return;
      if(!keys[e.code]||e.ctrlKey||e.metaKey||e.altKey)return;
      e.preventDefault();
      if(!e.repeat)command(keys[e.code]);
    };
    const blur=()=>{boat.paused=true;draw()};
    const tick=setInterval(draw,125);
    window.addEventListener('keydown',down);
    window.addEventListener('orientationchange',blur);window.addEventListener('blur',blur);
    return ()=>{clearInterval(tick);window.removeEventListener('keydown',down);window.removeEventListener('orientationchange',blur);window.removeEventListener('blur',blur)};
  },[boat,leave,confirm,busy,trip]);
  const m=mooring(boat);
  const goal=boat.goal,v=voyages[trip?.kind];
  const dx=goal?goal[0]-boat.x:m.dx,dz=goal?goal[1]-boat.z:m.dz;
  const bearing=Math.atan2(dx,dz)-boat.yaw;
  const relative=Math.atan2(Math.sin(bearing),Math.cos(bearing));
  const toward=Math.abs(relative)>2.5?'sau lái':Math.abs(relative)<.25?'trước mũi':relative>0?'bên trái':'bên phải';
  const hint=boat.atMark?'Đã qua điểm dẫn · Xác nhận để đi tiếp':boat.paused?'Đã tạm dừng':boat.docked?'Đã neo · '+m.name:boat.warning?'Chạm giới hạn · Đảo ga để rời vật cản':
    goal?crew[trip.roster[0]]+' báo điểm '+(trip.index+1)+'/'+v.points.length+' · '+Math.ceil(Math.hypot(dx,dz))+' m '+toward:
    m.ready?'Có thể neo tàu':!m.near?'Đưa tàu vào ô vàng · V đổi góc nhìn':!m.aligned?'Căn thân song song với cầu':'Về ga 0 · Giảm tốc dưới 0,45 m/s';
  return <>
    <header><strong>{boat.spec.name}</strong><button disabled={busy} onClick={exit}>{trip?'Bàn giao':'Rời tập lái'}</button></header>
    <section className="helm-panel">
      {trip&&<div className="voyage-status">{trip.aboard} khách · {Math.floor((Date.now()-trip.started)/1000)}/{v.seconds} s · Va chạm {boat.log.hits} · Êm {Math.max(0,100-Math.floor(boat.log.rough)*3)}/100</div>}
      {error&&<p role="alert">{error}</p>}
      {confirm?<><p>Bàn giao sẽ kết thúc chuyến và không nhận tiền công.</p><button onClick={()=>{boat.paused=false;ask(false)}}>Tiếp tục lái</button><button disabled={busy} onClick={leave}>Xác nhận bàn giao</button></>:<>
      <b>{views[boat.view]} · {boat.speed.toFixed(1)} m/s · Ga {boat.throttle} · Lái {Math.round(boat.blade*180/Math.PI)}°</b>
      {!goal&&<p>{m.name} · {m.gap.toFixed(1)} m {!m.near&&toward} · Góc lệch {Math.round(m.skew*180/Math.PI)}° · Dòng {boat.current.toFixed(2)} m/s</p>}
      <span role="status">{hint}</span>
      {trip&&boat.log.load>1.25&&<p>{crew[trip.roster[1]]} nhắc giảm ga và trả lái nhẹ để khách đỡ xóc.</p>}
      {!boat.docked&&!boat.atMark&&<nav>{Object.entries({left:'A · Trái',up:'W · Ga +',right:'D · Phải',center:'C · Thẳng',down:'S · Ga −',neutral:'Ga 0'}).map(([key,name])=>
        <button key={key} disabled={boat.paused} onClick={()=>command(key)}>{name}</button>)}</nav>}
      {trip&&!goal&&!boat.docked&&<button aria-pressed={!!boat.trim} onClick={()=>command('trim')}>{crew[trip.roster[2]]} · Bù dòng {boat.trim?'bật':'tắt'}</button>}
      {trip&&(boat.atMark||boat.docked)?<button disabled={busy} onClick={save}>{boat.docked?'Trả khách và đánh giá':'Xác nhận điểm dẫn'}</button>:
      <button disabled={!!goal||boat.paused||!boat.docked&&!m.ready} onClick={()=>command(boat.docked?'cast':'moor')}>{boat.docked?'Rời bến':trip?crew[trip.roster[2]]+' · Neo tàu':'Neo tàu'}</button>}
      <button onClick={()=>{boat.rearView=!boat.rearView;draw()}}>{boat.rearView?'Căn lại góc':'Nhìn sau'}</button>
      <button onClick={()=>command('view')}>Đổi góc nhìn</button>
      <button onClick={()=>command('pause')}>{boat.paused?'Tiếp tục':'Dừng'}</button>
      {!trip&&<button onClick={reset}>Tập lại</button>}
      </>}
    </section>
  </>;
}
