import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Object3D} from 'three';

export function SnowTracks({session,route}){
  const mesh=useRef(),last=useRef(null),cursor=useRef(0),stamp=useRef(new Object3D());
  useFrame(()=>{
    const car=session.current,marks=mesh.current;
    const cover=car.climate?.cover??0;
    if(cover<.04){marks.count=cursor.current=0;last.current=null;return}
    marks.material.opacity=.56*cover;
    if(car.onFoot||car.roads?.shade>.45){last.current=null;return}
    const dx=car.x-(last.current?.x??car.x),dz=car.z-(last.current?.z??car.z);
    const d=Math.hypot(dx,dz);
    if(last.current&&d<.24)return;
    if(d<5&&d>.01){
      const n=Math.ceil(d/.28);
      for(let i=0;i<n;i++)for(const side of [-1,1]){
        const w=side*(car.vehicle.tireOffset??car.vehicle.body.halfWidth*.81);
        const x=car.x-dx*i/n+w*Math.cos(car.yaw),z=car.z-dz*i/n-w*Math.sin(car.yaw);
        const obj=stamp.current;
        obj.position.set(x,route.heightAt(x,z)+.046,z);
        obj.rotation.set(-Math.PI/2,car.yaw,0,'YXZ');
        obj.updateMatrix();
        marks.setMatrixAt(cursor.current,obj.matrix);
        cursor.current=(cursor.current+1)%360;
        marks.count=Math.min(360,marks.count+1);
      }
      marks.instanceMatrix.needsUpdate=true;
    }
    last.current={x:car.x,z:car.z};
  });
  return <instancedMesh args={[null,null,360]} count={0} ref={mesh} frustumCulled={false}>
    <planeGeometry args={[.175,.32]}/><meshBasicMaterial color="#445362" transparent depthWrite={false}/>
  </instancedMesh>;
}
