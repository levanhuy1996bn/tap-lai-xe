import {equipmentPosition} from './game/rescue.js';
import {payloadRatio} from './game/special-career.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {MathUtils} from 'three';
import {specialGeometry} from './special-body.js';
import {transitWheel,transitStyles} from './transit-body.js';
import {Light} from './transit-model.jsx';
import {Sign,Box} from './yard.jsx';

const wheel=transitWheel();

export function BusDoors({vehicle,session,toolPreview}){
  const panels=useRef([]);
  const {front,rear,halfWidth}=vehicle.body;
  const {bays,height}=transitStyles[vehicle.transitId];
  const span=(rear-front-.34)/bays;
  const openings=[Math.min(span-.06,-vehicle.wheelbase-front-vehicle.wheelRadius-.2),span-.06];
  useFrame((_,dt)=>{
    const target=session?.current?.toolActive??toolPreview;
    panels.current.forEach((mesh,i)=>{
      const gap=openings[Math.floor(i/2)]*(target ? .67 : .25);
      mesh.position.z=(i%2?1:-1)*(session?MathUtils.damp(Math.abs(mesh.position.z),gap,6,dt):gap);
    });
  });
  return openings.map((size,i)=><group key={i} position={[halfWidth+.066,0,front+(i ? .17+3.5*span : .15+size/2)]}>
    {[-1,1].map((side,j)=><group key={j} ref={el=>{panels.current[2*i+j]=el}} position-z={side*size*.25}>
      <Box position={[0,1.52,0]} size={[.048,height-.61,size*.494]} color="#18232b"/>
      <Box position={[.027,1.65,0]} size={[.019,height-.99,size*.406]} color="#294a59"/>
      <Box position={[.045,1.25,-side*size*.17]} size={[.033,.36,.034]} color="#c6d2d5"/>
    </group>)}
  </group>);
}

export function TaxiLight({session,toolPreview}){
  const led=useRef();
  useFrame(()=>{led.current.visible=!!(session?.current?.toolActive??toolPreview)});
  return <group position={[0,1.69,-1.33]}>
    {[0,Math.PI].map(angle=><Sign key={angle} text="TAXI" rotation={angle}
      position={[0,0,Math.cos(angle)*.055]} width={.66} height={.235} color="#ffda4c" post={false} fontSize={130}/>)}
    <group ref={led}><Light position={[0,.14,0]} size={[.63,.059,.18]} color="#37ff9c"/></group>
  </group>;
}

export function SpecialBody({vehicle,frontWheels,spinningWheels,signals,session,toolPreview}){
  const {special,body:{front,rear,halfWidth:w},wheelRadius}=vehicle;
  const plant=['tractor','harvest','digger','roller'].includes(special);
  const parts=useMemo(()=>specialGeometry(vehicle),[vehicle]);
  const meshes=useRef([]),travel=useRef(0);
  useEffect(()=>()=>parts.forEach(p=>p.geometry.dispose()),[parts]);
  useFrame(({clock},dt)=>{
    const car=session?.current;
    const on=car?car.toolActive:toolPreview;
    const t=travel.current=car?(car.operation?.group?equipmentPosition(car):MathUtils.damp(travel.current,on?1:0,4,dt)):Number(!!on);
    for(let i=1;i<parts.length;i++){
      const mesh=meshes.current[i];
      if(!mesh)continue;
      const {motion,pivot,factor}=parts[i],v=factor*t;
      switch(motion){
        case 'pitch':mesh.rotation.x=v;break;
        case 'yaw':mesh.rotation.y=v;break;
        case 'lift':mesh.position.y=pivot[1]+v;break;
        case 'slide':mesh.position.z=pivot[2]+v;break;
        case 'ramp':mesh.position.z=pivot[2]+1.26*t;mesh.rotation.x=-v;mesh.position.y=pivot[1]-.45*t;break;
        case 'water':mesh.visible=car?.operation?.group?car.operation.type==='wash'&&t>0:!!on;break;
        case 'spinY':mesh.rotation.y+=dt*7*v;break;
        case 'spinZ':mesh.rotation.z+=dt*1.5*v;break;
        case 'spinX':mesh.rotation.x-=dt*3*v;break;
        case 'roll':
          mesh.rotation.x=-(car?.travel??0)/.78;
          mesh.position.y=pivot[1]+.012*t*Math.sin((car?.datClock??clock.elapsedTime)*54);
          break;
      }
    }
  });
  const label=({fire:'114',ladder:'114',ambulance:'115',reefer:'−18 °C',limo:'LIMOUSINE',van:'GIAO HÀNG',tanker:'DỄ CHÁY',prime:'TURBO'})[special];
  return <>
    {parts.map(({geometry,pivot,motion},i)=><mesh key={motion+i} geometry={geometry} position={pivot}
      ref={el=>{meshes.current[i]=el}} castShadow={motion!=='water'} receiveShadow>
      <meshStandardMaterial onBeforeCompile={surfaceFinish} vertexColors roughness={.49} metalness={.18}/>
    </mesh>)}
    {label&&<Sign text={label} post={false} position={[0,vehicle.eye[1]+.247,front+(['van','limo','ambulance'].includes(special) ? .72 : -.05)]}
      rotation={Math.PI} color="#142532" ink="#ffe7a3" width={1.15} height={.207} fontSize={123}/>}
    {vehicle.tires.map(({x,z,front:steer},i)=>{
      if(special==='digger'||(special==='roller'&&steer))return null;
      const radius=wheelRadius*(special==='tractor'&&steer ? .72 : 1);
      return <group key={i} position={[x,radius,z]} ref={node=>{if(steer)frontWheels.current[i]=node}}>
        <group ref={node=>{spinningWheels.current[i]=node}}>
          <mesh geometry={wheel} scale={radius} castShadow><meshStandardMaterial vertexColors roughness={.68}/></mesh>
        </group>
      </group>;
    })}
    {[-1,1].map(s=><group key={s} visible={false} ref={el=>{signals.current[s<0?'left':'right']=el}}>
      {!plant&&<Light position={[s*w*.8,.93,front-.064]} size={[.23,.077,.025]} color="#ffac0a"/>}
      <Light position={[s*w*.81,.8,rear+.089]} size={[.18,.08,.024]} color="#ffac0a"/>
    </group>)}
    <group visible={false} ref={el=>{signals.current.brake=el}}>
      {[-1,1].map(s=><Light key={s} position={[s*w*.8,.91,rear+.085]} size={[.31,.132,.025]} color="#ff2026"/>)}
    </group>
  </>;
}

export function SpecialConsole({vehicle,session}){
  const gauge=useRef(),led=useRef();
  useFrame(()=>{
    const car=session?.current;
    gauge.current.scale.x=car?Math.min(1,payloadRatio(car)*2):0;
    led.current.visible=!!car?.toolActive;
  });
  return <group position={[.35,1.79,-3.61]} rotation-x={-.32}>
    <Sign text={vehicle.action} post={false} position={[0,.024,0]}
      color="#102838" ink="#d5f8fb" width={.33} height={.078} fontSize={88}/>
    <Box position={[-.023,-.035,.009]} size={[.26,.019,.006]} color="#172b35"/>
    <group ref={gauge} position={[-.153,-.035,.014]}>
      <Box position={[.13,0,0]} size={[.26,.016,.005]} color="#ffb744"/>
    </group>
    <group ref={led}><Box position={[.137,-.035,.015]} size={[.026,.022,.008]} color="#35ff98"/></group>
  </group>;
}

function surfaceFinish(shader){
  shader.vertexShader='attribute float finishId; varying float finishKind;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\nfinishKind=finishId;');
  shader.fragmentShader='varying float finishKind;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if(finishKind>.5)roughnessFactor=finishKind>2.5?.15:finishKind>1.5?.29:.32;
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      if(finishKind>.5)metalnessFactor=finishKind>2.5?.08:finishKind>1.5?.65:.24;
    `).replace('#include <opaque_fragment>',`
      if(finishKind>.5){
        vec3 ray=reflect(-normalize(vViewPosition),normal);
        float sky=inverseTransformDirection(ray,viewMatrix).y;
        float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        float strength=finishKind>2.5?.32:finishKind>1.5?.22:.045;
        vec3 light=ambientLightColor;
        #if NUM_HEMI_LIGHTS > 0
          light+=hemisphereLights[0].skyColor*.43;
        #endif
        outgoingLight+=light*(strength+.17*edge)*(.13+.87*smoothstep(-.12,.13,sky));
      }
      #include <opaque_fragment>
    `);
}
