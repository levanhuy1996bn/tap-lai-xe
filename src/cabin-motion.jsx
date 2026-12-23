import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Object3D,Vector3} from 'three';
import {entryGeometry,driverPose} from './game/vehicle-pose.js';
import {RoundedPart} from './rounded-part.jsx';

export function DriverControls({vehicle,session,signals}){
  const wheel=useRef(),limbs=useRef(),foot=useRef();
  const [obj,axis,up]=useMemo(()=>[new Object3D(),new Vector3(),new Vector3(0,1,0)],[]);
  const radius=driverPose(vehicle,0,0).rim;
  const amount=useRef(0);
  useFrame((_,dt)=>{
    const car=session.current;
    amount.current+=(Number(!!(signals?.current.brake?.visible||car.braking))-amount.current)*(1-Math.exp(-14*dt));
    const p=driverPose(vehicle,car.steer??0,amount.current);
    wheel.current.rotation.z=p.yaw;
    foot.current.position.set(...p.foot);
    function segment(i,a,b){
      axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      obj.scale.set(.047,axis.length(),.047);
      obj.position.set(...a).addScaledVector(axis,.5);
      obj.quaternion.setFromUnitVectors(up,axis.normalize());
      obj.updateMatrix();limbs.current.setMatrixAt(i,obj.matrix);
    }
    for(let i=0;i<2;i++){
      const s=i?1:-1,hand=p.hands[i],elbow=[s*.243,-.429+.28*(hand[1]+.24),-.23];
      segment(2*i,[s*.18,-.25,-.08],elbow);
      segment(2*i+1,elbow,hand);
    }
    limbs.current.instanceMatrix.needsUpdate=true;
  });
  return <>
    <instancedMesh ref={limbs} args={[null,null,4]} frustumCulled={false}>
      <cylinderGeometry args={[.92,1,1,9]}/><meshStandardMaterial color="#c68c68"/>
    </instancedMesh>
    <group position={[0,-.24,-.47]} rotation-x={-.28}>
      <group ref={wheel}>
        <mesh><torusGeometry args={[radius,.018,9,36]}/><meshStandardMaterial color="#1d252d"/></mesh>
        <RoundedPart size={[radius*2,.042,.03]} radius={.012} color="#4a5054"/>
        <RoundedPart size={[.116,.086,.048]} radius={.018} color="#181f26"/>
        {[-1,1].map(s=><mesh key={s} position={[s*radius,0,0]}><sphereGeometry args={[.052,10,8]}/><meshStandardMaterial color="#cb906b"/></mesh>)}
      </group>
    </group>
    <group ref={foot}>
      <RoundedPart size={[.113,.082,.21]} radius={.034} color="#25282f"/>
      <RoundedPart position={[0,-.016,-.108]} size={[.1,.09,.028]} radius={.006} color="#575a60"/>
    </group>
  </>;
}

export function BoardingDoor({session,vehicle}){
  const ref=useRef(),panel=useRef(),g=useMemo(()=>entryGeometry(vehicle),[vehicle]);
  useFrame(()=>{
    const car=session.current,step=car.doorStep;
    const u=step?(performance.now()-step.at)/520:2;
    ref.current.visible=u>=0&&u<1;
    if(!ref.current.visible)return;
    const side=Math.sign((step.edge.x-car.x)*Math.cos(car.yaw)-(step.edge.z-car.z)*Math.sin(car.yaw))||-1;
    ref.current.position.set(side*g.width,g.floor,g.hinge);
    ref.current.scale.x=side;
    panel.current.rotation.y=1.06*Math.sin(Math.PI*u);
  });
  const h=g.roof-g.floor;
  return <group ref={ref} visible={false}>
    <group ref={panel}>
      <RoundedPart position={[0,h*.27,g.length*.5]} size={[.09,h*.54,g.length]} radius={.038} color={vehicle.paint}/>
      <RoundedPart position={[0,h*.76,g.length*.5]} size={[.035,h*.44,g.length]} radius={.016} color="#385368"/>
      <RoundedPart position={[.06,h*.49,g.length*.82]} size={[.027,.036,.19]} radius={.012} color="#d3dce2" metalness={.5}/>
    </group>
    <RoundedPart position={[.075,0,g.length*.5]} size={[.21,.059,g.length]} radius={.016} color="#252f39"/>
  </group>;
}
