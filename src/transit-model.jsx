import {useFrame} from '@react-three/fiber';
import React from 'react';
import {Sign} from './yard.jsx';
import {transitGeometry,transitStyles,transitWheel} from './transit-body.js';
export function Light({ position, size, color }) {
  return <mesh position={position}>
    <boxGeometry args={size} />
    <meshBasicMaterial color={color} />
  </mesh>;
}

// Only four fixed traffic bodies. Share their static geometry across all traffic slots.
const transitMeshes=new Map();
const wheelGeometry=transitWheel();
function TipperLoad({kind,exchange,pickup}){
  const mesh=React.useRef();
  useFrame(()=>{
    const t=exchange?Math.min(1,(performance.now()-exchange.begin)/exchange.duration):1;
    const progress=t*t*(3-2*t);
    const fill=exchange&& !pickup?1-progress:progress;
    mesh.current.visible=fill>0;
    mesh.current.position.y=1.36+.92*fill;
  });
  return <mesh ref={mesh} position={[0,2.28,-.66]} scale={[1.01,.43,2]}>
    <sphereGeometry args={[1,12,6]}/><meshStandardMaterial color={kind==='sand'?'#d2ae73':'#787979'} flatShading/>
  </mesh>;
}
export function TransitBody({movingBed=false,vehicle,wheelRefs,signals,frontWheels,bulk}){
  const {body,wheelRadius,wheelbase,transitId,paint}=vehicle;
  const id=transitId??vehicle.id;
  const {height,route}=transitStyles[id];
  const geometry=React.useMemo(()=>{
    if(transitId)return transitGeometry({...vehicle,id,movingBed});
    if(!transitMeshes.has(id))transitMeshes.set(id,transitGeometry(vehicle));
    return transitMeshes.get(id);
  },[id,transitId,paint,movingBed]);
  React.useEffect(()=>()=>{if(transitId)geometry.dispose()},[geometry,transitId]);
  return <>
    {!movingBed&&vehicle.id==='tipper'&&(vehicle.carrying||bulk?.exchange)&&
      <TipperLoad kind={vehicle.carrying??bulk.kind} exchange={bulk?.exchange} pickup={bulk?.pickup}/>}
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={.52} metalness={.12}/>
    </mesh>
    {route&&<Sign text={route} width={body.halfWidth*1.48} height={.245} position={[0,height-.29,body.front-.045]}
      rotation={Math.PI} color="#14212a" ink="#ffc451" fontSize={113} post={false}/>}
    {signals&&<>
      {[-1,1].map(side=><group key={side} visible={false} ref={node=>{signals.current[side<0?'left':'right']=node}}>
        <Light position={[side*(body.halfWidth-.3),.64,body.front-.06]} size={[.32,.06,.02]} color="#ffab16"/>
        <Light position={[side*(body.halfWidth-.2),.95,body.rear+.06]} size={[.17,.1,.02]} color="#ffab16"/>
      </group>)}
      <group visible={false} ref={node=>{signals.current.brake=node}}>
        {[-1,1].map(side=><Light key={side} position={[side*(body.halfWidth-.2),.81,body.rear+.06]}
          size={[.17,.15,.025]} color="#ff2121"/>)}
      </group>
    </>}
    {[-1,1].map((side,k)=>[0,-wheelbase].map((z,i)=>
      <group key={k*2+i} position={[side*(body.halfWidth-wheelRadius*.135),wheelRadius,z]}
        ref={node=>{if(i&&frontWheels)frontWheels.current[k]=node}}>
        <mesh geometry={wheelGeometry} scale={wheelRadius} castShadow ref={ref=>{wheelRefs.current[k*2+i]=ref}}>
          <meshStandardMaterial vertexColors roughness={.7}/>
        </mesh>
      </group>))}
  </>;
}
