import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Object3D} from 'three';
import {dirtLevel} from './game/maintenance.js';

// One draw call for the spots on both sills, including on low quality.
export function RoadGrime({session,vehicle}){
  const spots=useRef(),spray=useRef(),arch=useRef();
  const height=vehicle.commercial||vehicle.licence==='C1'?4:2.5;
  const marker=useMemo(()=>new Object3D(),[]);
  const {halfWidth:w,front,rear}=vehicle.body;
  const last=useRef(null);
  useFrame(()=>{
    const car=session.current;
    const elapsed=(performance.now()-(car.washStart??-10000))/2400;
    const washing=elapsed>=0&&elapsed<1;
    const level=washing?car.washFrom*(1-elapsed):dirtLevel(car);
    const n=Math.ceil(level*1.2);
    spots.current.visible=n>0;
    if(n!==last.current){
      last.current=n;
      spots.current.count=n;
      for(let i=0;i<n;i++){
        const t=i*47%121/121;
        marker.position.set((w-.035)*(i%2?1:-1),.31+.37*(i*29%119)/119,front+.35+t*(rear-front-.7));
        marker.scale.set(.073,.022+.008*(i%6),.06+.025*(i%5));
        marker.updateMatrix();
        spots.current.setMatrixAt(i,marker.matrix);
      }
      spots.current.instanceMatrix.needsUpdate=true;
    }
    spray.current.visible=washing;
    arch.current.visible=washing;
    if(!washing)return;
    const z=front+(rear-front)*(.5-.46*Math.cos(elapsed*2*Math.PI));
    arch.current.position.z=z;
    for(let i=0;i<88;i++){
      const t=(elapsed*7+i*.317)%1;
      marker.position.set((i%2?-1:1)*(w+.52-.65*t),height*(1-t)+.1*t,z+(i%11-5)*.1);
      marker.scale.set(.028,.12,.028);
      marker.updateMatrix();
      spray.current.setMatrixAt(i,marker.matrix);
    }
    spray.current.instanceMatrix.needsUpdate=true;
  });
  return <>
    <instancedMesh ref={spots} args={[null,null,120]} visible={false} frustumCulled={false}>
      <icosahedronGeometry/><meshStandardMaterial color="#765135" roughness={1}/>
    </instancedMesh>
    <group ref={arch} visible={false}>
      {[-1,1].map(i=><group key={i} position-x={i*(w+.65)}>
        <mesh position-y={height/2}><boxGeometry args={[.2,height,.38]}/><meshStandardMaterial color="#137277"/></mesh>
        <mesh position-y={.12}><boxGeometry args={[.46,.24,.82]}/><meshStandardMaterial color="#263e44"/></mesh>
        <mesh position={[0,height*.64,.195]}><boxGeometry args={[.08,height*.55,.03]}/><meshBasicMaterial color="#b6fff3"/></mesh>
      </group>)}
      <mesh position-y={height}><boxGeometry args={[2*w+1.62,.36,.49]}/><meshStandardMaterial color="#138586"/></mesh>
      <mesh position={[0,height,.25]}><boxGeometry args={[2*w+.65,.075,.03]}/><meshBasicMaterial color="#c4fffc"/></mesh>
    </group>
    <instancedMesh ref={spray} args={[null,null,88]} visible={false} frustumCulled={false}>
      <octahedronGeometry/><meshBasicMaterial color="#bceeff" transparent opacity={.78} depthWrite={false}/>
    </instancedMesh>
  </>;
}
