import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {failures,startFailure,repairAction,repairHint,repairPoint} from './game/breakdowns.js';
import {Box} from './yard.jsx';

export function FailureSettings({car,enabled,update,close}){
  return <><label className="setting-check">
    <input type="checkbox" checked={enabled} onChange={e=>update('breakdowns',e.target.checked)}/> Sự cố xe trên đường
  </label>
  {enabled&&<>
    <small>Sự cố ngẫu nhiên sau 3 km. Dừng xe để thử ngay. Tắt tùy chọn để bỏ sự cố trong phiên.</small>
    {Object.entries(failures).filter(([k])=>k!=='heat'||car.vehicle.motor!=='electric').map(([k,[label]])=>
      <button key={k} className="button button-light" disabled={!!car.failure||!!car.onFoot||!!car.ferry||Math.abs(car.speed)>.05}
        onClick={()=>{if(startFailure(car,k))close()}}>Thử · {label}</button>)}
  </>}
  </>;
}
export function FailurePrompt({car,refresh}){
  const f=car.failure,hint=repairHint(car);
  const [title,action]=failures[f.kind];
  return <div className="world-service road-failure">
    <b>{title}</b>
    {hint?<span>{hint}</span>:<button disabled={!!f.duration} onClick={()=>{repairAction(car);refresh()}}>
      {f.duration?action+' · '+Math.ceil(f.duration-f.elapsed)+' s':
        f.kind!=='puncture'&&!f.hood?'Mở nắp ca-pô':!f.checked?'Kiểm tra xe':action}
    </button>}
  </div>;
}
export function RepairScene({session,route}){
  const root=useRef(),hood=useRef(),spare=useRef(),marker=useRef(),pack=useRef();
  const {vehicle:v}=session.current;
  const truck=v.licence==='C1'||v.commercial;
  const height=truck?1.54:v.eye[1]*.75;
  const depth=truck?.56:1.14;
  useFrame((_,dt)=>{
    const car=session.current,f=car.failure;
    root.current.visible=!!f;
    if(!f)return;
    const point=repairPoint(car);
    marker.current.position.set(point.x,route.heightAt(point.x,point.z)+.12,point.z);
    marker.current.visible=!!car.onFoot;
    const panel=hood.current;
    const pivot=worldHinge(car,depth);
    panel.position.set(pivot.x,route.heightAt(car.x,car.z)+height,pivot.z);
    panel.rotation.set(f.hood?Math.min(1.08,panel.rotation.x+dt*2):0,car.yaw,0,'YXZ');
    panel.visible=f.hood;
    pack.current.visible=f.hood&&f.kind==='battery';
    pack.current.position.set(point.x,route.heightAt(point.x,point.z),point.z);
    const ratio=f.duration?f.elapsed/f.duration:0;
    spare.current.visible=f.kind==='puncture'&&f.checked;
    spare.current.position.set(point.x-.49*ratio*Math.cos(car.yaw),route.heightAt(point.x,point.z)+v.wheelRadius,point.z+.49*ratio*Math.sin(car.yaw));
    spare.current.rotation.set(0,car.yaw,Math.PI/2,'YXZ');
  });
  return <group ref={root}>
    <mesh ref={marker} rotation-x={-Math.PI/2}><ringGeometry args={[.49,.63,32]}/><meshBasicMaterial color="#ffcd48"/></mesh>
    <group ref={hood}>
      <Box position={[0,0,-depth/2]} size={[v.body.halfWidth*1.65,.08,depth]} color={v.paint??'#466970'}/>
      <Box position={[0,-.055,-depth/2]} size={[v.body.halfWidth*1.38,.04,depth*.8]} color="#303a3c"/>
    </group>
    <group ref={pack}>
      <Box position={[0,.16,0]} size={[.5,.32,.28]} color="#333a3a"/>
      <Box position={[.13,.34,0]} size={[.1,.05,.1]} color="#ef463c"/>
    </group>
    <mesh ref={spare}><cylinderGeometry args={[v.wheelRadius,v.wheelRadius,.22,24]}/><meshStandardMaterial color="#242729"/></mesh>
  </group>;
}
function worldHinge(car,depth){
  const offset=car.vehicle.body.front+depth;
  return {x:car.x+offset*Math.sin(car.yaw),z:car.z+offset*Math.cos(car.yaw)};
}
